import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

// Kiểm tra xem có phải TiDB Cloud không (dựa vào host)
const isTiDBCloud = process.env.DB_HOST?.includes('tidbcloud.com');
const configuredConnectionLimit = Number.parseInt(process.env.DB_CONNECTION_LIMIT || '', 10);
const connectionLimit = Number.isInteger(configuredConnectionLimit)
  ? Math.min(Math.max(configuredConnectionLimit, 1), 10)
  : 10;

// Cấu hình SSL cho TiDB Cloud
const sslConfig = isTiDBCloud ? {
  ssl: {
    minVersion: 'TLSv1.2',
    rejectUnauthorized: true
  }
} : {};

// Tạo connection pool để quản lý kết nối DB hiệu quả
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'nexora_db',
  waitForConnections: true,
  connectionLimit,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
  ...sslConfig // Thêm SSL config cho TiDB Cloud
});

// Kiểm tra kết nối database
const testConnection = async () => {
  try {
    const connection = await pool.getConnection();
    console.log('✓ Database connected successfully');
    connection.release();
    return true;
  } catch (error) {
    console.error('✗ Database connection failed:', error.message);
    return false;
  }
};

export { pool, testConnection };
