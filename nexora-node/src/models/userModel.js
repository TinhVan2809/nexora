import { pool } from '../config/database.js';

/**
 * User Model - Quản lý tất cả database operations liên quan đến users
 * Database schema: id, full_name, email, password_hash, phone, role, status, email_verified_at, created_at, updated_at
 */
class UserModel {
  /**
   * Tìm user theo email
   * @param {string} email 
   * @returns {Promise<object|null>}
   */
  static async findByEmail(email) {
    const query = 'SELECT * FROM users WHERE email = ?';
    try {
      const [rows] = await pool.query(query, [email]);
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      throw new Error('Error finding user by email: ' + error.message);
    }
  }

  /**
   * Tìm user theo phone
   * @param {string} phone 
   * @returns {Promise<object|null>}
   */
  static async findByPhone(phone) {
    const query = 'SELECT * FROM users WHERE phone = ?';
    try {
      const [rows] = await pool.query(query, [phone]);
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      throw new Error('Error finding user by phone: ' + error.message);
    }
  }

  /**
   * Tìm user theo ID
   * @param {number} id 
   * @returns {Promise<object|null>}
   */
  static async findById(id) {
    const query = 'SELECT id, full_name, email, phone, role, status, email_verified_at, created_at, updated_at FROM users WHERE id = ?';
    try {
      const [rows] = await pool.query(query, [id]);
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      throw new Error('Error finding user by ID: ' + error.message);
    }
  }

  /**
   * Tạo user mới
   * @param {object} userData - { full_name, email, password_hash, phone, role }
   * @returns {Promise<number>} User ID
   */
  static async create(userData) {
    const query = `
      INSERT INTO users (full_name, email, password_hash, phone, role, status) 
      VALUES (?, ?, ?, ?, ?, 'active')
    `;
    try {
      const [result] = await pool.query(query, [
        userData.full_name,
        userData.email,
        userData.password_hash,
        userData.phone || null,
        userData.role || 'customer'
      ]);
      return result.insertId;
    } catch (error) {
      // Xử lý lỗi duplicate entry
      if (error.code === 'ER_DUP_ENTRY') {
        if (error.message.includes('uq_users_email')) {
          throw { statusCode: 409, message: 'Email đã được sử dụng' };
        }
        if (error.message.includes('uq_users_phone')) {
          throw { statusCode: 409, message: 'Số điện thoại đã được sử dụng' };
        }
      }
      throw new Error('Error creating user: ' + error.message);
    }
  }

  /**
   * Cập nhật thời gian verify email
   * @param {number} userId 
   */
  static async markEmailAsVerified(userId) {
    const query = 'UPDATE users SET email_verified_at = NOW() WHERE id = ?';
    try {
      await pool.query(query, [userId]);
    } catch (error) {
      throw new Error('Error marking email as verified: ' + error.message);
    }
  }

  /**
   * Cập nhật trạng thái user
   * @param {number} userId 
   * @param {string} status - 'active' hoặc 'blocked'
   */
  static async updateStatus(userId, status) {
    const query = 'UPDATE users SET status = ? WHERE id = ?';
    try {
      await pool.query(query, [status, userId]);
    } catch (error) {
      throw new Error('Error updating user status: ' + error.message);
    }
  }
}

export default UserModel;
