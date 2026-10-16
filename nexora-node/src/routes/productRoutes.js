import express from 'express';
import ProductController from '../controllers/productController.js';
import { authenticate, authorizeAdmin } from '../middlewares/authMiddleware.js';
import {
  addProductValidation,
  productIdValidation,
  productVariantIdValidation,
  updateProductValidation,
  handleValidationErrors
} from '../middlewares/validationMiddleware.js';

const router = express.Router();

router.get('/', ProductController.getProducts);
router.get('/new', ProductController.getNewProducts);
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
  addProductValidation,
  handleValidationErrors,
  ProductController.addProduct
);
router.put(
  '/:productId/variants/:variantId',
  authenticate,
  authorizeAdmin,
  productVariantIdValidation,
  updateProductValidation,
  handleValidationErrors,
  ProductController.updateProduct
);
router.delete(
  '/:productId',
  authenticate,
  authorizeAdmin,
  productIdValidation,
  handleValidationErrors,
  ProductController.deleteProduct
);

export default router;
