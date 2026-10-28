import express from 'express';
import ProductController from '../controllers/productController.js';
import { authenticate, authorizeAdmin } from '../middlewares/authMiddleware.js';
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
router.get('/new', ProductController.getNewProducts);
router.get('/options', ProductController.getProductOptions);
router.get(
  '/:productId/related',
  productIdValidation,
  handleValidationErrors,
  ProductController.getRelatedProducts
);
router.get(
  '/:productId',
  productIdValidation,
  handleValidationErrors,
  ProductController.getProductById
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
  productIdValidation,
  updateProductInfoValidation,
  handleValidationErrors,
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
