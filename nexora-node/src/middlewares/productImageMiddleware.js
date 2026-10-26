import { randomUUID } from 'node:crypto';
import { mkdir, unlink } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import multer from 'multer';
import sharp from 'sharp';
import { errorResponse } from '../utils/responseUtils.js';

const productImagesDirectory = fileURLToPath(
  new URL('../../uploads/products/', import.meta.url)
);
const multipartParser = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 1,
    fields: 20
  },
  fileFilter(_req, file, callback) {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
      const error = new Error('Ảnh sản phẩm phải có định dạng JPEG, PNG hoặc WebP');
      error.statusCode = 400;
      return callback(error);
    }
    callback(null, true);
  }
}).single('image');

export async function cleanupProductImage(req) {
  if (!req.productImagePath) {
    return;
  }

  const imagePath = req.productImagePath;
  try {
    await unlink(imagePath);
  } catch (error) {
    if (error.code !== 'ENOENT') {
      throw error;
    }
  }
  req.productImagePath = null;
  req.body.image_url = undefined;
}

function parseVariant(req) {
  if (typeof req.body.variant !== 'string') {
    return;
  }

  try {
    req.body.variant = JSON.parse(req.body.variant);
  } catch {
    const error = new Error('Thông tin biến thể sản phẩm không hợp lệ');
    error.statusCode = 400;
    throw error;
  }
}

function parseSpecifications(req) {
  if (typeof req.body.specifications !== 'string') {
    return;
  }

  try {
    req.body.specifications = JSON.parse(req.body.specifications);
  } catch {
    const error = new Error('Thông số kỹ thuật biến thể phải là JSON hợp lệ');
    error.statusCode = 400;
    throw error;
  }
}

function receiveProductImageWithOptions(required) {
  return function receiveProductImageMiddleware(req, res, next) {
    multipartParser(req, res, async error => {
      if (error) {
        if (error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE') {
          return errorResponse(res, 413, 'Ảnh sản phẩm không được vượt quá 10 MB');
        }
        if (error instanceof multer.MulterError) {
          return errorResponse(res, 400, 'Yêu cầu tải ảnh không hợp lệ');
        }
        return next(error);
      }

      if (!req.file && required) {
        return errorResponse(res, 400, 'Vui lòng chọn ảnh sản phẩm');
      }

      try {
        parseVariant(req);
        parseSpecifications(req);
        if (!req.file) {
          return next();
        }
        try {
          await sharp(req.file.buffer, { limitInputPixels: 40_000_000 }).metadata();
        } catch {
          return errorResponse(res, 400, 'Không thể đọc ảnh. Vui lòng chọn file ảnh hợp lệ.');
        }

        await mkdir(productImagesDirectory, { recursive: true });

        const filename = `${randomUUID()}.webp`;
        const imagePath = join(productImagesDirectory, filename);
        req.productImagePath = imagePath;
        req.body.image_url = `/uploads/products/${filename}`;
        await sharp(req.file.buffer, { limitInputPixels: 40_000_000 })
          .rotate()
          .webp({ quality: 82 })
          .toFile(imagePath);

        return next();
      } catch (conversionError) {
        try {
          await cleanupProductImage(req);
        } catch (cleanupError) {
          conversionError.cleanupError = cleanupError;
        }
        if (conversionError.statusCode) {
          return errorResponse(res, conversionError.statusCode, conversionError.message);
        }
        return next(conversionError);
      }
    });
  };
}

export const receiveProductImage = receiveProductImageWithOptions(true);
export const receiveOptionalProductImage = receiveProductImageWithOptions(false);
