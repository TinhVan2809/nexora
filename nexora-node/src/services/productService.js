import ProductModel from "../models/productModel.js";

class ProductService {
  static requireAdmin(user) {
    if (user?.role !== "admin") {
      const error = new Error("Bạn không có quyền thực hiện thao tác này");
      error.statusCode = 403;
      throw error;
    }
  }

  static async getProducts(page, limit) {
    return ProductModel.getProducts(page, limit);
  }

  static async getProductOptions() {
    return ProductModel.getProductOptions();
  }

  static async getProductById(productId) {
    const product = await ProductModel.getProductById(productId);
    if (!product) {
      const error = new Error("Không tìm thấy sản phẩm");
      error.statusCode = 404;
      throw error;
    }
    return product;
  }

  static async addProduct(productData, user) {
    ProductService.requireAdmin(user);
    return ProductModel.addProduct(productData);
  }

  static async updateProduct(productId, variantId, productData, user) {
    ProductService.requireAdmin(user);
    return ProductModel.updateProduct(productId, variantId, productData);
  }

  static async deleteProduct(productId, user) {
    ProductService.requireAdmin(user);
    return ProductModel.deleteProduct(productId);
  }

  static async getNewProducts() {
    return ProductModel.getNewProducts();
  }
}

export default ProductService;
