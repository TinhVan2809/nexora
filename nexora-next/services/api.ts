import type {
    AuthResponse,
    CreateProductInput,
    CreateProductResponse,
    ProductCollectionResponse,
    ProductListResponse,
    ProductOptionsResponse,
} from "@/services/type";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";
const URL_BASE = `${API_BASE_URL}/api`;
let refreshPromise: Promise<Response> | undefined;

export const IMAGE_BASE_URL = process.env.NEXT_PUBLIC_IMAGE_URL || "http://localhost:5000/uploads/products/";

function refreshSession() {
    if (!refreshPromise) {
        refreshPromise = fetch(`${API_BASE_URL}/api/auth/refresh`, {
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
            | { message?: string }
            | null;
        throw new Error(body?.message || `Request failed (HTTP ${response.status})`);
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
            credentials: "include",
        })
    },

    register: async (formData: { full_name: string; email: string; phone: string; password: string; confirmPassword: string }) => {
        return request<AuthResponse>(`${URL_BASE}/auth/register`, {
            method: "POST",
            headers: {
                "Content-type": "application/json",
            },
            body: JSON.stringify(formData),
        })
    }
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

    getNewProducts: async () => {
        return request<ProductCollectionResponse>(`${URL_BASE}/products/new`, {
            method: "GET",
            next: { revalidate: 60 }
        } as RequestInit & { next?: { revalidate?: number } })
    },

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
    }
}