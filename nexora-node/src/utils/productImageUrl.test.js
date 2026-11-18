import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isProductImageUrl,
  normalizeProductImageUrl
} from './productImageUrl.js';

test('accepts and normalizes legacy local product image paths', () => {
  assert.equal(isProductImageUrl('uploads/products/image_1.webp'), true);
  assert.equal(
    normalizeProductImageUrl('uploads/products/image_1.webp'),
    '/uploads/products/image_1.webp'
  );
});

test('accepts HTTPS images from the public Vercel Blob product folder', () => {
  const url = 'https://store-id.public.blob.vercel-storage.com/products/image-1.webp';
  assert.equal(isProductImageUrl(url), true);
  assert.equal(normalizeProductImageUrl(url), url);
});

test('rejects non-Blob hosts, insecure URLs, and paths outside products', () => {
  assert.equal(
    isProductImageUrl('https://example.com/products/image-1.webp'),
    false
  );
  assert.equal(
    isProductImageUrl('http://store-id.public.blob.vercel-storage.com/products/image-1.webp'),
    false
  );
  assert.equal(
    isProductImageUrl('https://store-id.public.blob.vercel-storage.com/other/image-1.webp'),
    false
  );
});
