import { pool } from '../config/database.js';

class CartModel {
  static async addItem(userId, variantId) {
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      const [variantRows] = await connection.query(
        `SELECT product_variants.id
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

      await connection.query(
        `INSERT INTO cart_items (cart_id, variant_id, quantity)
         VALUES (?, ?, 1)
         ON DUPLICATE KEY UPDATE quantity = quantity + 1`,
        [cartId, variantId]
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
