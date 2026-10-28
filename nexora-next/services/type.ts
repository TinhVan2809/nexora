export interface Product {
  id: string | number;
  name: string;
  compare_at_price: number | string | null;
  image_url: string;
  price: number | string;
  brand_name: string;
}

export interface ProductVariant {
  id: string | number;
  sku: string;
  color: string | null;
  ram_gb: number | null;
  storage_gb: number | null;
  screen_size_in: number | null;
  cpu: string | null;
  gpu: string | null;
  camera: string | null;
  operating_system: string | null;
  dimensions: string | null;
  warranty: string | null;
  processor: string | null;
  battery: string | null;
  connectivity: string | null;
  in_the_box: string | null;
  specifications?: Record<string, unknown> | null;
  price: number;
  compare_at_price: number | null;
  stock_quantity: number;
  image_url: string | null;
}

export interface ProductColorOption {
  color: string | null;
  image_url: string | null;
  in_stock: boolean;
}

export interface ProductStorageRamOption {
  storage_gb: number | null;
  ram_gb: number | null;
  in_stock: boolean;
  starting_price: number;
}

export interface AddCartItemResponse {
  success: boolean;
  message: string;
  data: {
    item: {
      cart_id: number | string;
      cart_item_id: number | string;
      variant_id: number | string;
      quantity: number;
    };
  };
}

export interface CartItem {
  cart_item_id: number | string;
  variant_id: number | string;
  product_id: number | string;
  product_name: string;
  product_slug: string;
  brand_name: string | null;
  sku: string;
  color: string | null;
  ram_gb: number | null;
  storage_gb: number | null;
  screen_size_in: number | null;
  cpu: string | null;
  gpu: string | null;
  price: number;
  compare_at_price: number | null;
  quantity: number;
  stock_quantity: number;
  is_available: boolean;
  image_url: string | null;
  subtotal: number;
}

export interface CartItemsResponse {
  success: boolean;
  message: string;
  data: {
    items: CartItem[];
    total_quantity: number;
    total_amount: number;
  };
}

export interface ProductDetailResponse {
  success: boolean;
  message: string;
  data: {
    product: {
      id: string | number;
      name: string;
      slug: string;
      description: string | null;
      specifications?: Record<string, unknown> | null;
      category_id: number;
      brand_id: number;
      branch: string;
      price: number | null;
      compare_at_price: number | null;
      stock_quantity: number;
      review_count: number;
      average_rating: number;
      image_url: string | null;
      variants: ProductVariant[];
      variant_options: {
        colors: ProductColorOption[];
        storage_ram: ProductStorageRamOption[];
      };
    };
  };
}

export interface ProductListResponse {
  success: boolean;
  message: string;
  data: {
    products: Product[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  };
}

export interface CreateProductInput {
  name: string;
  category_id: number;
  brand_id: number;
  description: string;
  image: File;
  variant: {
    sku: string;
    price: number;
    compare_at_price: number | null;
    stock_quantity: number;
    color: string | null;
    ram_gb: number | null;
    storage_gb: number | null;
    screen_size_in: number | null;
    cpu: string | null;
    gpu: string | null;
  };
}

export interface CreateVariantInput {
  sku: string;
  price: number;
  compare_at_price: number | null;
  stock_quantity: number;
  color: string | null;
  ram_gb: number | null;
  storage_gb: number | null;
  screen_size_in: number | null;
  cpu: string | null;
  gpu: string | null;
  camera: string | null;
  operating_system: string | null;
  dimensions: string | null;
  warranty: string | null;
  processor: string | null;
  battery: string | null;
  connectivity: string | null;
  in_the_box: string | null;
  specifications?: Record<string, unknown> | null;
  image?: File | null;
}

export interface UpdateProductInfoInput {
  name: string;
  category_id: number;
  brand_id: number;
  description: string;
  slug?: string;
}

export interface UpdateVariantInput {
  sku: string;
  price: number;
  compare_at_price: number | null;
  stock_quantity: number;
  color: string | null;
  ram_gb: number | null;
  storage_gb: number | null;
  screen_size_in: number | null;
  cpu: string | null;
  gpu: string | null;
  camera: string | null;
  operating_system: string | null;
  dimensions: string | null;
  warranty: string | null;
  processor: string | null;
  battery: string | null;
  connectivity: string | null;
  in_the_box: string | null;
  specifications?: Record<string, unknown> | null;
  image?: File | null;
}

export interface ProductOptionsResponse {
  success: boolean;
  message: string;
  data: {
    brands: Array<{ id: number; name: string }>;
    categories: Array<{ id: number; name: string }>;
  };
}

export interface CreateProductResponse {
  success: boolean;
  message: string;
  data: {
    productId: number;
    variantId?: number;
  };
}

export interface CreateVariantResponse {
  success: boolean;
  message: string;
  data: {
    productId: number;
    variantId: number;
  };
}

export interface ProductCollectionResponse {
  success: boolean;
  message: string;
  data: {
    products: Product[];
  };
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    user: {
      id: number | string;
      email: string;
      role: "admin" | "customer";
    };
  };
}

export interface MeResponse {
  success: boolean;
  message: string;
  data: {
    user: {
      id: number | string;
      full_name: string;
      email: string;
      phone: string | null;
      role: "admin" | "customer";
      email_verified_at: string | null;
    };
  };
}
