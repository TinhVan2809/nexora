const LOCAL_PRODUCT_IMAGE_PATTERN = /^\/?uploads\/products\/[A-Za-z0-9_-]+\.webp$/i;
const VERCEL_BLOB_HOST_PATTERN = /^[a-z0-9-]+\.public\.blob\.vercel-storage\.com$/i;

export function isProductImageUrl(value) {
  if (typeof value !== 'string') {
    return false;
  }

  if (LOCAL_PRODUCT_IMAGE_PATTERN.test(value)) {
    return true;
  }

  try {
    const url = new URL(value);
    return (
      url.protocol === 'https:' &&
      !url.username &&
      !url.password &&
      !url.port &&
      !url.search &&
      !url.hash &&
      VERCEL_BLOB_HOST_PATTERN.test(url.hostname) &&
      /^\/products\/[A-Za-z0-9_-]+\.webp$/i.test(url.pathname)
    );
  } catch {
    return false;
  }
}

export function normalizeProductImageUrl(value) {
  if (LOCAL_PRODUCT_IMAGE_PATTERN.test(value)) {
    return `/${value.replace(/^\/+/, '')}`;
  }

  return value;
}
