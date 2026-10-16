const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";
const URL_BASE = `${API_BASE_URL}/api`;
let refreshPromise: Promise<Response> | undefined;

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

async function request(url: string, init: RequestInit = {}) {
    const requestOptions: RequestInit = {
        ...init,
        credentials: "include",
    };
    let response = await fetch(url, requestOptions);

    if (response.status === 401) {
        const refreshResponse = await refreshSession();
        if (!refreshResponse.ok) {
            throw new Error("Your session has expired. Please log in again.");
        }

        response = await fetch(url, requestOptions);
    }

    if (!response.ok) {
        throw new Error(`Request failed (HTTP ${response.status})`);
    }

    return response.json();
}

// Auth api
export const authService = {
    login: async (formData: { email: string; password: string }) => {
        return request(`${URL_BASE}/auth/login`, {
            method: "POST",
            headers: {
                "Content-type": "application/json"
            },
            body: JSON.stringify(formData),
        })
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
        return request(`${URL_BASE}/auth/register`, {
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
    getListProduct: async () => {
        "use cache"
        return request(`${URL_BASE}/products`, {
            method: "GET",
            next: { revalidate: 60 }
        } as RequestInit & { next?: { revalidate?: number } })
    },

    getNewProducts: async () => {
        "use cache"
        return request(`${URL_BASE}/products/new`, {
            method: "GET",
            next: { revalidate: 60 }
        } as RequestInit & { next?: { revalidate?: number } })
    }
}