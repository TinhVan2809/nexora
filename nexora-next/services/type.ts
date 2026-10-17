export interface Product {
  id: string | number;
  name: string;
  compare_at_price: number | string | null;
  image_url: string;
  price: number | string;
  brand_name: string;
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
