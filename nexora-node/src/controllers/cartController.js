import CartService from '../services/cartService.js';
import { successResponse } from '../utils/responseUtils.js';

class CartController {
  static async getItems(req, res, next) {
    try {
      const cart = await CartService.getItems(req.user.id);
      return successResponse(res, 200, 'Lấy danh sách sản phẩm trong giỏ hàng thành công', cart);
    } catch (error) {
      return next(error);
    }
  }

  static async addItem(req, res, next) {
    try {
      const item = await CartService.addItem(
        req.user.id,
        req.body.variant_id,
        req.body.quantity
      );
      return successResponse(res, 200, 'Đã thêm sản phẩm vào giỏ hàng', { item });
    } catch (error) {
      return next(error);
    }
  }

  static async removeItem(req, res, next) {
    try {
      const item = await CartService.removeItem(req.user.id, req.params.variantId);
      return successResponse(res, 200, 'Đã xóa sản phẩm khỏi giỏ hàng', { item });
    } catch (error) {
      return next(error);
    }
  }
}

export default CartController;
