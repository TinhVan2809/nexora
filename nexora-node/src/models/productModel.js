import { pool } from "../config/database.js";
import {
  isProductImageUrl,
  normalizeProductImageUrl,
} from "../utils/productImageUrl.js";

class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = "ValidationError";
    this.statusCode = 400;
  }
}

class ConflictError extends Error {
  constructor(message) {
    super(message);
    this.name = "ConflictError";
    this.statusCode = 409;
  }
}

const createProductSlug = (name) =>
  name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const normalizeVariantSpecifications = (specifications) => {
  if (specifications === null || specifications === undefined) {
    return null;
  }
  if (
    typeof specifications !== "object" ||
    Array.isArray(specifications)
  ) {
    throw new ValidationError("specifications must be a JSON object");
  }
  return specifications;
};

const parseJsonObject = (value) => {
  if (typeof value !== "string") {
    return value;
  }
  return JSON.parse(value);
};

const queryProductSelect = `
    products.id,
    products.name,
    products.slug,
    variant_stats.price,
    variant_stats.compare_at_price,
    brands.name AS brand_name,
    (
        SELECT product_images.image_url
        FROM product_images
        WHERE product_images.product_id = products.id
        ORDER BY
            product_images.is_primary DESC,
            product_images.sort_order ASC,
            product_images.id ASC
        LIMIT 1
    ) AS image_url
`;

const queryProductCoreFrom = `
    FROM products
    INNER JOIN brands ON brands.id = products.brand_id
    INNER JOIN (
        SELECT
            product_id,
            MIN(price) AS price,
            MIN(compare_at_price) AS compare_at_price
        FROM product_variants
        WHERE is_active = 1
        GROUP BY product_id
    ) AS variant_stats ON variant_stats.product_id = products.id
`;

const queryProductBaseFrom = `
    ${queryProductCoreFrom}
    WHERE products.status <> 'archived'
`;

class ProductModel {
  static async getProductOptions() {
    const [brandRows, categoryRows] = await Promise.all([
      pool.query('SELECT id, name FROM brands WHERE is_active = 1 ORDER BY name'),
      pool.query('SELECT id, name FROM categories WHERE is_active = 1 ORDER BY sort_order, name')
    ]);

    return {
      brands: brandRows[0],
      categories: categoryRows[0]
    };
  }

  /**
   * Lấy danh sách sản phẩm phân trang
   * @param {number} page - Trang hiện tại
   * @param {number} limit - Số lượng sản phẩm trên mỗi trang
   */
  static async getProducts(page = 1, limit = 12) {
    const offset = (page - 1) * limit;
    const productsQuery = `
        SELECT
            ${queryProductSelect}
        ${queryProductBaseFrom}
        ORDER BY products.id ASC
        LIMIT ? OFFSET ?
    `;
    const countQuery = `
        SELECT COUNT(*) AS total
        ${queryProductBaseFrom}
    `;
    try {
      const [[rows], [countRows]] = await Promise.all([
        pool.query(productsQuery, [limit, offset]),
        pool.query(countQuery)
      ]);
      const total = Number(countRows[0]?.total ?? 0);
      return {
        products: rows,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      throw new Error("Error fetching products: " + error.message);
    }
  }

  static async getCategoryProducts(page, categorySlug) {
    const limit = 30;
    const offset = (page - 1) * limit;
    const categoryProductFrom = `
      ${queryProductCoreFrom}
      INNER JOIN categories AS product_category
        ON product_category.id = products.category_id
      LEFT JOIN categories AS parent_category
        ON parent_category.id = product_category.parent_id
      WHERE products.status = 'active'
        AND (product_category.slug = ? OR parent_category.slug = ?)
        AND product_category.is_active = 1
        AND (parent_category.id IS NULL OR parent_category.is_active = 1)
    `;
    const productsQuery = `
      SELECT ${queryProductSelect}
      ${categoryProductFrom}
      ORDER BY products.created_at DESC, products.id DESC
      LIMIT ? OFFSET ?
    `;
    const countQuery = `
      SELECT COUNT(*) AS total
      ${categoryProductFrom}
    `;

    try {
      const [[products], [countRows]] = await Promise.all([
        pool.query(productsQuery, [categorySlug, categorySlug, limit, offset]),
        pool.query(countQuery, [categorySlug, categorySlug]),
      ]);
      const total = Number(countRows[0]?.total ?? 0);
      return {
        products,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      throw new Error(`Error fetching ${categorySlug} products: ` + error.message);
    }
  }

  static async getPhoneProducts(page = 1) {
    return this.getCategoryProducts(page, 'phones');
  }

  static async getLaptopProducts(page = 1) {
    return this.getCategoryProducts(page, 'laptops');
  }

  static async getTabletProducts(page = 1) {
    return this.getCategoryProducts(page, 'tablets');
  }

  static async getRelatedProducts(productId, limit = 8) {
    const productsQuery = `
      SELECT
        ${queryProductSelect}
      ${queryProductBaseFrom}
        AND products.category_id = (
          SELECT related_to.category_id
          FROM products AS related_to
          WHERE related_to.id = ?
            AND related_to.status <> 'archived'
        )
        AND products.id <> ?
      ORDER BY products.id DESC
      LIMIT ?
    `;

    const [rows] = await pool.query(productsQuery, [
      productId,
      productId,
      limit,
    ]);
    return rows;
  }

  static async getProductReviews(productId, page = 1, limit = 10, userId = null) {
    const offset = (page - 1) * limit;
    const [productRows] = await pool.query(
      `SELECT id FROM products WHERE id = ? AND status <> 'archived'`,
      [productId]
    );
    if (!productRows.length) {
      const error = new Error("Không tìm thấy sản phẩm");
      error.statusCode = 404;
      throw error;
    }

    const [reviewRows, countRows, ratingRows, ownReviewRows] = await Promise.all([
      pool.query(
        `SELECT r.id, r.rating, r.comment, r.created_at, u.full_name AS reviewer_name
         FROM reviews AS r
         INNER JOIN users AS u ON u.id = r.user_id
         WHERE r.product_id = ? AND r.status = 'published'
         ORDER BY r.created_at DESC, r.id DESC
         LIMIT ${limit} OFFSET ${offset}`,
        [productId]
      ),
      pool.query(
        `SELECT COUNT(*) AS total
         FROM reviews
         WHERE product_id = ? AND status = 'published'`,
        [productId]
      ),
      pool.query(
        `SELECT AVG(rating) AS average_rating
         FROM reviews
         WHERE product_id = ? AND status = 'published'`,
        [productId]
      ),
      userId
        ? pool.query(
            `SELECT r.id, r.rating, r.comment, r.status, r.created_at,
                    r.updated_at, u.full_name AS reviewer_name
             FROM reviews AS r
             INNER JOIN users AS u ON u.id = r.user_id
             WHERE r.product_id = ? AND r.user_id = ?
             ORDER BY r.created_at DESC, r.id DESC
             LIMIT 1`,
            [productId, userId]
          )
        : Promise.resolve([[]])
    ]);

    const total = Number(countRows[0][0]?.total ?? 0);
    return {
      reviews: reviewRows[0],
      summary: {
        total,
        average_rating: Number(ratingRows[0][0]?.average_rating ?? 0)
      },
      my_review: ownReviewRows[0][0] ?? null,
      pagination: {
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  static async createProductReview(userId, productId, { rating, comment }) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      const [products] = await connection.query(
        `SELECT id FROM products
         WHERE id = ? AND status <> 'archived'
         FOR UPDATE`,
        [productId]
      );
      if (!products.length) {
        const error = new Error("Không tìm thấy sản phẩm");
        error.statusCode = 404;
        throw error;
      }

      const [existingReviews] = await connection.query(
        `SELECT id FROM reviews WHERE product_id = ? AND user_id = ? LIMIT 1`,
        [productId, userId]
      );
      if (existingReviews.length) {
        const error = new ConflictError("Bạn đã đánh giá sản phẩm này");
        error.publicCode = "REVIEW_ALREADY_EXISTS";
        throw error;
      }

      const [result] = await connection.query(
        `INSERT INTO reviews (user_id, product_id, rating, comment)
         VALUES (?, ?, ?, ?)`,
        [userId, productId, rating, comment || null]
      );
      const [rows] = await connection.query(
        `SELECT r.id, r.rating, r.comment, r.status, r.created_at,
                r.updated_at, u.full_name AS reviewer_name
         FROM reviews AS r
         INNER JOIN users AS u ON u.id = r.user_id
         WHERE r.id = ? AND r.user_id = ?`,
        [result.insertId, userId]
      );
      await connection.commit();
      return rows[0];
    } catch (error) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error('Product review transaction rollback failed:', rollbackError);
      }
      throw error;
    } finally {
      connection.release();
    }
  }

  static async updateProductReview(userId, productId, reviewId, { rating, comment }) {
    const [existingRows] = await pool.query(
      `SELECT id FROM reviews
       WHERE id = ? AND product_id = ? AND user_id = ?`,
      [reviewId, productId, userId]
    );
    if (!existingRows.length) {
      const error = new Error("Không tìm thấy đánh giá của bạn");
      error.statusCode = 404;
      throw error;
    }

    await pool.query(
      `UPDATE reviews
       SET rating = ?, comment = ?, status = 'pending'
       WHERE id = ? AND product_id = ? AND user_id = ?`,
      [rating, comment || null, reviewId, productId, userId]
    );
    const [rows] = await pool.query(
      `SELECT r.id, r.rating, r.comment, r.status, r.created_at,
              r.updated_at, u.full_name AS reviewer_name
       FROM reviews AS r
       INNER JOIN users AS u ON u.id = r.user_id
       WHERE r.id = ? AND r.product_id = ? AND r.user_id = ?`,
      [reviewId, productId, userId]
    );
    if (!rows.length) {
      const error = new Error("Không tìm thấy đánh giá của bạn");
      error.statusCode = 404;
      throw error;
    }
    return rows[0];
  }

  static async deleteProductReview(userId, productId, reviewId) {
    const [result] = await pool.query(
      `DELETE FROM reviews
       WHERE id = ? AND product_id = ? AND user_id = ?`,
      [reviewId, productId, userId]
    );
    if (result.affectedRows === 0) {
      const error = new Error("Không tìm thấy đánh giá của bạn");
      error.statusCode = 404;
      throw error;
    }
  }

  /**
   * Lấy thông tin chi tiết sản phẩm theo ID
   * @param {number} productId
   */
  static async getProductById(productId) {
    const productQuery = `
      SELECT
        products.id,
        products.name,
        products.slug,
        products.description,
        products.specifications,
        products.category_id,
        products.brand_id,
        brands.name AS branch,
        COALESCE(variant_stats.price, 0) AS price,
        variant_stats.compare_at_price,
        COALESCE(variant_stats.stock_quantity, 0) AS stock_quantity,
        COALESCE(review_stats.review_count, 0) AS review_count,
        COALESCE(review_stats.average_rating, 0) AS average_rating,
        (
          SELECT images.image_url
          FROM product_images AS images
          WHERE images.product_id = products.id
          ORDER BY images.is_primary DESC, images.sort_order ASC, images.id ASC
          LIMIT 1
        ) AS image_url
      FROM products
      INNER JOIN brands ON brands.id = products.brand_id
      LEFT JOIN (
        SELECT
          product_id,
          MIN(price) AS price,
          MIN(compare_at_price) AS compare_at_price,
          SUM(stock_quantity) AS stock_quantity
        FROM product_variants
        WHERE is_active = 1
        GROUP BY product_id
      ) AS variant_stats ON variant_stats.product_id = products.id
      LEFT JOIN (
        SELECT
          product_id,
          COUNT(*) AS review_count,
          AVG(rating) AS average_rating
        FROM reviews
        WHERE status = 'published'
        GROUP BY product_id
      ) AS review_stats ON review_stats.product_id = products.id
      WHERE products.id = ?
        AND products.status <> 'archived'
    `;
    const variantsQuery = `
      SELECT
        product_variants.id,
        product_variants.sku,
        product_variants.color,
        product_variants.ram_gb,
        product_variants.storage_gb,
        product_variants.screen_size_in,
        product_variants.cpu,
        product_variants.gpu,
        product_variants.camera,
        product_variants.operating_system,
        product_variants.dimensions,
        product_variants.warranty,
        product_variants.processor,
        product_variants.battery,
        product_variants.connectivity,
        product_variants.in_the_box,
        product_variants.price,
        product_variants.compare_at_price,
        product_variants.stock_quantity,
        (
          SELECT images.image_url
          FROM product_images AS images
          WHERE images.product_id = product_variants.product_id
            AND (
              images.variant_id = product_variants.id
              OR images.variant_id IS NULL
            )
          ORDER BY
            (images.variant_id = product_variants.id) DESC,
            images.is_primary DESC,
            images.sort_order ASC,
            images.id ASC
          LIMIT 1
        ) AS image_url
      FROM product_variants
      WHERE product_variants.product_id = ?
        AND product_variants.is_active = 1
      ORDER BY product_variants.id
    `;
    const imagesQuery = `
      SELECT id, variant_id, image_url, alt_text, sort_order, is_primary
      FROM product_images
      WHERE product_id = ?
      ORDER BY is_primary DESC, sort_order ASC, id ASC
    `;

    try {
      const [productRows] = await pool.query(productQuery, [productId]);
      if (productRows.length === 0) {
        return null;
      }

      const [variantRows, imageRows] = await Promise.all([
        pool.query(variantsQuery, [productId]),
        pool.query(imagesQuery, [productId]),
      ]);
      const row = productRows[0];
      const variants = variantRows.map((variant) => ({
        id: variant.id,
        sku: variant.sku,
        color: variant.color,
        ram_gb: variant.ram_gb === null ? null : Number(variant.ram_gb),
        storage_gb:
          variant.storage_gb === null ? null : Number(variant.storage_gb),
        screen_size_in:
          variant.screen_size_in === null
            ? null
            : Number(variant.screen_size_in),
        cpu: variant.cpu,
        gpu: variant.gpu,
        camera: variant.camera,
        operating_system: variant.operating_system,
        dimensions: variant.dimensions,
        warranty: variant.warranty,
        processor: variant.processor,
        battery: variant.battery,
        connectivity: variant.connectivity,
        in_the_box: variant.in_the_box,
        price: Number(variant.price),
        compare_at_price:
          variant.compare_at_price === null
            ? null
            : Number(variant.compare_at_price),
        stock_quantity: Number(variant.stock_quantity),
        image_url: variant.image_url,
      }));
      const colors = [];
      const seenColors = new Set();
      for (const variant of variants) {
        const colorKey = variant.color ?? "";
        if (seenColors.has(colorKey)) {
          continue;
        }
        seenColors.add(colorKey);
        colors.push({
          color: variant.color,
          image_url: variant.image_url || row.image_url,
          in_stock: variants.some(
            (candidate) =>
              (candidate.color ?? "") === colorKey &&
              candidate.stock_quantity > 0,
          ),
        });
      }

      const storageRamOptions = [];
      const seenStorageRam = new Set();
      for (const variant of variants) {
        const optionKey = `${variant.storage_gb ?? ""}:${variant.ram_gb ?? ""}`;
        if (seenStorageRam.has(optionKey)) {
          continue;
        }
        seenStorageRam.add(optionKey);
        const matchingVariants = variants.filter(
          (candidate) =>
            candidate.storage_gb === variant.storage_gb &&
            candidate.ram_gb === variant.ram_gb,
        );
        storageRamOptions.push({
          storage_gb: variant.storage_gb,
          ram_gb: variant.ram_gb,
          in_stock: matchingVariants.some(
            (candidate) => candidate.stock_quantity > 0,
          ),
          starting_price: Math.min(
            ...matchingVariants.map((candidate) => candidate.price),
          ),
        });
      }
      storageRamOptions.sort(
        (left, right) =>
          (left.storage_gb ?? Number.MAX_SAFE_INTEGER) -
            (right.storage_gb ?? Number.MAX_SAFE_INTEGER) ||
          (left.ram_gb ?? Number.MAX_SAFE_INTEGER) -
            (right.ram_gb ?? Number.MAX_SAFE_INTEGER),
      );

      const product = {
        id: row.id,
        name: row.name,
        slug: row.slug,
        description: row.description,
        specifications: row.specifications,
        category_id: row.category_id,
        brand_id: row.brand_id,
        branch: row.branch,
        price: row.price === null ? null : Number(row.price),
        compare_at_price:
          row.compare_at_price === null ? null : Number(row.compare_at_price),
        stock_quantity: Number(row.stock_quantity),
        review_count: Number(row.review_count),
        average_rating: Number(Number(row.average_rating).toFixed(2)),
        image_url: row.image_url,
        images: imageRows[0].map((image) => ({
          id: image.id,
          variant_id: image.variant_id,
          image_url: image.image_url,
          alt_text: image.alt_text,
          sort_order: Number(image.sort_order),
          is_primary: Boolean(Number(image.is_primary)),
        })),
        variants,
        variant_options: {
          colors,
          storage_ram: storageRamOptions,
        },
      };

      return product;
    } catch (error) {
      throw new Error("Error fetching product by ID: " + error.message);
    }
  }

  static async addProductImage(productId, imageUrl) {
    if (!isProductImageUrl(imageUrl)) {
      throw new ValidationError("image_url must be a valid product image URL");
    }

    const normalizedImageUrl = normalizeProductImageUrl(imageUrl);
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      const [productRows] = await connection.query(
        "SELECT id FROM products WHERE id = ? FOR UPDATE",
        [productId],
      );
      if (productRows.length === 0) {
        const error = new Error("Không tìm thấy sản phẩm");
        error.statusCode = 404;
        throw error;
      }

      const [orderRows] = await connection.query(
        `SELECT COALESCE(MAX(sort_order), -1) + 1 AS next_sort_order
         FROM product_images
         WHERE product_id = ? AND variant_id IS NULL`,
        [productId],
      );
      const sortOrder = Number(orderRows[0].next_sort_order);
      const [insertResult] = await connection.execute(
        `INSERT INTO product_images
          (product_id, variant_id, image_url, sort_order, is_primary)
         VALUES (?, NULL, ?, ?, 0)`,
        [productId, normalizedImageUrl, sortOrder],
      );

      await connection.commit();
      return {
        id: insertResult.insertId,
        variant_id: null,
        image_url: normalizedImageUrl,
        alt_text: null,
        sort_order: sortOrder,
        is_primary: false,
      };
    } catch (error) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        error.rollbackError = rollbackError;
      }
      throw error;
    } finally {
      connection.release();
    }
  }

  /**
   * Thêm sản phẩm, biến thể, và ảnh chính trong cùng một transaction.
   * @param {object} productData - { name, category_id, brand_id, description, image_url, variant }
   * @returns {Promise<number>} ID của sản phẩm mới
   */
  static async addProduct(productData) {
    const variant = productData.variant || productData;

    const name = productData.name?.trim();
    const {
      category_id,
      brand_id,
      description = null,
      image_url = null,
    } = productData;

    const {
      color = null,
      ram_gb = null,
      storage_gb = null,
      screen_size_in = null,
      cpu = null,
      gpu = null,
      camera = null,
      operating_system = null,
      dimensions = null,
      warranty = null,
      processor = null,
      battery = null,
      connectivity = null,
      in_the_box = null,
      compare_at_price = null,
      stock_quantity = 0,
    } = variant;
    const sku = variant.sku?.trim();
    const price = Number(variant.price);

    // --- Validate ---
    if (!name || !category_id || !brand_id || !sku) {
      throw new ValidationError(
        "name, category_id, brand_id, variant.sku are required",
      );
    }
    if (variant.price == null || !Number.isFinite(price) || price < 0) {
      throw new ValidationError("variant.price must be a non-negative number");
    }
    if (compare_at_price !== null && Number(compare_at_price) < price) {
      throw new ValidationError("compare_at_price must be >= price");
    }
    if (!Number.isInteger(stock_quantity) || stock_quantity < 0) {
      throw new ValidationError(
        "stock_quantity must be a non-negative integer",
      );
    }
    if (
      image_url !== null &&
      !isProductImageUrl(image_url)
    ) {
      throw new ValidationError(
        "image_url must be a valid product image URL",
      );
    }

    const slug = productData.slug || createProductSlug(name);
    const normalizedImageUrl = image_url
      ? normalizeProductImageUrl(image_url)
      : null;

    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      const [productResult] = await connection.execute(
        `INSERT INTO products (category_id, brand_id, name, slug, description)
       VALUES (?, ?, ?, ?, ?)`,
        [category_id, brand_id, name, slug, description],
      );
      const productId = productResult.insertId;

      const [variantResult] = await connection.execute(
        `INSERT INTO product_variants
         (product_id, sku, color, ram_gb, storage_gb, screen_size_in,
          cpu, gpu, camera, operating_system, dimensions, warranty, processor, battery, connectivity, in_the_box, price, compare_at_price, stock_quantity)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          productId,
          sku,
          color,
          ram_gb,
          storage_gb,
          screen_size_in,
          cpu,
          gpu,
          camera,
          operating_system,
          dimensions,
          warranty,
          processor,
          battery,
          connectivity,
          in_the_box,
          price,
          compare_at_price,
          stock_quantity,
        ],
      );

      if (normalizedImageUrl) {
        await connection.execute(
          `INSERT INTO product_images (product_id, variant_id, image_url, is_primary)
         VALUES (?, NULL, ?, 1)`,
          [productId, normalizedImageUrl],
        );
      }

      await connection.commit();
      return { productId, variantId: variantResult.insertId };
    } catch (error) {
      try {
        await connection.rollback();
      } catch (e) {
        error.rollbackError = e;
      }

      if (error.code === "ER_DUP_ENTRY") {
        const field = /sku/i.test(error.sqlMessage) ? "SKU" : "slug";
        throw new ConflictError(`${field} already exists`);
      }
      if (error.code === "ER_NO_REFERENCED_ROW_2") {
        throw new ValidationError("category_id or brand_id does not exist");
      }
      throw error;
    } finally {
      connection.release();
    }
  }

  /**
   * Update product details, a specific variant, and that variant's image atomically.
   */
  static async updateProduct(productId, variantId, productData) {
    const variant = productData.variant;
    const {
      name,
      category_id,
      brand_id,
      description = null,
      slug: requestedSlug,
      image_url,
    } = productData;
    const slug = requestedSlug || createProductSlug(name);
    const {
      sku,
      color = null,
      ram_gb = null,
      storage_gb = null,
      screen_size_in = null,
      cpu = null,
      gpu = null,
      camera = null,
      operating_system = null,
      dimensions = null,
      warranty = null,
      processor = null,
      battery = null,
      connectivity = null,
      in_the_box = null,
      price,
      compare_at_price = null,
      stock_quantity = 0,
    } = variant;

    if (!isProductImageUrl(image_url)) {
      throw new ValidationError(
        "image_url must be a valid product image URL",
      );
    }

    const normalizedImageUrl = normalizeProductImageUrl(image_url);
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      const [productRows] = await connection.query(
        "SELECT id FROM products WHERE id = ? FOR UPDATE",
        [productId],
      );
      if (productRows.length === 0) {
        const error = new Error("Không tìm thấy sản phẩm");
        error.statusCode = 404;
        throw error;
      }

      const [variantRows] = await connection.query(
        "SELECT id FROM product_variants WHERE id = ? AND product_id = ? FOR UPDATE",
        [variantId, productId],
      );
      if (variantRows.length === 0) {
        const error = new Error("Không tìm thấy biến thể thuộc sản phẩm này");
        error.statusCode = 404;
        throw error;
      }

      await connection.query(
        `UPDATE products
                 SET category_id = ?, brand_id = ?, name = ?, slug = ?, description = ?
                 WHERE id = ?`,
        [category_id, brand_id, name, slug, description, productId],
      );

      await connection.query(
        `UPDATE product_variants
                 SET sku = ?, color = ?, ram_gb = ?, storage_gb = ?, screen_size_in = ?,
                     cpu = ?, gpu = ?, camera = ?, operating_system = ?, dimensions = ?, warranty = ?, processor = ?, battery = ?, connectivity = ?, in_the_box = ?, price = ?, compare_at_price = ?, stock_quantity = ?
                 WHERE id = ? AND product_id = ?`,
        [
          sku,
          color,
          ram_gb,
          storage_gb,
          screen_size_in,
          cpu,
          gpu,
          camera,
          operating_system,
          dimensions,
          warranty,
          processor,
          battery,
          connectivity,
          in_the_box,
          price,
          compare_at_price,
          stock_quantity,
          variantId,
          productId,
        ],
      );

      const [imageRows] = await connection.query(
        `SELECT id FROM product_images
                 WHERE product_id = ? AND variant_id = ?
                 ORDER BY is_primary DESC, sort_order ASC, id ASC
                 LIMIT 1 FOR UPDATE`,
        [productId, variantId],
      );

      if (imageRows.length > 0) {
        await connection.query(
          "UPDATE product_images SET is_primary = 0 WHERE product_id = ? AND variant_id = ?",
          [productId, variantId],
        );
        await connection.query(
          "UPDATE product_images SET image_url = ?, is_primary = 1 WHERE id = ?",
          [normalizedImageUrl, imageRows[0].id],
        );
      } else {
        await connection.query(
          `INSERT INTO product_images (product_id, variant_id, image_url, is_primary)
                     VALUES (?, ?, ?, 1)`,
          [productId, variantId, normalizedImageUrl],
        );
      }

      await connection.commit();
      return productId;
    } catch (error) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        error.rollbackError = rollbackError;
      }
      throw error;
    } finally {
      connection.release();
    }
  }

  /**
   * Thêm biến thể mới cho sản phẩm đã tồn tại
   * @param {number} productId - ID của sản phẩm
   * @param {object} variantData - Dữ liệu biến thể mới
   * @returns {Promise<number>} ID của biến thể mới
   */
  static async addVariant(productId, variantData) {
    const {
      sku,
      color = null,
      ram_gb = null,
      storage_gb = null,
      screen_size_in = null,
      cpu = null,
      gpu = null,
      camera = null,
      operating_system = null,
      dimensions = null,
      warranty = null,
      processor = null,
      battery = null,
      connectivity = null,
      in_the_box = null,
      price,
      compare_at_price = null,
      stock_quantity = 0,
      image_url = null,
    } = variantData;

    // --- Validate ---
    if (!sku || price == null) {
      throw new ValidationError("sku and price are required");
    }
    const priceNum = Number(price);
    if (!Number.isFinite(priceNum) || priceNum < 0) {
      throw new ValidationError("price must be a non-negative number");
    }
    if (compare_at_price !== null && Number(compare_at_price) < priceNum) {
      throw new ValidationError("compare_at_price must be >= price");
    }
    if (!Number.isInteger(stock_quantity) || stock_quantity < 0) {
      throw new ValidationError(
        "stock_quantity must be a non-negative integer",
      );
    }
    if (
      image_url !== null &&
      image_url !== undefined &&
      !isProductImageUrl(image_url)
    ) {
      throw new ValidationError(
        "image_url must be a valid product image URL",
      );
    }

    const normalizedImageUrl =
      image_url && image_url !== undefined
        ? normalizeProductImageUrl(image_url)
        : null;

    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      // Kiểm tra xem sản phẩm có tồn tại không
      const [productRows] = await connection.query(
        "SELECT id FROM products WHERE id = ? AND status <> 'archived' FOR UPDATE",
        [productId],
      );
      if (productRows.length === 0) {
        const error = new Error("Không tìm thấy sản phẩm");
        error.statusCode = 404;
        throw error;
      }

      // Thêm biến thể mới
      const [variantResult] = await connection.execute(
        `INSERT INTO product_variants
         (product_id, sku, color, ram_gb, storage_gb, screen_size_in,
          cpu, gpu, camera, operating_system, dimensions, warranty, processor, battery, connectivity, in_the_box, price, compare_at_price, stock_quantity)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          productId,
          sku.trim(),
          color,
          ram_gb,
          storage_gb,
          screen_size_in,
          cpu,
          gpu,
          camera,
          operating_system,
          dimensions,
          warranty,
          processor,
          battery,
          connectivity,
          in_the_box,
          priceNum,
          compare_at_price,
          stock_quantity,
        ],
      );

      const variantId = variantResult.insertId;

      // Thêm hình ảnh nếu có
      if (normalizedImageUrl) {
        await connection.execute(
          `INSERT INTO product_images (product_id, variant_id, image_url, is_primary)
         VALUES (?, ?, ?, 0)`,
          [productId, variantId, normalizedImageUrl],
        );
      }

      await connection.commit();
      return variantId;
    } catch (error) {
      try {
        await connection.rollback();
      } catch (e) {
        error.rollbackError = e;
      }

      if (error.code === "ER_DUP_ENTRY") {
        if (/sku/i.test(error.sqlMessage)) {
          throw new ConflictError("SKU already exists");
        }
        if (/uq_product_variant_configuration/i.test(error.sqlMessage)) {
          throw new ConflictError(
            "Biến thể với cấu hình này đã tồn tại (color, RAM, storage)",
          );
        }
        throw new ConflictError("Duplicate entry");
      }
      throw error;
    } finally {
      connection.release();
    }
  }

  /**
   * Cập nhật chỉ thông tin chung của sản phẩm (không ảnh hưởng đến variants)
   */
  static async updateProductInfo(productId, productData) {
    const {
      name,
      category_id,
      brand_id,
      description = null,
      slug: requestedSlug,
      image_url,
    } = productData;

    if (!name || !category_id || !brand_id) {
      throw new ValidationError("name, category_id, brand_id are required");
    }

    const slug = requestedSlug || createProductSlug(name);
    if (image_url && !isProductImageUrl(image_url)) {
      throw new ValidationError("image_url must be a valid product image URL");
    }
    const normalizedImageUrl = image_url
      ? normalizeProductImageUrl(image_url)
      : null;

    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      const [productRows] = await connection.query(
        "SELECT id FROM products WHERE id = ? AND status <> 'archived' FOR UPDATE",
        [productId],
      );
      if (productRows.length === 0) {
        const error = new Error("Không tìm thấy sản phẩm");
        error.statusCode = 404;
        throw error;
      }

      await connection.query(
        `UPDATE products
         SET category_id = ?, brand_id = ?, name = ?, slug = ?, description = ?
         WHERE id = ?`,
        [category_id, brand_id, name, slug, description, productId],
      );

      if (normalizedImageUrl) {
        await connection.query(
          "UPDATE product_images SET is_primary = 0 WHERE product_id = ?",
          [productId],
        );
        const [imageRows] = await connection.query(
          `SELECT id FROM product_images
           WHERE product_id = ? AND variant_id IS NULL
           ORDER BY sort_order ASC, id ASC
           LIMIT 1 FOR UPDATE`,
          [productId],
        );

        if (imageRows.length > 0) {
          await connection.query(
            "UPDATE product_images SET image_url = ?, is_primary = 1 WHERE id = ?",
            [normalizedImageUrl, imageRows[0].id],
          );
        } else {
          await connection.query(
            `INSERT INTO product_images (product_id, variant_id, image_url, is_primary)
             VALUES (?, NULL, ?, 1)`,
            [productId, normalizedImageUrl],
          );
        }
      }

      await connection.commit();
      return productId;
    } catch (error) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        error.rollbackError = rollbackError;
      }
      if (error.code === "ER_DUP_ENTRY") {
        throw new ConflictError("Slug already exists");
      }
      throw error;
    } finally {
      connection.release();
    }
  }

  /**
   * Cập nhật một biến thể cụ thể
   */
  static async updateVariant(productId, variantId, variantData) {
    const {
      sku,
      color = null,
      ram_gb = null,
      storage_gb = null,
      screen_size_in = null,
      cpu = null,
      gpu = null,
      camera = null,
      operating_system = null,
      dimensions = null,
      warranty = null,
      processor = null,
      battery = null,
      connectivity = null,
      in_the_box = null,
      price,
      compare_at_price = null,
      stock_quantity = 0,
      image_url = null,
    } = variantData;

    // Validate
    if (!sku || price == null) {
      throw new ValidationError("sku and price are required");
    }
    const priceNum = Number(price);
    if (!Number.isFinite(priceNum) || priceNum < 0) {
      throw new ValidationError("price must be a non-negative number");
    }
    if (compare_at_price !== null && Number(compare_at_price) < priceNum) {
      throw new ValidationError("compare_at_price must be >= price");
    }
    if (!Number.isInteger(stock_quantity) || stock_quantity < 0) {
      throw new ValidationError(
        "stock_quantity must be a non-negative integer",
      );
    }

    if (image_url && !isProductImageUrl(image_url)) {
      throw new ValidationError("image_url must be a valid product image URL");
    }

    const normalizedImageUrl = image_url
      ? normalizeProductImageUrl(image_url)
      : null;

    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      // Kiểm tra sản phẩm tồn tại
      const [productRows] = await connection.query(
        "SELECT id FROM products WHERE id = ? AND status <> 'archived' FOR UPDATE",
        [productId],
      );
      if (productRows.length === 0) {
        const error = new Error("Không tìm thấy sản phẩm");
        error.statusCode = 404;
        throw error;
      }

      // Kiểm tra biến thể tồn tại
      const [variantRows] = await connection.query(
        "SELECT id FROM product_variants WHERE id = ? AND product_id = ? FOR UPDATE",
        [variantId, productId],
      );
      if (variantRows.length === 0) {
        const error = new Error("Không tìm thấy biến thể thuộc sản phẩm này");
        error.statusCode = 404;
        throw error;
      }

      // Cập nhật biến thể
      await connection.query(
        `UPDATE product_variants
         SET sku = ?, color = ?, ram_gb = ?, storage_gb = ?, screen_size_in = ?,
             cpu = ?, gpu = ?, camera = ?, operating_system = ?, dimensions = ?, warranty = ?, processor = ?, battery = ?, connectivity = ?, in_the_box = ?, price = ?, compare_at_price = ?, stock_quantity = ?
         WHERE id = ? AND product_id = ?`,
        [
          sku.trim(),
          color,
          ram_gb,
          storage_gb,
          screen_size_in,
          cpu,
          gpu,
          camera,
          operating_system,
          dimensions,
          warranty,
          processor,
          battery,
          connectivity,
          in_the_box,
          priceNum,
          compare_at_price,
          stock_quantity,
          variantId,
          productId,
        ],
      );

      // Cập nhật ảnh nếu có
      if (normalizedImageUrl) {
        const [imageRows] = await connection.query(
          `SELECT id FROM product_images
           WHERE product_id = ? AND variant_id = ?
           ORDER BY is_primary DESC, sort_order ASC, id ASC
           LIMIT 1 FOR UPDATE`,
          [productId, variantId],
        );

        if (imageRows.length > 0) {
          await connection.query(
            "UPDATE product_images SET image_url = ? WHERE id = ?",
            [normalizedImageUrl, imageRows[0].id],
          );
        } else {
          await connection.query(
            `INSERT INTO product_images (product_id, variant_id, image_url, is_primary)
             VALUES (?, ?, ?, 0)`,
            [productId, variantId, normalizedImageUrl],
          );
        }
      }

      await connection.commit();
      return variantId;
    } catch (error) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        error.rollbackError = rollbackError;
      }
      if (error.code === "ER_DUP_ENTRY") {
        if (/sku/i.test(error.sqlMessage)) {
          throw new ConflictError("SKU already exists");
        }
        if (/uq_product_variant_configuration/i.test(error.sqlMessage)) {
          throw new ConflictError(
            "Biến thể với cấu hình này đã tồn tại (color, RAM, storage)",
          );
        }
        throw new ConflictError("Duplicate entry");
      }
      throw error;
    } finally {
      connection.release();
    }
  }

  /**
   * Xóa (vô hiệu hóa) một biến thể cụ thể
   */
  static async deleteVariant(productId, variantId) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      // Kiểm tra sản phẩm tồn tại
      const [productRows] = await connection.query(
        "SELECT id FROM products WHERE id = ? AND status <> 'archived' FOR UPDATE",
        [productId],
      );
      if (productRows.length === 0) {
        const error = new Error("Không tìm thấy sản phẩm");
        error.statusCode = 404;
        throw error;
      }

      // Kiểm tra biến thể tồn tại
      const [variantRows] = await connection.query(
        "SELECT id FROM product_variants WHERE id = ? AND product_id = ? FOR UPDATE",
        [variantId, productId],
      );
      if (variantRows.length === 0) {
        const error = new Error("Không tìm thấy biến thể thuộc sản phẩm này");
        error.statusCode = 404;
        throw error;
      }

      // Kiểm tra xem sản phẩm có bao nhiêu biến thể active
      const [countRows] = await connection.query(
        "SELECT COUNT(*) as count FROM product_variants WHERE product_id = ? AND is_active = 1",
        [productId],
      );
      const activeVariantsCount = countRows[0].count;

      if (activeVariantsCount <= 1) {
        const error = new Error(
          "Không thể xóa biến thể cuối cùng. Sản phẩm phải có ít nhất 1 biến thể.",
        );
        error.statusCode = 400;
        throw error;
      }

      // Vô hiệu hóa biến thể (soft delete)
      await connection.query(
        "UPDATE product_variants SET is_active = 0 WHERE id = ? AND product_id = ?",
        [variantId, productId],
      );

      await connection.commit();
      return variantId;
    } catch (error) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        error.rollbackError = rollbackError;
      }
      throw error;
    } finally {
      connection.release();
    }
  }

  /**
   * Archive a product instead of deleting history referenced by orders or reviews.
   */
  static async deleteProduct(productId) {
    const [result] = await pool.query(
      "UPDATE products SET status = 'archived' WHERE id = ? AND status <> 'archived'",
      [productId],
    );

    if (result.affectedRows === 0) {
      const [rows] = await pool.query("SELECT id FROM products WHERE id = ?", [
        productId,
      ]);
      if (rows.length === 0) {
        const error = new Error("Không tìm thấy sản phẩm");
        error.statusCode = 404;
        throw error;
      }
    }

    return productId;
  }

  /**
   *  Lấy 12 sản phẩm mới nhất
   */
  static async getNewProducts() {
    const query = `
        SELECT
            ${queryProductSelect}
        ${queryProductBaseFrom}
        ORDER BY products.created_at DESC
        LIMIT 12
    `;
    try {
      const [rows] = await pool.query(query);
      return rows;
    } catch (error) {
      throw new Error("Error fetching products: " + error.message);
    }
  }

  static async getBestSellers(limit = 8) {
    const query = `
      SELECT
        ${queryProductSelect},
        sales.sold_quantity
      ${queryProductCoreFrom}
      INNER JOIN (
        SELECT
          pv.product_id,
          SUM(oi.quantity) AS sold_quantity,
          SUM(oi.line_total) AS sold_revenue
        FROM order_items AS oi
        INNER JOIN orders AS o ON o.id = oi.order_id
        INNER JOIN product_variants AS pv ON pv.id = oi.variant_id
        WHERE o.status IN ('confirmed', 'processing', 'shipped', 'delivered')
        GROUP BY pv.product_id
      ) AS sales ON sales.product_id = products.id
      WHERE products.status = 'active'
      ORDER BY sales.sold_quantity DESC, sales.sold_revenue DESC, products.id DESC
      LIMIT ?
    `;

    try {
      const [rows] = await pool.query(query, [limit]);
      return rows;
    } catch (error) {
      throw new Error("Error fetching best-selling products: " + error.message);
    }
  }
}

export default ProductModel;
