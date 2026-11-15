import express from 'express';
import { body, param, query } from 'express-validator';
import OrderController from '../controllers/orderController.js';
import { authenticate, authorizeAdmin } from '../middlewares/authMiddleware.js';
import { handleValidationErrors } from '../middlewares/validationMiddleware.js';

const router = express.Router();
const ORDER_STATUSES = [
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
  'payment_failed',
  'refunded',
  'return_requested',
  'returned'
];

router.use(authenticate);
router.get('/checkout-options', OrderController.getCheckoutOptions);
router.get(
  '/',
  query('status').optional().custom(value =>
    String(value).split(',').every(status => ORDER_STATUSES.includes(status))
  ),
  query('page').optional().isInt({ min: 1, max: 100000 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 50 }).toInt(),
  handleValidationErrors,
  OrderController.getCustomerOrders
);
router.get(
  '/admin',
  authorizeAdmin,
  query('status').optional().isIn(ORDER_STATUSES),
  query('page').optional().isInt({ min: 1, max: 100000 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  handleValidationErrors,
  OrderController.getAdminOrders
);
router.get(
  '/admin/:orderId',
  authorizeAdmin,
  param('orderId').isInt({ min: 1 }).toInt(),
  handleValidationErrors,
  OrderController.getAdminOrder
);
router.post(
  '/',
  body('cartSnapshot').isArray({ min: 1, max: 50 }),
  body('cartSnapshot.*.variantId').isInt({ min: 1 }).toInt(),
  body('cartSnapshot.*.quantity').isInt({ min: 1, max: 1000 }).toInt(),
  body('cartSnapshot.*.unitPrice').isDecimal({ decimal_digits: '0,2' }),
  body('addressId').optional().isInt({ min: 1 }).toInt(),
  body('newAddress').optional().isObject(),
  body('newAddress.recipientName').if(body('newAddress').exists()).trim().isLength({ min: 2, max: 100 }),
  body('newAddress.phone').if(body('newAddress').exists()).trim().isLength({ min: 8, max: 20 }),
  body('newAddress.province').if(body('newAddress').exists()).trim().isLength({ min: 1, max: 100 }),
  body('newAddress.district').if(body('newAddress').exists()).trim().isLength({ min: 1, max: 100 }),
  body('newAddress.ward').if(body('newAddress').exists()).trim().isLength({ min: 1, max: 100 }),
  body('newAddress.addressLine').if(body('newAddress').exists()).trim().isLength({ min: 1, max: 255 }),
  body('shippingMethodId').isInt({ min: 1 }).toInt(),
  body('paymentMethod').isIn(['cod', 'bank_transfer']),
  body('couponCode').optional({ values: 'falsy' }).isString().isLength({ max: 50 }),
  body('note').optional({ values: 'falsy' }).isString().isLength({ max: 500 }),
  handleValidationErrors,
  OrderController.create
);
router.patch(
  '/:orderId/status',
  authorizeAdmin,
  param('orderId').isInt({ min: 1 }).toInt(),
  body('status').isIn([
    'confirmed',
    'processing',
    'shipped',
    'delivered',
    'cancelled',
    'return_requested',
    'returned'
  ]),
  body('note').optional({ values: 'falsy' }).isString().isLength({ max: 500 }),
  handleValidationErrors,
  OrderController.updateStatus
);
router.patch(
  '/:orderId/payment/confirm',
  authorizeAdmin,
  param('orderId').isInt({ min: 1 }).toInt(),
  body('transactionRef').trim().isLength({ min: 1, max: 255 }),
  handleValidationErrors,
  OrderController.confirmBankTransfer
);
router.get(
  '/idempotency/:key',
  param('key').matches(/^[\w-]{16,100}$/),
  handleValidationErrors,
  OrderController.getByIdempotencyKey
);
router.get(
  '/:orderId',
  param('orderId').isInt({ min: 1 }).toInt(),
  handleValidationErrors,
  OrderController.getById
);

export default router;
