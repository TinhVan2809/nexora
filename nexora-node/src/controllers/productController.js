import ProductModel from '../models/productModel.js';
import ProductService from '../services/productService.js';
import { cleanupProductImage } from '../middlewares/productImageMiddleware.js';
import { successResponse } from '../utils/responseUtils.js';

class ProductController {
  static async getProductOptions(req, res, next) {
    try {
      const options = await ProductService.getProductOptions();
      return successResponse(res, 200, 'Lấy danh mục và thương hiệu thành công', options);
    } catch (error) {
      try {
        await cleanupProductImage(req);
      } catch (cleanupError) {
        error.cleanupError = cleanupError;
      }
      return next(error);
    }
  }

  // Lấy danh sách sản phẩm phân trang.
  static async getProducts(req, res, next) {
    const page = req.query.page === undefined ? 1 : Number(req.query.page);
    const limit = req.query.limit === undefined ? 10 : Number(req.query.limit);

    if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1) {
      return res.status(400).json({
        success: false,
        message: 'page và limit phải là số nguyên dương'
      });
    }

    try {
      const result = await ProductModel.getProducts(page, limit);
      return successResponse(res, 200, 'Lấy danh sách sản phẩm thành công', result);
    } catch (error) {
      return next(error);
    }
  }

  static async getPhoneProducts(req, res, next) {
    const page = req.query.page === undefined ? 1 : Number(req.query.page);
    if (!Number.isSafeInteger(page) || page < 1 || page > 100000) {
      return res.status(400).json({
        success: false,
        message: 'page phải là số nguyên từ 1 đến 100000'
      });
    }

    try {
      const result = await ProductService.getPhoneProducts(page);
      return successResponse(
        res,
        200,
        'Lấy danh sách điện thoại thành công',
        result
      );
    } catch (error) {
      return next(error);
    }
  }

  static async getLaptopProducts(req, res, next) {
    const page = req.query.page === undefined ? 1 : Number(req.query.page);
    if (!Number.isSafeInteger(page) || page < 1 || page > 100000) {
      return res.status(400).json({
        success: false,
        message: 'page phải là số nguyên từ 1 đến 100000'
      });
    }

    try {
      const result = await ProductService.getLaptopProducts(page);
      return successResponse(
        res,
        200,
        'Lấy danh sách laptop thành công',
        result
      );
    } catch (error) {
      return next(error);
    }
  }

  static async getTabletProducts(req, res, next) {
    const page = req.query.page === undefined ? 1 : Number(req.query.page);
    if (!Number.isSafeInteger(page) || page < 1 || page > 100000) {
      return res.status(400).json({
        success: false,
        message: 'page phải là số nguyên từ 1 đến 100000'
      });
    }

    try {
      const result = await ProductService.getTabletProducts(page);
      return successResponse(
        res,
        200,
        'Lấy danh sách tablet thành công',
        result
      );
    } catch (error) {
      return next(error);
    }
  }

  // Lấy chi tiết một sản phẩm.
  static async getProductById(req, res, next) {
    try {
      const product = await ProductService.getProductById(req.params.productId);
      return successResponse(res, 200, 'Lấy chi tiết sản phẩm thành công', { product });
    } catch (error) {
      return next(error);
    }
  }

  static async addProductImage(req, res, next) {
    try {
      const image = await ProductService.addProductImage(
        Number(req.params.productId),
        req.body.image_url,
        req.user
      );
      return successResponse(res, 201, 'Tải ảnh phụ sản phẩm thành công', { image });
    } catch (error) {
      try {
        await cleanupProductImage(req);
      } catch (cleanupError) {
        error.cleanupError = cleanupError;
      }
      return next(error);
    }
  }

  static async getRelatedProducts(req, res, next) {
    const limit = req.query.limit === undefined ? 8 : Number(req.query.limit);
    if (!Number.isInteger(limit) || limit < 1 || limit > 24) {
      return res.status(400).json({
        success: false,
        message: 'limit phải là số nguyên từ 1 đến 24'
      });
    }

    try {
      const products = await ProductService.getRelatedProducts(
        Number(req.params.productId),
        limit
      );
      return successResponse(
        res,
        200,
        'Lấy danh sách sản phẩm liên quan thành công',
        { products }
      );
    } catch (error) {
      return next(error);
    }
  }

  static async getProductReviews(req, res, next) {
    const page = req.query.page === undefined ? 1 : Number(req.query.page);
    const limit = req.query.limit === undefined ? 10 : Number(req.query.limit);
    if (
      !Number.isSafeInteger(page) ||
      page < 1 ||
      page > 100000 ||
      !Number.isSafeInteger(limit) ||
      limit < 1 ||
      limit > 50
    ) {
      return res.status(400).json({
        success: false,
        message: 'page phải từ 1 đến 100000 và limit phải từ 1 đến 50'
      });
    }

    try {
      const result = await ProductService.getProductReviews(
        Number(req.params.productId),
        page,
        limit,
        req.user?.id ?? null
      );
      return successResponse(res, 200, 'Lấy danh sách đánh giá thành công', result);
    } catch (error) {
      return next(error);
    }
  }

  static async createProductReview(req, res, next) {
    try {
      const review = await ProductService.createProductReview(
        req.user.id,
        Number(req.params.productId),
        req.body
      );
      return successResponse(res, 201, 'Gửi đánh giá thành công, đang chờ duyệt', { review });
    } catch (error) {
      return next(error);
    }
  }

  static async updateProductReview(req, res, next) {
    try {
      const review = await ProductService.updateProductReview(
        req.user.id,
        Number(req.params.productId),
        Number(req.params.reviewId),
        req.body
      );
      return successResponse(res, 200, 'Cập nhật đánh giá thành công, đang chờ duyệt', { review });
    } catch (error) {
      return next(error);
    }
  }

  static async deleteProductReview(req, res, next) {
    try {
      await ProductService.deleteProductReview(
        req.user.id,
        Number(req.params.productId),
        Number(req.params.reviewId)
      );
      return successResponse(res, 200, 'Đã xóa đánh giá thành công', {
        reviewId: Number(req.params.reviewId)
      });
    } catch (error) {
      return next(error);
    }
  }

  // Thêm sản phẩm
  static async addProduct(req, res, next) {
    try {
      const productId = await ProductService.addProduct(req.body, req.user);
      return successResponse(res, 201, 'Thêm sản phẩm thành công', { productId });
    } catch (error) {
      try {
        await cleanupProductImage(req);
      } catch (cleanupError) {
        error.cleanupError = cleanupError;
      }
      return next(error);
    }
  }

  // Cập nhật sản phẩm
  static async updateProduct(req, res, next) {
    try {
      const { productId, variantId } = req.params;
      await ProductService.updateProduct(
        Number(productId),
        Number(variantId),
        req.body,
        req.user
      );
      return successResponse(res, 200, 'Cập nhật sản phẩm thành công', {
        productId: Number(productId),
        variantId: Number(variantId)
      });
    } catch (error) {
      return next(error);
    }
  }

  // Cập nhật thông tin chung sản phẩm
  static async updateProductInfo(req, res, next) {
    try {
      const productId = Number(req.params.productId);
      await ProductService.updateProductInfo(productId, req.body, req.user);
      return successResponse(res, 200, 'Cập nhật thông tin sản phẩm thành công', {
        productId
      });
    } catch (error) {
      try {
        await cleanupProductImage(req);
      } catch (cleanupError) {
        error.cleanupError = cleanupError;
      }
      return next(error);
    }
  }

  // Cập nhật một biến thể
  static async updateVariant(req, res, next) {
    try {
      const { productId, variantId } = req.params;
      await ProductService.updateVariant(
        Number(productId),
        Number(variantId),
        req.body,
        req.user
      );
      return successResponse(res, 200, 'Cập nhật biến thể thành công', {
        productId: Number(productId),
        variantId: Number(variantId)
      });
    } catch (error) {
      try {
        await cleanupProductImage(req);
      } catch (cleanupError) {
        error.cleanupError = cleanupError;
      }
      return next(error);
    }
  }

  // Thêm biến thể mới cho sản phẩm
  static async addVariant(req, res, next) {
    try {
      const productId = Number(req.params.productId);
      const variantId = await ProductService.addVariant(
        productId,
        req.body,
        req.user
      );
      return successResponse(res, 201, 'Thêm biến thể mới thành công', {
        productId,
        variantId
      });
    } catch (error) {
      try {
        await cleanupProductImage(req);
      } catch (cleanupError) {
        error.cleanupError = cleanupError;
      }
      return next(error);
    }
  }

  // Xóa sản phẩm
  static async deleteProduct(req, res, next) {
    try {
      const productId = Number(req.params.productId);
      await ProductService.deleteProduct(productId, req.user);
      return successResponse(res, 200, 'Đã chuyển sản phẩm vào lưu trữ', { productId });
    } catch (error) {
      return next(error);
    }
  }

  // Xóa biến thể
  static async deleteVariant(req, res, next) {
    try {
      const { productId, variantId } = req.params;
      await ProductService.deleteVariant(
        Number(productId),
        Number(variantId),
        req.user
      );
      return successResponse(res, 200, 'Đã xóa biến thể thành công', {
        productId: Number(productId),
        variantId: Number(variantId)
      });
    } catch (error) {
      return next(error);
    }
  }

  // Lấy 4 sản phẩm mới nhất
  static async getNewProducts(req, res, next) {
    try {
      const products = await ProductService.getNewProducts();
      return successResponse(
        res,
        200,
        'Lấy danh sách sản phẩm mới thành công',
        { products }
      );
    } catch (error) {
      return next(error);
    }
  }

  static async getBestSellers(req, res, next) {
    const limit = req.query.limit === undefined ? 8 : Number(req.query.limit);
    if (!Number.isSafeInteger(limit) || limit < 1 || limit > 24) {
      return res.status(400).json({
        success: false,
        message: 'limit phải là số nguyên từ 1 đến 24'
      });
    }

    try {
      const products = await ProductService.getBestSellers(limit);
      return successResponse(
        res,
        200,
        'Lấy danh sách sản phẩm bán chạy thành công',
        { products }
      );
    } catch (error) {
      return next(error);
    }
  }

}

export default ProductController;