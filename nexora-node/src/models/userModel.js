import { pool } from '../config/database.js';

/**
 * User Model - Quản lý tất cả database operations liên quan đến users
 * Database schema: id, full_name, email, password_hash, phone, role, status, token_version, email_verified_at, created_at, updated_at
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
    const query = 'SELECT id, full_name, email, phone, role, status, token_version, email_verified_at, created_at, updated_at FROM users WHERE id = ?';
    try {
      const [rows] = await pool.query(query, [id]);
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      throw new Error('Error finding user by ID: ' + error.message);
    }
  }

  static async createRefreshToken(userId, tokenHash, tokenVersion, expiresAt) {
    await pool.query('DELETE FROM refresh_tokens WHERE expires_at <= UTC_TIMESTAMP()');
    await pool.query(
      `INSERT INTO refresh_tokens (user_id, token_hash, token_version, expires_at)
       VALUES (?, ?, ?, ?)`,
      [userId, tokenHash, tokenVersion, toUtcSqlDatetime(expiresAt)]
    );
  }

  static async rotateRefreshToken(oldTokenHash, newTokenHash, expiresAt) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      const [tokenRows] = await connection.query(
        `SELECT id, user_id
         FROM refresh_tokens
         WHERE token_hash = ?`,
        [oldTokenHash]
      );
      if (tokenRows.length === 0) {
        await connection.commit();
        return null;
      }

      const token = tokenRows[0];
      const [userRows] = await connection.query(
        `SELECT id, full_name, email, phone, role, status, token_version, created_at
         FROM users
         WHERE id = ?
         FOR UPDATE`,
        [token.user_id]
      );
      const [lockedTokenRows] = await connection.query(
        `SELECT id, user_id, token_version, expires_at > UTC_TIMESTAMP() AS is_valid
         FROM refresh_tokens
         WHERE token_hash = ?
         FOR UPDATE`,
        [oldTokenHash]
      );

      if (lockedTokenRows.length === 0) {
        await connection.commit();
        return null;
      }

      const lockedToken = lockedTokenRows[0];
      const user = userRows[0];
      const validSession =
        Number(lockedToken.is_valid) === 1 &&
        user &&
        user.status === 'active' &&
        Number(lockedToken.token_version) === Number(user.token_version);

      await connection.query('DELETE FROM refresh_tokens WHERE id = ?', [lockedToken.id]);

      if (!validSession) {
        await connection.commit();
        return null;
      }

      await connection.query(
        `INSERT INTO refresh_tokens (user_id, token_hash, token_version, expires_at)
         VALUES (?, ?, ?, ?)`,
        [user.id, newTokenHash, user.token_version, toUtcSqlDatetime(expiresAt)]
      );

      await connection.commit();
      return user;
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

  static async revokeRefreshTokens(userId, tokenHash) {
    await pool.query(
      'DELETE FROM refresh_tokens WHERE user_id = ? AND token_hash = ?',
      [userId, tokenHash]
    );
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
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      await connection.query(
        'UPDATE users SET status = ?, token_version = token_version + 1 WHERE id = ?',
        [status, userId]
      );
      await connection.query('DELETE FROM refresh_tokens WHERE user_id = ?', [userId]);
      await connection.commit();
    } catch (error) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        error.rollbackError = rollbackError;
      }
      throw new Error('Error updating user status: ' + error.message);
    } finally {
      connection.release();
    }
  }

  static async updateRole(userId, role) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      await connection.query(
        'UPDATE users SET role = ?, token_version = token_version + 1 WHERE id = ?',
        [role, userId]
      );
      await connection.query('DELETE FROM refresh_tokens WHERE user_id = ?', [userId]);
      await connection.commit();
    } catch (error) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        error.rollbackError = rollbackError;
      }
      throw new Error('Error updating user role: ' + error.message);
    } finally {
      connection.release();
    }
  }

  static async updatePasswordHash(userId, passwordHash) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      await connection.query(
        'UPDATE users SET password_hash = ?, token_version = token_version + 1 WHERE id = ?',
        [passwordHash, userId]
      );
      await connection.query('DELETE FROM refresh_tokens WHERE user_id = ?', [userId]);
      await connection.commit();
    } catch (error) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        error.rollbackError = rollbackError;
      }
      throw new Error('Error updating user password: ' + error.message);
    } finally {
      connection.release();
    }
  }
}

const toUtcSqlDatetime = date =>
  date.toISOString().slice(0, 19).replace('T', ' ');

export default UserModel;
