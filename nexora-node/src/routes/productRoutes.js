import express from 'express';
import { body, param } from 'express-validator';
import ProductController from '../controllers/productController.js';
import {
  authenticate,
  authorizeAdmin,
  optionalAuthenticate
} from '../middlewares/authMiddleware.js';
import {
  receiveOptionalProductImage,
  receiveProductImage
} from '../middlewares/productImageMiddleware.js';
import {
  addProductValidation,
  handleProductValidationErrors,
  productIdValidation,
  productVariantIdValidation,
  updateProductValidation,
  handleValidationErrors,
  addVariantValidation,
  updateVariantValidation,
  updateProductInfoValidation
} from '../middlewares/validationMiddleware.js';

const router = express.Router();

router.get('/', ProductController.getProducts);
router.get('/phone', ProductController.getPhoneProducts);
router.get('/laptop', ProductController.getLaptopProducts);
router.get('/tablet', ProductController.getTabletProducts);
router.get('/new', ProductController.getNewProducts);
router.get('/best-sellers', ProductController.getBestSellers);
router.get('/options', ProductController.getProductOptions);
router.get(
  '/:productId/related',
  productIdValidation,
  handleValidationErrors,
  ProductController.getRelatedProducts
);
router.get(
  '/:productId/reviews',
  optionalAuthenticate,
  productIdValidation,
  handleValidationErrors,
  ProductController.getProductReviews
);
router.post(
  '/:productId/reviews',
  authenticate,
  productIdValidation,
  body('rating').isInt({ min: 1, max: 5 }).toInt(),
  body('comment').optional({ nullable: true }).isString().trim().isLength({ max: 5000 }),
  handleValidationErrors,
  ProductController.createProductReview
);
router.put(
  '/:productId/reviews/:reviewId',
  authenticate,
  productIdValidation,
  param('reviewId').isInt({ min: 1 }).toInt(),
  body('rating').isInt({ min: 1, max: 5 }).toInt(),
  body('comment').optional({ nullable: true }).isString().trim().isLength({ max: 5000 }),
  handleValidationErrors,
  ProductController.updateProductReview
);
router.delete(
  '/:productId/reviews/:reviewId',
  authenticate,
  productIdValidation,
  param('reviewId').isInt({ min: 1 }).toInt(),
  handleValidationErrors,
  ProductController.deleteProductReview
);
router.get(
  '/:productId',
  productIdValidation,
  handleValidationErrors,
  ProductController.getProductById
);
router.post(
  '/:productId/images',
  authenticate,
  authorizeAdmin,
  productIdValidation,
  handleValidationErrors,
  receiveProductImage,
  ProductController.addProductImage
);
router.post(
  '/',
  authenticate,
  authorizeAdmin,
  receiveProductImage,
  addProductValidation,
  handleProductValidationErrors,
  ProductController.addProduct
);
router.post(
  '/:productId/variants',
  authenticate,
  authorizeAdmin,
  receiveOptionalProductImage,
  productIdValidation,
  addVariantValidation,
  handleProductValidationErrors,
  ProductController.addVariant
);
router.put(
  '/:productId',
  authenticate,
  authorizeAdmin,
  receiveOptionalProductImage,
  productIdValidation,
  updateProductInfoValidation,
  handleProductValidationErrors,
  ProductController.updateProductInfo
);
router.put(
  '/:productId/variants/:variantId',
  authenticate,
  authorizeAdmin,
  receiveOptionalProductImage,
  productVariantIdValidation,
  updateVariantValidation,
  handleProductValidationErrors,
  ProductController.updateVariant
);
router.delete(
  '/:productId',
  authenticate,
  authorizeAdmin,
  productIdValidation,
  handleValidationErrors,
  ProductController.deleteProduct
);
router.delete(
  '/:productId/variants/:variantId',
  authenticate,
  authorizeAdmin,
  productVariantIdValidation,
  handleValidationErrors,
  ProductController.deleteVariant
);

export default router;
