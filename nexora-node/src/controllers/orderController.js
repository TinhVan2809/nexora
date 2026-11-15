import OrderService from '../services/orderService.js';
import { successResponse } from '../utils/responseUtils.js';

class OrderController {
  static async getCustomerOrders(req, res, next) {
    try {
      const result = await OrderService.getCustomerOrders(req.user.id, {
        status: req.query.status
          ? String(req.query.status).split(',')
          : null,
        page: Number(req.query.page) || 1,
        limit: Number(req.query.limit) || 10
      });
      return successResponse(res, 200, 'Đã tải đơn hàng của bạn', result);
    } catch (error) {
      return next(error);
    }
  }

  static async getAdminOrders(req, res, next) {
    try {
      const result = await OrderService.getAdminOrders({
        status: req.query.status || null,
        page: Number(req.query.page) || 1,
        limit: Number(req.query.limit) || 20
      });
      return successResponse(res, 200, 'Đã tải danh sách đơn hàng', result);
    } catch (error) {
      return next(error);
    }
  }

  static async getAdminOrder(req, res, next) {
    try {
      const order = await OrderService.getAdminOrder(req.params.orderId);
      return successResponse(res, 200, 'Đã tải chi tiết đơn hàng', { order });
    } catch (error) {
      return next(error);
    }
  }

  static async getCheckoutOptions(req, res, next) {
    try {
      const options = await OrderService.getCheckoutOptions(req.user.id);
      return successResponse(res, 200, 'Đã tải thông tin thanh toán', options);
    } catch (error) {
      return next(error);
    }
  }

  static async create(req, res, next) {
    try {
      const order = await OrderService.createOrder(
        req.user.id,
        req.get('Idempotency-Key'),
        req.body
      );
      return successResponse(res, 201, 'Đặt hàng thành công', { order });
    } catch (error) {
      return next(error);
    }
  }

  static async getById(req, res, next) {
    try {
      const order = await OrderService.getOrder(req.user.id, req.params.orderId);
      return successResponse(res, 200, 'Đã tải thông tin đơn hàng', { order });
    } catch (error) {
      return next(error);
    }
  }

  static async getByIdempotencyKey(req, res, next) {
    try {
      const order = await OrderService.getByIdempotencyKey(req.user.id, req.params.key);
      return successResponse(
        res,
        200,
        order ? 'Đã khôi phục đơn hàng' : 'Chưa có đơn hàng cho yêu cầu này',
        { order }
      );
    } catch (error) {
      return next(error);
    }
  }

  static async confirmBankTransfer(req, res, next) {
    try {
      const order = await OrderService.confirmBankTransfer(
        req.params.orderId,
        req.body.transactionRef
      );
      return successResponse(res, 200, 'Đã xác nhận khoản chuyển khoản', { order });
    } catch (error) {
      return next(error);
    }
  }

  static async updateStatus(req, res, next) {
    try {
      await OrderService.updateStatus(
        req.params.orderId,
        req.user.id,
        req.body.status,
        req.body.note
      );
      const order = await OrderService.getAdminOrder(req.params.orderId);
      return successResponse(res, 200, 'Đã cập nhật trạng thái đơn hàng', { order });
    } catch (error) {
      return next(error);
    }
  }
}

export default OrderController;
