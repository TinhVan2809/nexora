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

export interface ProductImage {
  id: string | number;
  variant_id: string | number | null;
  image_url: string;
  alt_text: string | null;
  sort_order: number;
  is_primary: boolean;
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

export interface RemoveCartItemResponse {
  success: boolean;
  message: string;
  data: {
    item: {
      variant_id: number | string;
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

export interface CheckoutAddress {
  id: number;
  recipient_name: string;
  phone: string;
  province: string;
  district: string;
  ward: string;
  address_line: string;
  is_default: boolean;
}

export interface ShippingMethod {
  id: number;
  code: string;
  name: string;
  fee: string;
}

export interface CheckoutOptionsResponse {
  success: boolean;
  message: string;
  data: {
    addresses: CheckoutAddress[];
    shippingMethods: ShippingMethod[];
  };
}

export interface CreateOrderInput {
  cartSnapshot: Array<{
    variantId: number;
    quantity: number;
    unitPrice: string;
  }>;
  addressId?: number;
  newAddress?: {
    recipientName: string;
    phone: string;
    province: string;
    district: string;
    ward: string;
    addressLine: string;
  };
  shippingMethodId: number;
  paymentMethod: "cod" | "bank_transfer";
  couponCode?: string;
  note?: string;
}

export interface OrderRecord {
  id: number;
  order_code: string;
  status: string;
  subtotal: string;
  discount_amount: string;
  shipping_fee: string;
  tax_amount: string;
  total_amount: string;
  shipping_method_name: string;
  recipient_name: string;
  recipient_phone: string;
  shipping_address: {
    province: string;
    district: string;
    ward: string;
    address_line: string;
  };
  payment: {
    method: string;
    status: string;
    amount: string;
  } | null;
  items: Array<{
    product_name: string;
    sku: string;
    unit_price: string;
    quantity: number;
    line_total: string;
  }>;
}

export interface OrderResponse {
  success: boolean;
  message: string;
  data: { order: OrderRecord };
}

export interface OrderRecoveryResponse {
  success: boolean;
  message: string;
  data: { order: OrderRecord | null };
}

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "payment_failed"
  | "refunded"
  | "return_requested"
  | "returned";

export interface AdminOrderSummary {
  id: number;
  order_code: string;
  status: OrderStatus;
  total_amount: string;
  created_at: string;
  recipient_name: string;
  recipient_phone: string;
  customer_name: string;
  customer_email: string;
  payment_method: string | null;
  payment_status: string | null;
}

export interface AdminOrdersResponse {
  success: boolean;
  message: string;
  data: {
    orders: AdminOrderSummary[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
    statusCounts: Partial<Record<OrderStatus, number>>;
  };
}

export interface AdminOrderRecord extends OrderRecord {
  status: OrderStatus;
  created_at: string;
  updated_at: string;
  note: string | null;
  customer_id: number;
  customer_name: string;
  customer_email: string;
  customer_phone: string | null;
  payments: Array<{
    method: string;
    status: string;
    amount: string;
    transaction_ref: string | null;
    paid_at: string | null;
    created_at: string;
  }>;
  history: Array<{
    from_status: string | null;
    to_status: OrderStatus;
    note: string | null;
    created_at: string;
    actor_name: string;
  }>;
}

export interface AdminOrderDetailResponse {
  success: boolean;
  message: string;
  data: { order: AdminOrderRecord };
}

export interface CustomerOrderSummary {
  id: number;
  order_code: string;
  status: OrderStatus;
  total_amount: string;
  created_at: string;
  shipping_method_name: string | null;
  recipient_name: string;
  payment_method: string | null;
  payment_status: string | null;
  items: Array<{
    product_name: string;
    sku: string;
    quantity: number;
    line_total: string;
  }>;
}

export interface CustomerOrdersResponse {
  success: boolean;
  message: string;
  data: {
    orders: CustomerOrderSummary[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
    statusCounts: Partial<Record<OrderStatus, number>>;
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
      images?: ProductImage[];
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
  image?: File | null;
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

export interface ProductImageUploadResponse {
  success: boolean;
  message: string;
  data: { image: ProductImage };
}

export interface ProductReview {
  id: number;
  rating: number;
  comment: string | null;
  created_at: string;
  reviewer_name: string;
}

export interface ProductReviewRecord extends ProductReview {
  status: "pending" | "published" | "hidden";
  updated_at: string;
}

export interface ProductReviewMutationResponse {
  success: boolean;
  message: string;
  data: { review: ProductReviewRecord };
}

export interface ProductReviewsResponse {
  success: boolean;
  message: string;
  data: {
    reviews: ProductReview[];
    my_review: ProductReviewRecord | null;
    summary: {
      total: number;
      average_rating: number;
    };
    pagination: {
      page: number;
      limit: number;
      totalPages: number;
    };
  };
}

export interface DeleteProductReviewResponse {
  success: boolean;
  message: string;
  data: { reviewId: number };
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
