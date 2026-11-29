import CartModel from '../models/cartModel.js';

class CartService {
  static async getItems(userId) {
    return CartModel.getItems(userId);
  }

  static async addItem(userId, variantId, quantity) {
    return CartModel.addItem(userId, variantId, quantity);
  }

  static async removeItem(userId, variantId) {
    return CartModel.removeItem(userId, variantId);
  }
}

export default CartService;
