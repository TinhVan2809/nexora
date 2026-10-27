import CartModel from '../models/cartModel.js';

class CartService {
  static async getItems(userId) {
    return CartModel.getItems(userId);
  }

  static async addItem(userId, variantId) {
    return CartModel.addItem(userId, variantId);
  }

  static async removeItem(userId, variantId) {
    return CartModel.removeItem(userId, variantId);
  }
}

export default CartService;
