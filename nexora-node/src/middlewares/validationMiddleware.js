import { body, param, validationResult } from 'express-validator';
import { errorResponse } from '../utils/responseUtils.js';
import { cleanupProductImage } from './productImageMiddleware.js';

/**
 * Validation rules cho đăng ký
 */
export const registerValidation = [
  body('full_name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Họ tên phải có từ 2-100 ký tự')
    .matches(/^[a-zA-ZÀ-ỹ\s]+$/)
    .withMessage('Họ tên chỉ được chứa chữ cái và khoảng trắng'),
  
  body('email')
    .trim()
    .isEmail()
    .withMessage('Email không hợp lệ')
    .normalizeEmail(),
  
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password phải có ít nhất 6 ký tự')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password phải chứa ít nhất 1 chữ hoa, 1 chữ thường và 1 số'),
  
  body('confirmPassword')
    .custom((value, { req }) => value === req.body.password)
    .withMessage('Confirm password không khớp với password'),
  
  body('phone')
    .optional()
    .trim()
    .matches(/^[0-9]{10,11}$/)
    .withMessage('Số điện thoại không hợp lệ (10-11 chữ số)')
];

/**
 * Validation rules cho đăng nhập
 */
export const loginValidation = [
  body('email')
    .trim()
    .isEmail()
    .withMessage('Email không hợp lệ')
    .normalizeEmail(),
  
  body('password')
    .notEmpty()
    .withMessage('Password không được để trống')
];

/**
 * Validation rules for creating a product with one variant and optional image.
 */
export const addProductValidation = [
  body('name')
    .trim()
    .isLength({ min: 1, max: 255 })
    .withMessage('Tên sản phẩm phải có từ 1-255 ký tự'),
  body('category_id')
    .isInt({ min: 1 })
    .withMessage('category_id phải là số nguyên dương')
    .toInt(),
  body('brand_id')
    .isInt({ min: 1 })
    .withMessage('brand_id phải là số nguyên dương')
    .toInt(),
  body('description')
    .optional({ values: 'null' })
    .isString()
    .withMessage('Mô tả phải là chuỗi'),
  body('slug')
    .optional()
    .trim()
    .isLength({ min: 1, max: 280 })
    .matches(/^[a-zA-Z0-9-]+$/)
    .withMessage('slug chỉ được chứa chữ cái, số và dấu gạch ngang'),
  body('image_url')
    .matches(/^\/?uploads\/products\/[A-Za-z0-9_-]+\.webp$/i)
    .withMessage('Ảnh phải là file .webp trong uploads/products'),
  body('variant')
    .isObject()
    .withMessage('variant phải là một object'),
  body('variant.sku')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('SKU phải có từ 1-100 ký tự'),
  body('variant.price')
    .isDecimal({ decimal_digits: '0,2' })
    .withMessage('Giá phải là số thập phân tối đa 2 chữ số')
    .custom(value => Number(value) > 0 && Number(value) <= 9999999999.99)
    .withMessage('Giá phải lớn hơn 0 và không vượt quá 9999999999.99'),
  body('variant.compare_at_price')
    .optional({ values: 'null' })
    .isDecimal({ decimal_digits: '0,2' })
    .withMessage('Giá so sánh phải là số thập phân tối đa 2 chữ số')
    .custom(value => Number(value) >= 0 && Number(value) <= 9999999999.99)
    .withMessage('Giá so sánh không hợp lệ'),
  body('variant.stock_quantity')
    .optional()
    .isInt({ min: 0, max: 4294967295 })
    .withMessage('Số lượng phải là số nguyên không âm')
    .toInt(),
  body('variant.color')
    .optional({ values: 'null' })
    .isString()
    .isLength({ max: 50 })
    .withMessage('Màu sắc tối đa 50 ký tự'),
  body('variant.ram_gb')
    .optional({ values: 'null' })
    .isInt({ min: 0, max: 65535 })
    .withMessage('RAM phải là số nguyên từ 0 đến 65535')
    .toInt(),
  body('variant.storage_gb')
    .optional({ values: 'null' })
    .isInt({ min: 0, max: 4294967295 })
    .withMessage('Dung lượng lưu trữ phải là số nguyên không âm')
    .toInt(),
  body('variant.screen_size_in')
    .optional({ values: 'null' })
    .isDecimal({ decimal_digits: '0,1' })
    .withMessage('Kích thước màn hình tối đa 1 chữ số thập phân')
    .custom(value => Number(value) >= 0 && Number(value) <= 999.9)
    .withMessage('Kích thước màn hình không hợp lệ'),
  body('variant.cpu')
    .optional({ values: 'null' })
    .isString()
    .isLength({ max: 120 })
    .withMessage('CPU tối đa 120 ký tự'),
  body('variant.gpu')
    .optional({ values: 'null' })
    .isString()
    .isLength({ max: 120 })
    .withMessage('GPU tối đa 120 ký tự')
];

export const updateProductValidation = addProductValidation;

export const addVariantValidation = [
  body('sku')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('SKU phải có từ 1-100 ký tự'),
  body('price')
    .isDecimal({ decimal_digits: '0,2' })
    .withMessage('Giá phải là số thập phân tối đa 2 chữ số')
    .custom(value => Number(value) > 0 && Number(value) <= 9999999999.99)
    .withMessage('Giá phải lớn hơn 0 và không vượt quá 9999999999.99'),
  body('compare_at_price')
    .optional({ values: 'null' })
    .isDecimal({ decimal_digits: '0,2' })
    .withMessage('Giá so sánh phải là số thập phân tối đa 2 chữ số')
    .custom(value => Number(value) >= 0 && Number(value) <= 9999999999.99)
    .withMessage('Giá so sánh không hợp lệ'),
  body('stock_quantity')
    .optional()
    .isInt({ min: 0, max: 4294967295 })
    .withMessage('Số lượng phải là số nguyên không âm')
    .toInt(),
  body('color')
    .optional({ values: 'null' })
    .isString()
    .isLength({ max: 50 })
    .withMessage('Màu sắc tối đa 50 ký tự'),
  body('ram_gb')
    .optional({ values: 'null' })
    .isInt({ min: 0, max: 65535 })
    .withMessage('RAM phải là số nguyên từ 0 đến 65535')
    .toInt(),
  body('storage_gb')
    .optional({ values: 'null' })
    .isInt({ min: 0, max: 4294967295 })
    .withMessage('Dung lượng lưu trữ phải là số nguyên không âm')
    .toInt(),
  body('screen_size_in')
    .optional({ values: 'null' })
    .isDecimal({ decimal_digits: '0,1' })
    .withMessage('Kích thước màn hình tối đa 1 chữ số thập phân')
    .custom(value => Number(value) >= 0 && Number(value) <= 999.9)
    .withMessage('Kích thước màn hình không hợp lệ'),
  body('cpu')
    .optional({ values: 'null' })
    .isString()
    .isLength({ max: 120 })
    .withMessage('CPU tối đa 120 ký tự'),
  body('gpu')
    .optional({ values: 'null' })
    .isString()
    .isLength({ max: 120 })
    .withMessage('GPU tối đa 120 ký tự'),
  body('specifications')
    .optional({ values: 'null' })
    .custom(value =>
      value !== null &&
      typeof value === 'object' &&
      !Array.isArray(value)
    )
    .withMessage('Thông số kỹ thuật phải là một JSON object'),
  body('image_url')
    .optional({ values: 'null' })
    .custom((value) => {
      if (value === null || value === undefined || value === '') return true;
      return /^\/?uploads\/products\/[A-Za-z0-9_-]+\.webp$/i.test(value);
    })
    .withMessage('Ảnh phải là file .webp trong uploads/products')
];

export const updateVariantValidation = addVariantValidation;

export const updateProductInfoValidation = [
  body('name')
    .trim()
    .isLength({ min: 1, max: 255 })
    .withMessage('Tên sản phẩm phải có từ 1-255 ký tự'),
  body('category_id')
    .isInt({ min: 1 })
    .withMessage('category_id phải là số nguyên dương')
    .toInt(),
  body('brand_id')
    .isInt({ min: 1 })
    .withMessage('brand_id phải là số nguyên dương')
    .toInt(),
  body('description')
    .optional({ values: 'null' })
    .isString()
    .withMessage('Mô tả phải là chuỗi'),
  body('slug')
    .optional()
    .trim()
    .isLength({ min: 1, max: 280 })
    .matches(/^[a-zA-Z0-9-]+$/)
    .withMessage('slug chỉ được chứa chữ cái, số và dấu gạch ngang'),
];

export const productIdValidation = [
  param('productId')
    .isInt({ min: 1 })
    .withMessage('productId phải là số nguyên dương')
    .toInt()
];

export const productVariantIdValidation = [
  ...productIdValidation,
  param('variantId')
    .isInt({ min: 1 })
    .withMessage('variantId phải là số nguyên dương')
    .toInt()
];

/**
 * Middleware xử lý kết quả validation
 */
export const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map(error => ({
      field: error.path,
      message: error.msg
    }));
    
    return errorResponse(res, 400, 'Validation failed', formattedErrors);
  }
  
  next();
};

export const handleProductValidationErrors = async (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    await cleanupProductImage(req);
    const formattedErrors = errors.array().map(error => ({
      field: error.path,
      message: error.msg
    }));

    return errorResponse(res, 400, 'Validation failed', formattedErrors);
  }

  next();
};
