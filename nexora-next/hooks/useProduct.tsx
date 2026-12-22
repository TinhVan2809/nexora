import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { cartService, productService } from "@/services/api";
import type {
    AddCartItemResponse,
    CartItemsResponse,
    RemoveCartItemResponse,
    CreateProductInput,
    CreateProductResponse,
    CreateVariantInput,
    CreateVariantResponse,
    ProductDetailResponse,
    ProductListResponse,
    ProductOptionsResponse,
    ProductReviewsResponse,
    UpdateProductInfoInput,
    UpdateVariantInput,
} from "@/services/type";

export function useGetList(page: number, limit = 10) {
    return useQuery<ProductListResponse, Error>({
        queryKey: ["products", page, limit],
        queryFn: ({ signal }) => productService.getListProduct(page, limit, signal),
        placeholderData: keepPreviousData,
        staleTime: 60 * 1000,
    });
}

export function useGetProductOptions() {
    return useQuery<ProductOptionsResponse, Error>({
        queryKey: ["product-options"],
        queryFn: productService.getProductOptions,
        staleTime: 5 * 60 * 1000,
    });
}

export function useAddCartItem() {
    const queryClient = useQueryClient();

    return useMutation<AddCartItemResponse, Error, { variantId: number; quantity: number }>({
        mutationFn: cartService.addItem,
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ["cart"] });
        },
    });
}

export function useRemoveCartItem() {
    const queryClient = useQueryClient();

    return useMutation<RemoveCartItemResponse, Error, number>({
        mutationFn: cartService.removeItem,
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ["cart"] });
        },
    });
}

export function useGetCartItems(userId: number | string | null, enabled: boolean) {
    return useQuery<CartItemsResponse, Error>({
        queryKey: ["cart", userId, "items"],
        queryFn: ({ signal }) => cartService.getItems(signal),
        enabled: enabled && userId !== null,
        staleTime: 30 * 1000,
        retry: false,
        refetchOnWindowFocus: false,
    });
}

export function useCreateProduct () {
    const queryClient = useQueryClient();

    return useMutation<CreateProductResponse, Error, CreateProductInput>({
        mutationFn: productService.createProduct,
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ["products"] });
        }
    })
}

export function useCreateVariant(productId: number) {
    const queryClient = useQueryClient();

    return useMutation<CreateVariantResponse, Error, CreateVariantInput>({
        mutationFn: (input) => productService.createVariant(productId, input),
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ["products"] });
            await queryClient.invalidateQueries({ queryKey: ["product", productId] });
        }
    })
}

export function useUpdateProductInfo(productId: number) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (input: UpdateProductInfoInput) => productService.updateProductInfo(productId, input),
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ["products"] });
            await queryClient.invalidateQueries({ queryKey: ["product", productId] });
        }
    })
}

export function useUploadProductImage(productId: number) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (image: File) => productService.uploadProductImage(productId, image),
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ["product", productId] });
            await queryClient.invalidateQueries({ queryKey: ["products"] });
        },
    });
}

export function useUpdateVariant(productId: number, variantId: number) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (input: UpdateVariantInput) => productService.updateVariant(productId, variantId, input),
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ["products"] });
            await queryClient.invalidateQueries({ queryKey: ["product", productId] });
        }
    })
}

export function useDeleteProduct() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (productId: number) => productService.deleteProduct(productId),
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ["products"] });
        }
    })
}

export function useDeleteVariant(productId: number) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (variantId: number) => productService.deleteVariant(productId, variantId),
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ["products"] });
            await queryClient.invalidateQueries({ queryKey: ["product", productId] });
        }
    })
}

export function useGetDetail(id: number) {
    return useQuery<ProductDetailResponse, Error>({
        queryKey: ["product", id],
        queryFn: () => productService.getDetail(id),
        enabled: Number.isInteger(id) && id > 0,
        staleTime: 5 * 60 * 1000,
    });
}

export function useProductReviews(
    productId: number,
    page: number,
    enabled: boolean,
) {
    return useQuery<ProductReviewsResponse, Error>({
        queryKey: ["product-reviews", productId, page],
        queryFn: ({ signal }) =>
            productService.getProductReviews(productId, page, 10, signal),
        enabled: enabled && Number.isSafeInteger(productId) && productId > 0,
        staleTime: 60 * 1000,
    });
}

function invalidateProductReviews(
    queryClient: ReturnType<typeof useQueryClient>,
    productId: number,
) {
    return Promise.all([
        queryClient.invalidateQueries({ queryKey: ["product-reviews", productId] }),
        queryClient.invalidateQueries({ queryKey: ["product", productId] }),
    ]);
}

export function useCreateProductReview(productId: number) {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (input: { rating: number; comment: string }) =>
            productService.createProductReview(productId, input),
        onSuccess: () => invalidateProductReviews(queryClient, productId),
    });
}

export function useUpdateProductReview(productId: number) {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({
            reviewId,
            input,
        }: {
            reviewId: number;
            input: { rating: number; comment: string };
        }) => productService.updateProductReview(productId, reviewId, input),
        onSuccess: () => invalidateProductReviews(queryClient, productId),
    });
}

export function useDeleteProductReview(productId: number) {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (reviewId: number) =>
            productService.deleteProductReview(productId, reviewId),
        onSuccess: () => invalidateProductReviews(queryClient, productId),
    });
}