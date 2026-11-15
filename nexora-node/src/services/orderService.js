import { createHash, randomUUID } from 'node:crypto';
import { pool } from '../config/database.js';

const PAYMENT_METHODS = new Set(['cod', 'bank_transfer']);
const moneyToMinor = value => {
  const [whole, fraction = ''] = String(value).split('.');
  return BigInt(whole) * 100n + BigInt((fraction + '00').slice(0, 2));
};
const minorToMoney = value => `${value / 100n}.${String(value % 100n).padStart(2, '0')}`;
const errorWithStatus = (message, statusCode, code) =>
  Object.assign(new Error(message), { statusCode, publicCode: code });
const getRequestHash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const createOrderCode = () => `NX-${Date.now().toString(36).toUpperCase()}-${randomUUID().slice(0, 8).toUpperCase()}`;

function calculateDiscount(coupon, subtotal) {
  if (!coupon) return 0n;

  const minOrder = moneyToMinor(coupon.min_order_amount);
  if (subtotal < minOrder) {
    throw errorWithStatus('Đơn hàng chưa đạt giá trị tối thiểu của mã giảm giá', 422, 'COUPON_MINIMUM_NOT_MET');
  }

  let discount = coupon.discount_type === 'percentage'
    ? (subtotal * moneyToMinor(coupon.discount_value) + 5000n) / 10000n
    : moneyToMinor(coupon.discount_value);

  if (coupon.max_discount_amount !== null) {
    discount = discount < moneyToMinor(coupon.max_discount_amount)
      ? discount
      : moneyToMinor(coupon.max_discount_amount);
  }
  return discount < subtotal ? discount : subtotal;
}

class OrderService {
  static async getCheckoutOptions(userId) {
    const [[addresses], [shippingMethods]] = await Promise.all([
      pool.query(
        `SELECT id, recipient_name, phone, province, district, ward, address_line, is_default
         FROM user_addresses
         WHERE user_id = ?
         ORDER BY is_default DESC, id DESC`,
        [userId]
      ),
      pool.query(
        `SELECT id, code, name, fee
         FROM shipping_methods
         WHERE is_active = 1
         ORDER BY fee, id`
      )
    ]);

    return {
      addresses,
      shippingMethods: shippingMethods.map(method => ({
        ...method,
        fee: String(method.fee)
      }))
    };
  }

  static async createOrder(userId, idempotencyKey, input) {
    if (!idempotencyKey || !/^[\w-]{16,100}$/.test(idempotencyKey)) {
      throw errorWithStatus('Idempotency-Key không hợp lệ', 400, 'INVALID_IDEMPOTENCY_KEY');
    }
    if (!PAYMENT_METHODS.has(input.paymentMethod)) {
      throw errorWithStatus('Phương thức thanh toán hiện chưa được hỗ trợ', 422, 'UNSUPPORTED_PAYMENT_METHOD');
    }
    if ((!input.addressId && !input.newAddress) || (input.addressId && input.newAddress)) {
      throw errorWithStatus('Hãy chọn địa chỉ đã lưu hoặc nhập địa chỉ mới', 422, 'INVALID_ADDRESS');
    }

    const normalizedInput = {
      cartSnapshot: input.cartSnapshot
        .map(item => ({
          variantId: Number(item.variantId),
          quantity: Number(item.quantity),
          unitPrice: String(item.unitPrice)
        }))
        .sort((left, right) => left.variantId - right.variantId),
      addressId: input.addressId ?? null,
      newAddress: input.newAddress ?? null,
      shippingMethodId: input.shippingMethodId,
      paymentMethod: input.paymentMethod,
      couponCode: input.couponCode?.trim().toUpperCase() || null,
      note: input.note?.trim() || null
    };
    if (new Set(normalizedInput.cartSnapshot.map(line => line.variantId)).size !== normalizedInput.cartSnapshot.length) {
      throw errorWithStatus('Giỏ hàng gửi lên không hợp lệ', 400, 'INVALID_CART_SNAPSHOT');
    }
    const requestHash = getRequestHash(normalizedInput);
    const connection = await pool.getConnection();
    let orderId;

    try {
      await connection.beginTransaction();

      const [existingRows] = await connection.execute(
        `SELECT id, order_code, status, request_hash
         FROM orders
         WHERE user_id = ? AND idempotency_key = ?
         FOR UPDATE`,
        [userId, idempotencyKey]
      );
      if (existingRows.length) {
        if (existingRows[0].request_hash !== requestHash) {
          throw errorWithStatus('Idempotency-Key đã được dùng cho yêu cầu khác', 409, 'IDEMPOTENCY_KEY_REUSED');
        }
        orderId = existingRows[0].id;
        await connection.commit();
        return this.getOrder(userId, orderId);
      }

      let address;
      if (normalizedInput.addressId) {
        const [addressRows] = await connection.execute(
          `SELECT recipient_name, phone, province, district, ward, address_line
           FROM user_addresses
           WHERE id = ? AND user_id = ?
           FOR UPDATE`,
          [normalizedInput.addressId, userId]
        );
        if (!addressRows.length) {
          throw errorWithStatus('Không tìm thấy địa chỉ giao hàng', 422, 'ADDRESS_NOT_FOUND');
        }
        address = addressRows[0];
      } else {
        address = normalizedInput.newAddress;
        await connection.execute(
          `INSERT INTO user_addresses
             (user_id, recipient_name, phone, province, district, ward, address_line)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [
            userId,
            address.recipientName,
            address.phone,
            address.province,
            address.district,
            address.ward,
            address.addressLine
          ]
        );
        address = {
          recipient_name: address.recipientName,
          phone: address.phone,
          province: address.province,
          district: address.district,
          ward: address.ward,
          address_line: address.addressLine
        };
      }

      const [methodRows] = await connection.execute(
        `SELECT id, name, fee FROM shipping_methods WHERE id = ? AND is_active = 1 FOR UPDATE`,
        [normalizedInput.shippingMethodId]
      );
      if (!methodRows.length) {
        throw errorWithStatus('Phương thức giao hàng không khả dụng', 422, 'SHIPPING_METHOD_UNAVAILABLE');
      }

      const [cartRows] = await connection.execute(
        `SELECT id FROM carts WHERE user_id = ? FOR UPDATE`,
        [userId]
      );
      if (!cartRows.length) {
        throw errorWithStatus('Giỏ hàng đang trống', 409, 'EMPTY_CART');
      }
      const [lines] = await connection.execute(
        `SELECT pv.id AS variant_id, ci.quantity, pv.sku, pv.color, pv.ram_gb,
                pv.storage_gb, pv.screen_size_in, pv.cpu, pv.gpu,
                pv.price, pv.stock_quantity, pv.is_active,
                p.name AS product_name, p.status AS product_status
         FROM cart_items ci
         INNER JOIN product_variants pv ON pv.id = ci.variant_id
         INNER JOIN products p ON p.id = pv.product_id
         WHERE ci.cart_id = ?
         ORDER BY pv.id
         FOR UPDATE`,
        [cartRows[0].id]
      );
      if (!lines.length) {
        throw errorWithStatus('Giỏ hàng đang trống', 409, 'EMPTY_CART');
      }

      const submittedLines = new Map(
        normalizedInput.cartSnapshot.map(line => [line.variantId, line])
      );
      if (submittedLines.size !== lines.length) {
        throw errorWithStatus('Giỏ hàng đã thay đổi. Vui lòng kiểm tra lại sản phẩm', 409, 'CART_CHANGED');
      }

      let subtotal = 0n;
      for (const line of lines) {
        const submittedLine = submittedLines.get(Number(line.variant_id));
        if (
          !submittedLine
          || submittedLine.quantity !== Number(line.quantity)
        ) {
          throw errorWithStatus('Giỏ hàng đã thay đổi. Vui lòng kiểm tra lại sản phẩm', 409, 'CART_CHANGED');
        }
        if (moneyToMinor(submittedLine.unitPrice) !== moneyToMinor(line.price)) {
          throw errorWithStatus('Giá sản phẩm đã thay đổi. Vui lòng kiểm tra lại giá mới', 409, 'PRICE_CHANGED');
        }
        if (!line.is_active || line.product_status === 'archived') {
          throw errorWithStatus(`Sản phẩm ${line.product_name} không còn kinh doanh`, 409, 'PRODUCT_UNAVAILABLE');
        }
        if (Number(line.quantity) > Number(line.stock_quantity)) {
          throw errorWithStatus(`Sản phẩm ${line.product_name} không đủ tồn kho`, 409, 'INSUFFICIENT_INVENTORY');
        }
        line.unitPriceMinor = moneyToMinor(line.price);
        line.lineTotalMinor = line.unitPriceMinor * BigInt(line.quantity);
        subtotal += line.lineTotalMinor;
      }

      let coupon = null;
      if (normalizedInput.couponCode) {
        const [couponRows] = await connection.execute(
          `SELECT id, discount_type, discount_value, min_order_amount,
                  max_discount_amount, usage_limit
           FROM coupons
           WHERE code = ? AND is_active = 1
             AND starts_at <= UTC_TIMESTAMP() AND expires_at >= UTC_TIMESTAMP()
           FOR UPDATE`,
          [normalizedInput.couponCode]
        );
        if (!couponRows.length) {
          throw errorWithStatus('Mã giảm giá không hợp lệ hoặc đã hết hạn', 422, 'INVALID_COUPON');
        }
        coupon = couponRows[0];
        if (coupon.usage_limit !== null) {
          const [[usage]] = await connection.execute(
            'SELECT COUNT(*) AS used_count FROM coupon_usages WHERE coupon_id = ?',
            [coupon.id]
          );
          if (Number(usage.used_count) >= Number(coupon.usage_limit)) {
            throw errorWithStatus('Mã giảm giá đã hết lượt sử dụng', 422, 'COUPON_LIMIT_REACHED');
          }
        }
      }

      const discount = calculateDiscount(coupon, subtotal);
      const shippingFee = moneyToMinor(methodRows[0].fee);
      const tax = 0n;
      const total = subtotal - discount + shippingFee + tax;
      const orderCode = createOrderCode();
      const [orderResult] = await connection.execute(
        `INSERT INTO orders
           (order_code, user_id, status, subtotal, discount_amount, shipping_fee,
            total_amount, recipient_name, recipient_phone, shipping_address, note,
            idempotency_key, request_hash, shipping_method_id, shipping_method_name, tax_amount)
         VALUES (?, ?, 'pending', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          orderCode,
          userId,
          minorToMoney(subtotal),
          minorToMoney(discount),
          minorToMoney(shippingFee),
          minorToMoney(total),
          address.recipient_name,
          address.phone,
          JSON.stringify(address),
          normalizedInput.note,
          idempotencyKey,
          requestHash,
          methodRows[0].id,
          methodRows[0].name,
          minorToMoney(tax)
        ]
      );
      orderId = orderResult.insertId;

      for (const line of lines) {
        const [stockResult] = await connection.execute(
          `UPDATE product_variants
           SET stock_quantity = stock_quantity - ?
           WHERE id = ? AND is_active = 1 AND stock_quantity >= ?`,
          [line.quantity, line.variant_id, line.quantity]
        );
        if (stockResult.affectedRows !== 1) {
          throw errorWithStatus(`Sản phẩm ${line.product_name} vừa hết hàng`, 409, 'INSUFFICIENT_INVENTORY');
        }
        await connection.execute(
          `INSERT INTO order_items
             (order_id, variant_id, product_name, sku, variant_snapshot, unit_price, quantity, line_total)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            orderId,
            line.variant_id,
            line.product_name,
            line.sku,
            JSON.stringify({
              color: line.color,
              ram_gb: line.ram_gb,
              storage_gb: line.storage_gb,
              screen_size_in: line.screen_size_in,
              cpu: line.cpu,
              gpu: line.gpu
            }),
            minorToMoney(line.unitPriceMinor),
            line.quantity,
            minorToMoney(line.lineTotalMinor)
          ]
        );
      }

      await connection.execute(
        `INSERT INTO payments (order_id, method, amount, status)
         VALUES (?, ?, ?, 'pending')`,
        [orderId, normalizedInput.paymentMethod, minorToMoney(total)]
      );

      if (coupon) {
        await connection.execute(
          `INSERT INTO coupon_usages (coupon_id, user_id, order_id, discount_amount)
           VALUES (?, ?, ?, ?)`,
          [coupon.id, userId, orderId, minorToMoney(discount)]
        );
      }

      await connection.execute('DELETE FROM cart_items WHERE cart_id = ?', [cartRows[0].id]);
      await connection.execute(
        `INSERT INTO order_outbox (order_id, event_name, payload)
         VALUES (?, 'order.created', ?)`,
        [orderId, JSON.stringify({ orderId, orderCode, userId, status: 'pending' })]
      );

      await connection.commit();
    } catch (error) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error('Order transaction rollback failed:', rollbackError);
      }
      if (error.code === 'ER_DUP_ENTRY' && idempotencyKey) {
        const [existingRows] = await pool.execute(
          `SELECT id, request_hash FROM orders WHERE user_id = ? AND idempotency_key = ?`,
          [userId, idempotencyKey]
        );
        if (existingRows.length && existingRows[0].request_hash === requestHash) {
          return this.getOrder(userId, existingRows[0].id);
        }
      }
      throw error;
    } finally {
      connection.release();
    }

    return this.getOrder(userId, orderId);
  }

  static async getOrder(userId, orderId) {
    const [[orders], [items], [payments]] = await Promise.all([
      pool.query(
        `SELECT id, order_code, status, subtotal, discount_amount, shipping_fee,
                tax_amount, total_amount, shipping_method_name, recipient_name,
                recipient_phone, shipping_address, note, created_at
         FROM orders WHERE id = ? AND user_id = ?`,
        [orderId, userId]
      ),
      pool.query(
        `SELECT product_name, sku, variant_snapshot, unit_price, quantity, line_total
         FROM order_items WHERE order_id = ? ORDER BY id`,
        [orderId]
      ),
      pool.query(
        `SELECT method, status, amount FROM payments WHERE order_id = ? ORDER BY id DESC LIMIT 1`,
        [orderId]
      )
    ]);

    if (!orders.length) {
      throw errorWithStatus('Không tìm thấy đơn hàng', 404, 'ORDER_NOT_FOUND');
    }
    return {
      ...orders[0],
      shipping_address: typeof orders[0].shipping_address === 'string'
        ? JSON.parse(orders[0].shipping_address)
        : orders[0].shipping_address,
      payment: payments[0] ?? null,
      items: items.map(item => ({
        ...item,
        variant_snapshot: typeof item.variant_snapshot === 'string'
          ? JSON.parse(item.variant_snapshot)
          : item.variant_snapshot
      }))
    };
  }

  static async getByIdempotencyKey(userId, idempotencyKey) {
    const [rows] = await pool.execute(
      `SELECT id FROM orders WHERE user_id = ? AND idempotency_key = ?`,
      [userId, idempotencyKey]
    );
    if (!rows.length) return null;
    return this.getOrder(userId, rows[0].id);
  }

  static async getCustomerOrders(userId, { status = null, page = 1, limit = 10 } = {}) {
    const safePage = Number.isSafeInteger(Number(page)) && Number(page) > 0
      ? Math.min(Number(page), 100000)
      : 1;
    const safeLimit = Number.isSafeInteger(Number(limit)) && Number(limit) > 0
      ? Math.min(Number(limit), 50)
      : 10;
    const offset = (safePage - 1) * safeLimit;
    const statuses = status
      ? (Array.isArray(status) ? status : String(status).split(','))
      : [];
    const statusFilter = statuses.length
      ? `AND o.status IN (${statuses.map(() => '?').join(', ')})`
      : '';
    const params = statuses.length
      ? [userId, ...statuses, safeLimit, offset]
      : [userId, safeLimit, offset];
    const [[orders], [countRows], [statusRows]] = await Promise.all([
      pool.execute(
        `SELECT o.id, o.order_code, o.status, o.total_amount, o.created_at,
                o.shipping_method_name, o.recipient_name
         FROM orders o
         WHERE o.user_id = ? ${statusFilter}
         ORDER BY o.created_at DESC, o.id DESC
         LIMIT ${safeLimit} OFFSET ${offset}`,
        params
      ),
      pool.execute(
        `SELECT COUNT(*) AS total
         FROM orders o
         WHERE o.user_id = ? ${statusFilter}`,
        statuses.length ? [userId, ...statuses] : [userId]
      ),
      pool.execute(
        `SELECT status, COUNT(*) AS total
         FROM orders
         WHERE user_id = ?
         GROUP BY status`,
        [userId]
      )
    ]);

    if (orders.length) {
      const placeholders = orders.map(() => '?').join(', ');
      const orderIds = orders.map(order => order.id);
      const [[items], [payments]] = await Promise.all([
        pool.execute(
          `SELECT order_id, product_name, sku, quantity, line_total
           FROM order_items
           WHERE order_id IN (${placeholders})
           ORDER BY id`,
          orderIds
        ),
        pool.execute(
          `SELECT order_id, method, status
           FROM payments
           WHERE order_id IN (${placeholders})
           ORDER BY id DESC`,
          orderIds
        )
      ]);
      const itemsByOrder = new Map();
      const paymentsByOrder = new Map();
      for (const item of items) {
        const key = String(item.order_id);
        const orderItems = itemsByOrder.get(key) ?? [];
        orderItems.push(item);
        itemsByOrder.set(key, orderItems);
      }
      for (const payment of payments) {
        const key = String(payment.order_id);
        if (!paymentsByOrder.has(key)) paymentsByOrder.set(key, payment);
      }
      for (const order of orders) {
        order.items = itemsByOrder.get(String(order.id)) ?? [];
        const payment = paymentsByOrder.get(String(order.id));
        order.payment_method = payment?.method ?? null;
        order.payment_status = payment?.status ?? null;
      }
    }

    return {
      orders,
      pagination: {
        page: safePage,
        limit: safeLimit,
        total: Number(countRows[0].total),
        totalPages: Math.ceil(Number(countRows[0].total) / safeLimit)
      },
      statusCounts: statusRows.reduce((counts, row) => {
        counts[row.status] = Number(row.total);
        return counts;
      }, {})
    };
  }

  static async getAdminOrders({ status = null, page = 1, limit = 20 }) {
    const safePage = Number.isSafeInteger(Number(page)) && Number(page) > 0
      ? Math.min(Number(page), 100000)
      : 1;
    const safeLimit = Number.isSafeInteger(Number(limit)) && Number(limit) > 0
      ? Math.min(Number(limit), 100)
      : 20;
    const offset = (safePage - 1) * safeLimit;
    const statusFilter = status ? 'WHERE o.status = ?' : '';
    const countParams = status ? [status] : [];
    const [[orders], [countRows], [statusRows]] = await Promise.all([
      pool.execute(
        `SELECT o.id, o.order_code, o.status, o.total_amount, o.created_at,
                o.recipient_name, o.recipient_phone, u.full_name AS customer_name,
                u.email AS customer_email
         FROM orders o
         INNER JOIN users u ON u.id = o.user_id
         ${statusFilter}
         ORDER BY o.created_at DESC, o.id DESC
         LIMIT ${safeLimit} OFFSET ${offset}`,
        countParams
      ),
      pool.execute(
        `SELECT COUNT(*) AS total FROM orders o ${statusFilter}`,
        countParams
      ),
      pool.query(
        `SELECT status, COUNT(*) AS total FROM orders GROUP BY status`
      )
    ]);

    if (orders.length) {
      const placeholders = orders.map(() => '?').join(', ');
      const [paymentRows] = await pool.execute(
        `SELECT order_id, method, status
         FROM payments
         WHERE order_id IN (${placeholders})
         ORDER BY id DESC`,
        orders.map(order => order.id)
      );
      const latestPayments = new Map();
      for (const payment of paymentRows) {
        if (!latestPayments.has(String(payment.order_id))) {
          latestPayments.set(String(payment.order_id), payment);
        }
      }

      for (const order of orders) {
        const payment = latestPayments.get(String(order.id));
        order.payment_method = payment?.method ?? null;
        order.payment_status = payment?.status ?? null;
      }
    }

    return {
      orders,
      pagination: {
        page: safePage,
        limit: safeLimit,
        total: Number(countRows[0].total),
        totalPages: Math.ceil(Number(countRows[0].total) / safeLimit)
      },
      statusCounts: statusRows.reduce((counts, row) => {
        counts[row.status] = Number(row.total);
        return counts;
      }, {})
    };
  }

  static async getAdminOrder(orderId) {
    const [[orders], [items], [payments], [history]] = await Promise.all([
      pool.execute(
        `SELECT o.id, o.order_code, o.status, o.subtotal, o.discount_amount,
                o.shipping_fee, o.tax_amount, o.total_amount,
                o.shipping_method_name, o.recipient_name, o.recipient_phone,
                o.shipping_address, o.note, o.created_at, o.updated_at,
                u.id AS customer_id, u.full_name AS customer_name,
                u.email AS customer_email, u.phone AS customer_phone
         FROM orders o
         INNER JOIN users u ON u.id = o.user_id
         WHERE o.id = ?`,
        [orderId]
      ),
      pool.execute(
        `SELECT product_name, sku, variant_snapshot, unit_price, quantity, line_total
         FROM order_items WHERE order_id = ? ORDER BY id`,
        [orderId]
      ),
      pool.execute(
        `SELECT method, status, amount, transaction_ref, paid_at, created_at
         FROM payments WHERE order_id = ? ORDER BY id DESC`,
        [orderId]
      ),
      pool.execute(
        `SELECT h.from_status, h.to_status, h.note, h.created_at,
                u.full_name AS actor_name
         FROM order_status_history h
         INNER JOIN users u ON u.id = h.actor_user_id
         WHERE h.order_id = ? ORDER BY h.created_at DESC, h.id DESC`,
        [orderId]
      )
    ]);

    if (!orders.length) {
      throw errorWithStatus('Không tìm thấy đơn hàng', 404, 'ORDER_NOT_FOUND');
    }

    return {
      ...orders[0],
      shipping_address: typeof orders[0].shipping_address === 'string'
        ? JSON.parse(orders[0].shipping_address)
        : orders[0].shipping_address,
      items: items.map(item => ({
        ...item,
        variant_snapshot: typeof item.variant_snapshot === 'string'
          ? JSON.parse(item.variant_snapshot)
          : item.variant_snapshot
      })),
      payments,
      history
    };
  }

  static async confirmBankTransfer(orderId, transactionRef) {
    const connection = await pool.getConnection();
    let order;
    try {
      await connection.beginTransaction();
      const [orderRows] = await connection.execute(
        'SELECT id, user_id, order_code, status FROM orders WHERE id = ? FOR UPDATE',
        [orderId]
      );
      if (!orderRows.length) {
        throw errorWithStatus('Không tìm thấy đơn hàng', 404, 'ORDER_NOT_FOUND');
      }
      order = orderRows[0];
      if (order.status !== 'pending') {
        throw errorWithStatus('Chỉ xác nhận thanh toán cho đơn đang chờ xử lý', 409, 'ORDER_NOT_PENDING');
      }

      const [paymentRows] = await connection.execute(
        `SELECT id, method, status FROM payments
         WHERE order_id = ? ORDER BY id DESC LIMIT 1 FOR UPDATE`,
        [orderId]
      );
      const payment = paymentRows[0];
      if (!payment || payment.method !== 'bank_transfer' || payment.status !== 'pending') {
        throw errorWithStatus('Đơn hàng không có khoản chuyển khoản đang chờ xác nhận', 409, 'PAYMENT_NOT_PENDING');
      }

      await connection.execute(
        `UPDATE payments
         SET status = 'paid', transaction_ref = ?, paid_at = UTC_TIMESTAMP()
         WHERE id = ? AND status = 'pending'`,
        [transactionRef.trim(), payment.id]
      );
      await connection.execute(
        `INSERT INTO order_outbox (order_id, event_name, payload)
         VALUES (?, 'order.payment_updated', ?)`,
        [
          orderId,
          JSON.stringify({
            orderId,
            orderCode: order.order_code,
            userId: order.user_id,
            paymentStatus: 'paid'
          })
        ]
      );
      await connection.commit();
    } catch (error) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error('Payment confirmation rollback failed:', rollbackError);
      }
      throw error;
    } finally {
      connection.release();
    }

    return this.getOrder(order.user_id, orderId);
  }

  static async updateStatus(orderId, actorUserId, nextStatus, note) {
    const transitions = {
      pending: ['confirmed', 'cancelled'],
      confirmed: ['processing', 'cancelled'],
      processing: ['shipped'],
      shipped: ['delivered', 'return_requested'],
      delivered: ['return_requested'],
      return_requested: ['returned']
    };
    const connection = await pool.getConnection();
    let order;

    try {
      await connection.beginTransaction();
      const [orderRows] = await connection.execute(
        'SELECT id, user_id, order_code, status FROM orders WHERE id = ? FOR UPDATE',
        [orderId]
      );
      if (!orderRows.length) {
        throw errorWithStatus('Không tìm thấy đơn hàng', 404, 'ORDER_NOT_FOUND');
      }
      order = orderRows[0];
      if (!transitions[order.status]?.includes(nextStatus)) {
        throw errorWithStatus('Không thể chuyển đơn hàng sang trạng thái này', 409, 'INVALID_ORDER_TRANSITION');
      }

      const [paymentRows] = await connection.execute(
        `SELECT method, status FROM payments
         WHERE order_id = ? ORDER BY id DESC LIMIT 1 FOR UPDATE`,
        [orderId]
      );
      const payment = paymentRows[0];
      if (
        nextStatus === 'confirmed'
        && payment?.method !== 'cod'
        && payment?.status !== 'paid'
      ) {
        throw errorWithStatus('Chỉ xác nhận đơn sau khi thanh toán được xác minh', 409, 'PAYMENT_NOT_VERIFIED');
      }
      if (nextStatus === 'cancelled' && payment?.status === 'paid') {
        throw errorWithStatus('Đơn đã thanh toán cần quy trình hoàn tiền trước khi hủy', 409, 'REFUND_REQUIRED');
      }

      await connection.execute('UPDATE orders SET status = ? WHERE id = ?', [nextStatus, orderId]);
      if (nextStatus === 'cancelled') {
        await connection.execute(
          `UPDATE product_variants pv
           INNER JOIN order_items oi ON oi.variant_id = pv.id
           SET pv.stock_quantity = pv.stock_quantity + oi.quantity
           WHERE oi.order_id = ?`,
          [orderId]
        );
      }
      await connection.execute(
        `INSERT INTO order_status_history
           (order_id, actor_user_id, from_status, to_status, note)
         VALUES (?, ?, ?, ?, ?)`,
        [orderId, actorUserId, order.status, nextStatus, note?.trim() || null]
      );
      await connection.execute(
        `INSERT INTO order_outbox (order_id, event_name, payload)
         VALUES (?, 'order.status_changed', ?)`,
        [
          orderId,
          JSON.stringify({
            orderId,
            orderCode: order.order_code,
            userId: order.user_id,
            status: nextStatus
          })
        ]
      );
      await connection.commit();
    } catch (error) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error('Order status transaction rollback failed:', rollbackError);
      }
      throw error;
    } finally {
      connection.release();
    }

    return this.getOrder(order.user_id, orderId);
  }
}

export default OrderService;
