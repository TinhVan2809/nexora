import express from 'express';
import { body, param } from 'express-validator';
import CartController from '../controllers/cartController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { handleValidationErrors } from '../middlewares/validationMiddleware.js';

const router = express.Router();

router.get('/items', authenticate, CartController.getItems);

router.post(
  '/items',
  authenticate,
  body('variant_id')
    .isInt({ min: 1 })
    .withMessage('variant_id phải là số nguyên dương')
    .toInt(),
  body('quantity')
    .isInt({ min: 1, max: 1000 })
    .withMessage('quantity phải là số nguyên từ 1 đến 1000')
    .toInt(),
  handleValidationErrors,
  CartController.addItem
);

router.delete(
  '/items/:variantId',
  authenticate,
  param('variantId')
    .isInt({ min: 1 })
    .withMessage('variantId phải là số nguyên dương')
    .toInt(),
  handleValidationErrors,
  CartController.removeItem
);

export default router;
