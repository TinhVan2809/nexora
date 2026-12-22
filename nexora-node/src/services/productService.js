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

  static async addProductImage(productId, imageUrl, user) {
    ProductService.requireAdmin(user);
    return ProductModel.addProductImage(productId, imageUrl);
  }

  static async getRelatedProducts(productId, limit) {
    return ProductModel.getRelatedProducts(productId, limit);
  }

  static async getProductReviews(productId, page, limit, userId) {
    return ProductModel.getProductReviews(productId, page, limit, userId);
  }

  static async createProductReview(userId, productId, review) {
    return ProductModel.createProductReview(userId, productId, review);
  }

  static async updateProductReview(userId, productId, reviewId, review) {
    return ProductModel.updateProductReview(userId, productId, reviewId, review);
  }

  static async deleteProductReview(userId, productId, reviewId) {
    return ProductModel.deleteProductReview(userId, productId, reviewId);
  }

  static async addProduct(productData, user) {
    ProductService.requireAdmin(user);
    return ProductModel.addProduct(productData);
  }

  static async updateProduct(productId, variantId, productData, user) {
    ProductService.requireAdmin(user);
    return ProductModel.updateProduct(productId, variantId, productData);
  }

  static async updateProductInfo(productId, productData, user) {
    ProductService.requireAdmin(user);
    return ProductModel.updateProductInfo(productId, productData);
  }

  static async updateVariant(productId, variantId, variantData, user) {
    ProductService.requireAdmin(user);
    return ProductModel.updateVariant(productId, variantId, variantData);
  }

  static async addVariant(productId, variantData, user) {
    ProductService.requireAdmin(user);
    return ProductModel.addVariant(productId, variantData);
  }

  static async deleteVariant(productId, variantId, user) {
    ProductService.requireAdmin(user);
    return ProductModel.deleteVariant(productId, variantId);
  }

  static async deleteProduct(productId, user) {
    ProductService.requireAdmin(user);
    return ProductModel.deleteProduct(productId);
  }

  static async getNewProducts() {
    return ProductModel.getNewProducts();
  }

  static async getPhoneProducts(page) {
    return ProductModel.getPhoneProducts(page);
  }

  static async getLaptopProducts(page) {
    return ProductModel.getLaptopProducts(page);
  }

  static async getTabletProducts(page) {
    return ProductModel.getTabletProducts(page);
  }

  static async getBestSellers(limit) {
    return ProductModel.getBestSellers(limit);
  }
}

export default ProductService;
