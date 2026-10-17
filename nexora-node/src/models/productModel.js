import { pool } from "../config/database.js";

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

const queryProductBaseFrom = `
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
  static async getProducts(page = 1, limit = 10) {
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

    try {
      const [productRows] = await pool.query(productQuery, [productId]);
      if (productRows.length === 0) {
        return null;
      }

      const [variantRows] = await pool.query(variantsQuery, [productId]);
      const row = productRows[0];
      const product = {
        id: row.id,
        name: row.name,
        slug: row.slug,
        description: row.description,
        specifications: row.specifications,
        branch: row.branch,
        price: row.price === null ? null : Number(row.price),
        compare_at_price:
          row.compare_at_price === null ? null : Number(row.compare_at_price),
        stock_quantity: Number(row.stock_quantity),
        review_count: Number(row.review_count),
        average_rating: Number(Number(row.average_rating).toFixed(2)),
        image_url: row.image_url,
        variants: variantRows.map((variant) => ({
          id: variant.id,
          sku: variant.sku,
          color: variant.color,
          ram_gb: variant.ram_gb,
          storage_gb: variant.storage_gb,
          screen_size_in: variant.screen_size_in,
          cpu: variant.cpu,
          gpu: variant.gpu,
          price: Number(variant.price),
          compare_at_price:
            variant.compare_at_price === null
              ? null
              : Number(variant.compare_at_price),
          stock_quantity: Number(variant.stock_quantity),
          image_url: variant.image_url,
        })),
      };

      return product;
    } catch (error) {
      throw new Error("Error fetching product by ID: " + error.message);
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
      !/^\/?uploads\/products\/[A-Za-z0-9_-]+\.webp$/i.test(image_url)
    ) {
      throw new ValidationError(
        "image_url must point to a .webp file in uploads/products",
      );
    }

    const slug = productData.slug || createProductSlug(name);
    const normalizedImageUrl = image_url
      ? `/${image_url.replace(/^\/+/, "")}`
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
          cpu, gpu, price, compare_at_price, stock_quantity)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          productId,
          sku,
          color,
          ram_gb,
          storage_gb,
          screen_size_in,
          cpu,
          gpu,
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
      price,
      compare_at_price = null,
      stock_quantity = 0,
    } = variant;

    if (!/^\/?uploads\/products\/[A-Za-z0-9_-]+\.webp$/i.test(image_url)) {
      throw new Error(
        "image_url must point to a .webp file in uploads/products",
      );
    }

    const normalizedImageUrl = `/${image_url.replace(/^\/+/, "")}`;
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
                     cpu = ?, gpu = ?, price = ?, compare_at_price = ?, stock_quantity = ?
                 WHERE id = ? AND product_id = ?`,
        [
          sku,
          color,
          ram_gb,
          storage_gb,
          screen_size_in,
          cpu,
          gpu,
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
   *  Lấy 4 sản phẩm mới nhất
   */
  static async getNewProducts() {
    const query = `
        SELECT
            ${queryProductSelect}
        ${queryProductBaseFrom}
        ORDER BY products.created_at DESC
        LIMIT 4
    `;
    try {
      const [rows] = await pool.query(query);
      return rows;
    } catch (error) {
      throw new Error("Error fetching products: " + error.message);
    }
  }
}

export default ProductModel;
