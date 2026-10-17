import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { productService } from "@/services/api";
import type {
    CreateProductInput,
    CreateProductResponse,
    ProductListResponse,
    ProductOptionsResponse,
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

export function useCreateProduct () {
    const queryClient = useQueryClient();

    return useMutation<CreateProductResponse, Error, CreateProductInput>({
        mutationFn: productService.createProduct,
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ["products"] });
        }
    })
}