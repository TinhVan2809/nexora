"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { io } from "socket.io-client";
import { useAuth } from "@/contexts/AuthContext";

export function OrderSocketListener() {
  const { isAuthenticated, user } = useAuth();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!isAuthenticated) return;

    const socketUrl =
      process.env.NEXT_PUBLIC_SOCKET_URL ||
      (process.env.NODE_ENV === "production"
        ? window.location.origin
        : process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000");
    const socket = io(socketUrl, {
      withCredentials: true,
      path:
        process.env.NEXT_PUBLIC_SOCKET_PATH ||
        (process.env.NODE_ENV === "production"
          ? "/api/socket-io/socket.io"
          : "/socket.io"),
      transports:
        process.env.NODE_ENV === "production"
          ? ["websocket"]
          : ["websocket", "polling"],
    });
    const refreshOrders = () => {
      void queryClient.invalidateQueries({ queryKey: ["orders"] });
      void queryClient.invalidateQueries({ queryKey: ["order"] });
    };
    const handleNewOrder = (order: { orderId?: number; orderCode?: string }) => {
      refreshOrders();
      if (user?.role === "admin") {
        window.dispatchEvent(
          new CustomEvent("nexora:admin-order-created", { detail: order }),
        );
      }
    };
    const handleConnectionError = (error: Error) => {
      console.error("Order notification connection failed:", error.message);
    };

    socket.on("connect", refreshOrders);
    socket.on("order.created", handleNewOrder);
    socket.on("order.status_changed", refreshOrders);
    socket.on("order.payment_updated", refreshOrders);
    socket.on("connect_error", handleConnectionError);

    return () => {
      socket.off("order.created", handleNewOrder);
      socket.off("connect", refreshOrders);
      socket.off("order.status_changed", refreshOrders);
      socket.off("order.payment_updated", refreshOrders);
      socket.off("connect_error", handleConnectionError);
      socket.disconnect();
    };
  }, [isAuthenticated, queryClient, user?.role]);

  return null;
}
