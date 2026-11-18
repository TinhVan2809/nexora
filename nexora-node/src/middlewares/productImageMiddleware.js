import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { del, put } from '@vercel/blob';
import multer from 'multer';
import sharp from 'sharp';
import { errorResponse } from '../utils/responseUtils.js';

const maxProductImageSize = 4 * 1024 * 1024;
const productImagesDirectory = fileURLToPath(
  new URL('../../uploads/products/', import.meta.url)
);
const multipartParser = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: maxProductImageSize,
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
  if (req.productBlobUrl) {
    await del(req.productBlobUrl);
    req.productBlobUrl = null;
    req.body.image_url = undefined;
  }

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

function receiveProductImageWithOptions(required) {
  return function receiveProductImageMiddleware(req, res, next) {
    multipartParser(req, res, async error => {
      if (error) {
        if (error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE') {
          return errorResponse(res, 413, 'Ảnh sản phẩm không được vượt quá 4 MB');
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
        if (!req.file) {
          return next();
        }
        try {
          await sharp(req.file.buffer, { limitInputPixels: 40_000_000 }).metadata();
        } catch {
          return errorResponse(res, 400, 'Không thể đọc ảnh. Vui lòng chọn file ảnh hợp lệ.');
        }

        const filename = `${randomUUID()}.webp`;
        const imageBuffer = await sharp(req.file.buffer, { limitInputPixels: 40_000_000 })
          .rotate()
          .webp({ quality: 82 })
          .toBuffer();

        if (process.env.VERCEL === '1') {
          if (!process.env.BLOB_READ_WRITE_TOKEN) {
            const storageError = new Error(
              'BLOB_READ_WRITE_TOKEN is required to upload product images on Vercel'
            );
            storageError.statusCode = 503;
            throw storageError;
          }

          const blob = await put(`products/${filename}`, imageBuffer, {
            access: 'public',
            addRandomSuffix: false,
            contentType: 'image/webp'
          });
          req.productBlobUrl = blob.url;
          req.body.image_url = blob.url;
        } else {
          await mkdir(productImagesDirectory, { recursive: true });
          const imagePath = join(productImagesDirectory, filename);
          req.productImagePath = imagePath;
          await writeFile(imagePath, imageBuffer);
          req.body.image_url = `/uploads/products/${filename}`;
        }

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
