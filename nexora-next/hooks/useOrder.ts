import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { orderService } from "@/services/api";
import type {
  CreateOrderInput,
  OrderStatus,
  OrderRecoveryResponse,
  OrderResponse,
  CustomerOrdersResponse,
} from "@/services/type";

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
    queryFn: (): Promise<OrderRecoveryResponse> => {
      if (!idempotencyKey) throw new Error("Missing idempotency key");
      return orderService.getByIdempotencyKey(idempotencyKey);
    },
    enabled: Boolean(idempotencyKey),
    retry: false,
  });
}

export function useCustomerOrders(status?: OrderStatus[], page = 1, enabled = true) {
  return useQuery<CustomerOrdersResponse, Error>({
    queryKey: ["orders", "customer", status?.join(",") ?? "all", page],
    queryFn: ({ signal }) =>
      orderService.getCustomerOrders({ status, page, limit: 10, signal }),
    enabled,
    staleTime: 15_000,
    refetchOnWindowFocus: true,
  });
}

export function useAdminOrders(status: OrderStatus | undefined, page: number) {
  return useQuery({
    queryKey: ["orders", "admin", status ?? "all", page],
    queryFn: ({ signal }) =>
      orderService.getAdminOrders({ status, page, limit: 20, signal }),
    staleTime: 15_000,
    refetchOnWindowFocus: true,
  });
}

export function useAdminOrder(orderId: number) {
  return useQuery({
    queryKey: ["orders", "admin", orderId],
    queryFn: ({ signal }) => orderService.getAdminOrder(orderId, signal),
    enabled: Number.isSafeInteger(orderId) && orderId > 0,
    staleTime: 15_000,
  });
}

export function useUpdateAdminOrderStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      orderId,
      status,
      note,
    }: {
      orderId: number;
      status: OrderStatus;
      note?: string;
    }) => orderService.updateStatus(orderId, status, note),
    onSuccess: async (_result, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["orders"] }),
        queryClient.invalidateQueries({
          queryKey: ["orders", "admin", variables.orderId],
        }),
      ]);
    },
  });
}
