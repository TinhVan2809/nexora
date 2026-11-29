import { pool } from '../config/database.js';

class CartModel {
  static async getItems(userId) {
    const [rows] = await pool.query(
      `SELECT
         cart_items.id AS cart_item_id,
         cart_items.quantity,
         product_variants.id AS variant_id,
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
         product_variants.is_active,
         products.status AS product_status,
         products.id AS product_id,
         products.name AS product_name,
         products.slug AS product_slug,
         brands.name AS brand_name,
         COALESCE(
           (
             SELECT product_images.image_url
             FROM product_images
             WHERE product_images.product_id = products.id
               AND product_images.variant_id = product_variants.id
             ORDER BY product_images.is_primary DESC, product_images.sort_order, product_images.id
             LIMIT 1
           ),
           (
             SELECT product_images.image_url
             FROM product_images
             WHERE product_images.product_id = products.id
               AND product_images.variant_id IS NULL
             ORDER BY product_images.is_primary DESC, product_images.sort_order, product_images.id
             LIMIT 1
           )
         ) AS image_url
       FROM carts
       INNER JOIN cart_items ON cart_items.cart_id = carts.id
       INNER JOIN product_variants ON product_variants.id = cart_items.variant_id
       INNER JOIN products ON products.id = product_variants.product_id
       LEFT JOIN brands ON brands.id = products.brand_id
       WHERE carts.user_id = ?
       ORDER BY cart_items.created_at DESC, cart_items.id DESC`,
      [userId]
    );

    const items = rows.map(row => {
      const quantity = Number(row.quantity);
      const price = Number(row.price);
      return {
        cart_item_id: row.cart_item_id,
        variant_id: row.variant_id,
        product_id: row.product_id,
        product_name: row.product_name,
        product_slug: row.product_slug,
        brand_name: row.brand_name,
        sku: row.sku,
        color: row.color,
        ram_gb: row.ram_gb === null ? null : Number(row.ram_gb),
        storage_gb: row.storage_gb === null ? null : Number(row.storage_gb),
        screen_size_in:
          row.screen_size_in === null ? null : Number(row.screen_size_in),
        cpu: row.cpu,
        gpu: row.gpu,
        price,
        compare_at_price:
          row.compare_at_price === null ? null : Number(row.compare_at_price),
        quantity,
        stock_quantity: Number(row.stock_quantity),
        is_available:
          Boolean(row.is_active) && row.product_status !== 'archived',
        image_url: row.image_url,
        subtotal: price * quantity
      };
    });

    return {
      items,
      total_quantity: items.reduce((total, item) => total + item.quantity, 0),
      total_amount: items.reduce((total, item) => total + item.subtotal, 0)
    };
  }

  static async addItem(userId, variantId, quantity) {
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      const [variantRows] = await connection.query(
        `SELECT product_variants.id, product_variants.stock_quantity
         FROM product_variants
         INNER JOIN products ON products.id = product_variants.product_id
         WHERE product_variants.id = ?
           AND product_variants.is_active = 1
           AND products.status <> 'archived'
         FOR UPDATE`,
        [variantId]
      );

      if (variantRows.length === 0) {
        const error = new Error('Sản phẩm không tồn tại hoặc không còn kinh doanh');
        error.statusCode = 404;
        throw error;
      }
      const stockQuantity = Number(variantRows[0].stock_quantity);

      await connection.query(
        `INSERT INTO carts (user_id)
         VALUES (?)
         ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)`,
        [userId]
      );

      const [cartRows] = await connection.query(
        'SELECT id FROM carts WHERE user_id = ? FOR UPDATE',
        [userId]
      );
      if (cartRows.length === 0) {
        throw new Error('Could not create or load the user cart');
      }
      const cartId = cartRows[0].id;

      const [existingItems] = await connection.query(
        `SELECT quantity
         FROM cart_items
         WHERE cart_id = ? AND variant_id = ?
         FOR UPDATE`,
        [cartId, variantId]
      );
      const currentQuantity = Number(existingItems[0]?.quantity ?? 0);
      if (currentQuantity + quantity > stockQuantity) {
        const error = new Error('Số lượng yêu cầu vượt quá số lượng tồn kho');
        error.statusCode = 409;
        error.publicCode = 'INSUFFICIENT_INVENTORY';
        throw error;
      }

      await connection.query(
        `INSERT INTO cart_items (cart_id, variant_id, quantity)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE quantity = quantity + VALUES(quantity)`,
        [cartId, variantId, quantity]
      );

      const [itemRows] = await connection.query(
        `SELECT id, quantity
         FROM cart_items
         WHERE cart_id = ? AND variant_id = ?`,
        [cartId, variantId]
      );
      if (itemRows.length === 0) {
        throw new Error('Could not load the updated cart item');
      }

      await connection.commit();
      return {
        cart_id: cartId,
        cart_item_id: itemRows[0].id,
        variant_id: variantId,
        quantity: itemRows[0].quantity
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

  static async removeItem(userId, variantId) {
    const [result] = await pool.query(
      `DELETE cart_items
       FROM cart_items
       INNER JOIN carts ON carts.id = cart_items.cart_id
       WHERE carts.user_id = ? AND cart_items.variant_id = ?`,
      [userId, variantId]
    );

    if (result.affectedRows === 0) {
      const error = new Error('Sản phẩm không có trong giỏ hàng');
      error.statusCode = 404;
      throw error;
    }

    return { variant_id: variantId };
  }
}

export default CartModel;
