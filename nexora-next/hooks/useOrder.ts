import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { orderService } from "@/services/api";
import type { CreateOrderInput, OrderResponse } from "@/services/type";

export function useCheckoutOptions(enabled: boolean) {
  return useQuery({
    queryKey: ["checkout", "options"],
    queryFn: ({ signal }) => orderService.getCheckoutOptions(signal),
    enabled,
    staleTime: 60_000,
    retry: false,
  });
}

export function useCreateOrder() {
  const queryClient = useQueryClient();

  return useMutation<
    OrderResponse,
    Error,
    { input: CreateOrderInput; idempotencyKey: string }
  >({
    mutationFn: ({ input, idempotencyKey }) =>
      orderService.create(input, idempotencyKey),
    retry: false,
    onSuccess: async ({ data }) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["cart"] }),
        queryClient.invalidateQueries({ queryKey: ["orders"] }),
        queryClient.invalidateQueries({ queryKey: ["order", data.order.id] }),
      ]);
    },
  });
}

export function useOrder(orderId: number, enabled: boolean) {
  return useQuery({
    queryKey: ["order", orderId],
    queryFn: ({ signal }) => orderService.getById(orderId, signal),
    enabled: enabled && Number.isSafeInteger(orderId) && orderId > 0,
    retry: false,
  });
}

export function useOrderRecovery(idempotencyKey: string | null) {
  return useQuery({
    queryKey: ["order-recovery", idempotencyKey],
    queryFn: () => {
      if (!idempotencyKey) throw new Error("Missing idempotency key");
      return orderService.getByIdempotencyKey(idempotencyKey);
    },
    enabled: Boolean(idempotencyKey),
    retry: false,
  });
}
