-- Apply once to add checkout idempotency, shipping methods, and an order event outbox.
CREATE TABLE IF NOT EXISTS shipping_methods (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  code VARCHAR(40) NOT NULL,
  name VARCHAR(100) NOT NULL,
  fee DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_shipping_methods_code (code),
  KEY idx_shipping_methods_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT IGNORE INTO shipping_methods (code, name, fee, is_active)
VALUES
  ('standard', 'Giao hàng tiêu chuẩn', 30000.00, 1),
  ('express', 'Giao hàng nhanh', 60000.00, 1);

ALTER TABLE orders
  ADD COLUMN idempotency_key VARCHAR(100) NULL,
  ADD COLUMN request_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NULL,
  ADD COLUMN shipping_method_id BIGINT UNSIGNED NULL,
  ADD COLUMN shipping_method_name VARCHAR(100) NULL,
  ADD COLUMN tax_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  ADD UNIQUE KEY uq_orders_user_idempotency (user_id, idempotency_key),
  ADD KEY idx_orders_shipping_method (shipping_method_id),
  ADD CONSTRAINT fk_orders_shipping_method
    FOREIGN KEY (shipping_method_id) REFERENCES shipping_methods(id)
    ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE orders
  MODIFY COLUMN status ENUM(
    'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled',
    'payment_failed', 'refunded', 'return_requested', 'returned'
  ) NOT NULL DEFAULT 'pending';

CREATE TABLE IF NOT EXISTS order_status_history (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  order_id BIGINT UNSIGNED NOT NULL,
  actor_user_id BIGINT UNSIGNED NOT NULL,
  from_status VARCHAR(30) DEFAULT NULL,
  to_status VARCHAR(30) NOT NULL,
  note VARCHAR(500) DEFAULT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_order_status_history_order (order_id, created_at),
  CONSTRAINT fk_order_status_history_order
    FOREIGN KEY (order_id) REFERENCES orders(id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_order_status_history_actor
    FOREIGN KEY (actor_user_id) REFERENCES users(id)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS order_outbox (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  order_id BIGINT UNSIGNED NOT NULL,
  event_name VARCHAR(80) NOT NULL,
  payload JSON NOT NULL,
  attempts INT UNSIGNED NOT NULL DEFAULT 0,
  lock_token CHAR(36) CHARACTER SET ascii COLLATE ascii_bin DEFAULT NULL,
  locked_until DATETIME DEFAULT NULL,
  published_at DATETIME DEFAULT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_order_outbox_pending (published_at, locked_until, id),
  CONSTRAINT fk_order_outbox_order
    FOREIGN KEY (order_id) REFERENCES orders(id)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
