import type {
    AuthResponse,
    MeResponse,
    AddCartItemResponse,
    CartItemsResponse,
    RemoveCartItemResponse,
    CheckoutOptionsResponse,
    CreateOrderInput,
    OrderResponse,
    OrderRecoveryResponse,
    AdminOrdersResponse,
    AdminOrderDetailResponse,
    CustomerOrdersResponse,
    OrderStatus,
    CreateProductInput,
    CreateProductResponse,
    CreateVariantInput,
    CreateVariantResponse,
    ProductCollectionResponse,
    ProductDetailResponse,
    ProductImageUploadResponse,
    ProductListResponse,
    ProductOptionsResponse,
    ProductReviewMutationResponse,
    ProductReviewsResponse,
    DeleteProductReviewResponse,
    UpdateProductInfoInput,
    UpdateVariantInput,
} from "@/services/type";

const isProduction = process.env.NODE_ENV === "production";
const configuredServerApiBaseUrl =
    process.env.API_BASE_URL || process.env.NEXT_PUBLIC_API_BASE_URL;
const SERVER_API_BASE_URL =
    (configuredServerApiBaseUrl
        ? (/^https?:\/\//i.test(configuredServerApiBaseUrl)
            ? configuredServerApiBaseUrl
            : `https://${configuredServerApiBaseUrl}`)
        : "") ||
    (isProduction
        ? ""
        : process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000");
const API_BASE_URL =
    typeof window !== "undefined" && configuredServerApiBaseUrl
        ? ""
        : SERVER_API_BASE_URL;
const URL_BASE = `${API_BASE_URL}/api`;
let refreshPromise: Promise<Response> | undefined;

export interface ApiValidationError {
    field?: string;
    message: string;
}

export class ApiRequestError extends Error {
    constructor(
        message: string,
        public readonly status: number,
        public readonly errors: ApiValidationError[] = [],
    ) {
        super(message);
        this.name = "ApiRequestError";
    }
}

const configuredImageBaseUrl =
    process.env.NEXT_PUBLIC_IMAGE_URL ||
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    process.env.API_BASE_URL;

export const IMAGE_BASE_URL = configuredImageBaseUrl
    ? (/^https?:\/\//i.test(configuredImageBaseUrl)
        ? configuredImageBaseUrl
        : `https://${configuredImageBaseUrl}`).replace(/\/+$/, "")
    : (isProduction ? "" : "http://localhost:5000");

export function resolveImageUrl(imageUrl: string) {
    if (/^https?:\/\//i.test(imageUrl) || !IMAGE_BASE_URL) {
        return imageUrl;
    }

    return new URL(imageUrl, `${IMAGE_BASE_URL}/`).toString();
}

function refreshSession() {
    if (!refreshPromise) {
        refreshPromise = fetch(`${URL_BASE}/auth/refresh`, {
            method: "POST",
            credentials: "include",
        }).finally(() => {
            refreshPromise = undefined;
        });
    }
    return refreshPromise;
}

async function request<T = unknown>(
    url: string,
    init: RequestInit = {},
    options: { refreshOnUnauthorized?: boolean } = {},
): Promise<T> {
    if (
        typeof window === "undefined" &&
        isProduction &&
        !process.env.API_BASE_URL
    ) {
        throw new Error("API_BASE_URL must be configured for production server requests.");
    }

    const requestOptions: RequestInit = {
        ...init,
        credentials: "include",
    };
    let response = await fetch(url, requestOptions);

    if (response.status === 401 && options.refreshOnUnauthorized !== false) {
        const refreshResponse = await refreshSession();
        if (!refreshResponse.ok) {
            throw new Error("Your session has expired. Please log in again.");
        }

        response = await fetch(url, requestOptions);
    }

    if (!response.ok) {
        const body = await response.json().catch(() => null) as
            | { message?: string; errors?: ApiValidationError[] }
            | null;
        throw new ApiRequestError(
            body?.message || `Request failed (HTTP ${response.status})`,
            response.status,
            body?.errors ?? [],
        );
    }

    return response.json() as Promise<T>;
}

// Auth api
export const authService = {
    login: async (formData: { email: string; password: string }) => {
        return request<AuthResponse>(`${URL_BASE}/auth/login`, {
            method: "POST",
            headers: {
                "Content-type": "application/json"
            },
            body: JSON.stringify(formData),
        }, { refreshOnUnauthorized: false })
    },

    logout: async () => {
        return request(`${URL_BASE}/auth/logout`, {
            method: "POST",
            headers: {
                "Content-type": "application/json",
            },
        })
    },

    register: async (formData: { full_name: string; email: string; phone: string; password: string; confirmPassword: string }) => {
        return request<AuthResponse>(`${URL_BASE}/auth/register`, {
            method: "POST",
            headers: {
                "Content-type": "application/json",
            },
            body: JSON.stringify({
                ...formData,
                phone: formData.phone.trim() || undefined,
            }),
        })
    },

    getMe: () => {
        return request<MeResponse>(`${URL_BASE}/auth/me`, {
            method: "GET",
        })
    },
}

// Cart api
export const cartService = {
    getItems: async (signal?: AbortSignal) => {
        const requestSignal = signal
            ? AbortSignal.any([signal, AbortSignal.timeout(15_000)])
            : AbortSignal.timeout(15_000);
        try {
            return await request<CartItemsResponse>(`${URL_BASE}/carts/items`, {
                method: "GET",
                credentials: "include",
                signal: requestSignal,
                cache: "no-store",
            });
        } catch (error) {
            if (error instanceof DOMException && error.name === "TimeoutError") {
                throw new Error("Yêu cầu tải giỏ hàng quá thời gian chờ.");
            }
            throw error;
        }
    },

    addItem: async ({ variantId, quantity }: { variantId: number; quantity: number }) => {
        return request<AddCartItemResponse>(`${URL_BASE}/carts/items`, {
            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ variant_id: variantId, quantity }),
        })
    },

    removeItem: async (variantId: number) => {
        return request<RemoveCartItemResponse>(`${URL_BASE}/carts/items/${variantId}`, {
            method: "DELETE",
        });
    },
}

export const orderService = {
    getCustomerOrders: ({
        status,
        page = 1,
        limit = 10,
        signal,
    }: {
        status?: OrderStatus | OrderStatus[];
        page?: number;
        limit?: number;
        signal?: AbortSignal;
    } = {}) => {
        const params = new URLSearchParams({
            page: String(page),
            limit: String(limit),
        });
        if (status) params.set("status", Array.isArray(status) ? status.join(",") : status);

        return request<CustomerOrdersResponse>(`${URL_BASE}/orders?${params}`, {
            method: "GET",
            signal,
            cache: "no-store",
        });
    },

    getAdminOrders: ({
        status,
        page = 1,
        limit = 20,
        signal,
    }: {
        status?: OrderStatus;
        page?: number;
        limit?: number;
        signal?: AbortSignal;
    }) => {
        const params = new URLSearchParams({
            page: String(page),
            limit: String(limit),
        });
        if (status) params.set("status", status);

        return request<AdminOrdersResponse>(`${URL_BASE}/orders/admin?${params}`, {
            method: "GET",
            signal,
            cache: "no-store",
        });
    },

    getAdminOrder: (orderId: number, signal?: AbortSignal) =>
        request<AdminOrderDetailResponse>(`${URL_BASE}/orders/admin/${orderId}`, {
            method: "GET",
            signal,
            cache: "no-store",
        }),

    updateStatus: (orderId: number, status: OrderStatus, note?: string) =>
        request<AdminOrderDetailResponse>(`${URL_BASE}/orders/${orderId}/status`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status, note }),
        }),

    getCheckoutOptions: (signal?: AbortSignal) =>
        request<CheckoutOptionsResponse>(`${URL_BASE}/orders/checkout-options`, {
            method: "GET",
            signal,
            cache: "no-store",
        }),

    create: (input: CreateOrderInput, idempotencyKey: string) =>
        request<OrderResponse>(`${URL_BASE}/orders`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Idempotency-Key": idempotencyKey,
            },
            body: JSON.stringify(input),
        }),

    getById: (orderId: number, signal?: AbortSignal) =>
        request<OrderResponse>(`${URL_BASE}/orders/${orderId}`, {
            method: "GET",
            signal,
            cache: "no-store",
        }),

    getByIdempotencyKey: (key: string) =>
        request<OrderRecoveryResponse>(`${URL_BASE}/orders/idempotency/${encodeURIComponent(key)}`, {
            method: "GET",
            cache: "no-store",
        }),
}

// Product api
export const productService = {
    getListProduct: async (page: number, limit: number, signal?: AbortSignal) => {
        const params = new URLSearchParams({
            page: String(page),
            limit: String(limit),
        });
        return request<ProductListResponse>(`${URL_BASE}/products?${params}`, {
            method: "GET",
            signal,
            cache: "no-store",
        })
    },

    getPhoneProducts: async (page: number, signal?: AbortSignal) => {
        const params = new URLSearchParams({ page: String(page) });
        return request<ProductListResponse>(`${URL_BASE}/products/phone?${params}`, {
            method: "GET",
            signal,
            cache: "no-store",
        });
    },

    getLaptopProducts: async (page: number, signal?: AbortSignal) => {
        const params = new URLSearchParams({ page: String(page) });
        return request<ProductListResponse>(`${URL_BASE}/products/laptop?${params}`, {
            method: "GET",
            signal,
            cache: "no-store",
        });
    },

    getTabletProducts: async (page: number, signal?: AbortSignal) => {
        const params = new URLSearchParams({ page: String(page) });
        return request<ProductListResponse>(`${URL_BASE}/products/tablet?${params}`, {
            method: "GET",
            signal,
            cache: "no-store",
        });
    },

    getNewProducts: async () => {
        return request<ProductCollectionResponse>(`${URL_BASE}/products/new`, {
            method: "GET",
            next: { revalidate: 60 }
        } as RequestInit & { next?: { revalidate?: number } })
    },

    getBestSellers: async () => {
        return request<ProductCollectionResponse>(`${URL_BASE}/products/best-sellers`, {
            method: "GET",
            next: { revalidate: 60 }
        } as RequestInit & { next?: { revalidate?: number } })
    },

    getRelatedProducts: async (productId: number, limit = 8) => {
        const params = new URLSearchParams({ limit: String(limit) });
        return request<ProductCollectionResponse>(
            `${URL_BASE}/products/${productId}/related?${params}`,
            {
                method: "GET",
                next: { revalidate: 60 },
            } as RequestInit & { next?: { revalidate?: number } },
        );
    },

    getProductReviews: async (
        productId: number,
        page = 1,
        limit = 10,
        signal?: AbortSignal,
    ) => {
        const params = new URLSearchParams({
            page: String(page),
            limit: String(limit),
        });
        return request<ProductReviewsResponse>(
            `${URL_BASE}/products/${productId}/reviews?${params}`,
            {
                method: "GET",
                signal,
                cache: "no-store",
            },
        );
    },

    createProductReview: (productId: number, input: { rating: number; comment: string }) =>
        request<ProductReviewMutationResponse>(`${URL_BASE}/products/${productId}/reviews`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(input),
        }),

    updateProductReview: (
        productId: number,
        reviewId: number,
        input: { rating: number; comment: string },
    ) =>
        request<ProductReviewMutationResponse>(
            `${URL_BASE}/products/${productId}/reviews/${reviewId}`,
            {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(input),
            },
        ),

    deleteProductReview: (productId: number, reviewId: number) =>
        request<DeleteProductReviewResponse>(
            `${URL_BASE}/products/${productId}/reviews/${reviewId}`,
            { method: "DELETE" },
        ),

    getProductOptions: async () => {
        return request<ProductOptionsResponse>(`${URL_BASE}/products/options`, {
            method: "GET",
            cache: "no-store",
        })
    },

    createProduct: async (input: CreateProductInput) => {
        const formData = new FormData();
        formData.set("name", input.name);
        formData.set("category_id", String(input.category_id));
        formData.set("brand_id", String(input.brand_id));
        formData.set("description", input.description);
        formData.set("variant", JSON.stringify(input.variant));
        formData.set("image", input.image);

        return request<CreateProductResponse>(`${URL_BASE}/products`, {
            method: "POST",
            body: formData,
        })
    },

    createVariant: async (productId: number, input: CreateVariantInput) => {
        const formData = new FormData();
        formData.set("sku", input.sku);
        formData.set("price", String(input.price));
        if (input.compare_at_price !== null) {
            formData.set("compare_at_price", String(input.compare_at_price));
        }
        formData.set("stock_quantity", String(input.stock_quantity));
        if (input.color) formData.set("color", input.color);
        if (input.ram_gb !== null) formData.set("ram_gb", String(input.ram_gb));
        if (input.storage_gb !== null) formData.set("storage_gb", String(input.storage_gb));
        if (input.screen_size_in !== null) formData.set("screen_size_in", String(input.screen_size_in));
        if (input.cpu) formData.set("cpu", input.cpu);
        if (input.gpu) formData.set("gpu", input.gpu);
        formData.set("specifications", JSON.stringify(input.specifications));
        if (input.image) formData.set("image", input.image);

        return request<CreateVariantResponse>(`${URL_BASE}/products/${productId}/variants`, {
            method: "POST",
            body: formData,
        })
    },

    updateProductInfo: async (productId: number, input: UpdateProductInfoInput) => {
        if (input.image) {
            const formData = new FormData();
            formData.set("name", input.name);
            formData.set("category_id", String(input.category_id));
            formData.set("brand_id", String(input.brand_id));
            formData.set("description", input.description);
            if (input.slug) formData.set("slug", input.slug);
            formData.set("image", input.image);

            return request(`${URL_BASE}/products/${productId}`, {
                method: "PUT",
                body: formData,
            });
        }

        return request(`${URL_BASE}/products/${productId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(input),
        })
    },

    updateVariant: async (productId: number, variantId: number, input: UpdateVariantInput) => {
        const formData = new FormData();
        formData.set("sku", input.sku);
        formData.set("price", String(input.price));
        if (input.compare_at_price !== null) {
            formData.set("compare_at_price", String(input.compare_at_price));
        }
        formData.set("stock_quantity", String(input.stock_quantity));
        if (input.color) formData.set("color", input.color);
        if (input.ram_gb !== null) formData.set("ram_gb", String(input.ram_gb));
        if (input.storage_gb !== null) formData.set("storage_gb", String(input.storage_gb));
        if (input.screen_size_in !== null) formData.set("screen_size_in", String(input.screen_size_in));
        if (input.cpu) formData.set("cpu", input.cpu);
        if (input.gpu) formData.set("gpu", input.gpu);
        formData.set("specifications", JSON.stringify(input.specifications));
        if (input.image) formData.set("image", input.image);

        return request(`${URL_BASE}/products/${productId}/variants/${variantId}`, {
            method: "PUT",
            body: formData,
        })
    },

    deleteProduct: async (productId: number) => {
        return request(`${URL_BASE}/products/${productId}`, {
            method: "DELETE",
        })
    },

    deleteVariant: async (productId: number, variantId: number) => {
        return request(`${URL_BASE}/products/${productId}/variants/${variantId}`, {
            method: "DELETE",
        })
    },

    getDetail: async (id: number) => {
        return request<ProductDetailResponse>(`${URL_BASE}/products/${id}`, {
            method: "GET",
        })
    },

    uploadProductImage: async (productId: number, image: File) => {
        const formData = new FormData();
        formData.set("image", image);
        return request<ProductImageUploadResponse>(
            `${URL_BASE}/products/${productId}/images`,
            {
                method: "POST",
                body: formData,
            },
        );
    }
}