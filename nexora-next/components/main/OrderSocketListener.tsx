"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { io } from "socket.io-client";
import { useAuth } from "@/contexts/AuthContext";

export function OrderSocketListener() {
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!isAuthenticated) return;

    const socket = io(
      process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000",
      { withCredentials: true, transports: ["websocket", "polling"] },
    );
    const refreshOrders = () => {
      void queryClient.invalidateQueries({ queryKey: ["orders"] });
      void queryClient.invalidateQueries({ queryKey: ["order"] });
    };

    socket.on("order.created", refreshOrders);
    socket.on("order.status_changed", refreshOrders);
    socket.on("order.payment_updated", refreshOrders);
    socket.on("connect_error", (error) => {
      console.error("Order notification connection failed:", error.message);
    });

    return () => {
      socket.off("order.created", refreshOrders);
      socket.off("order.status_changed", refreshOrders);
      socket.off("order.payment_updated", refreshOrders);
      socket.disconnect();
    };
  }, [isAuthenticated, queryClient]);

  return null;
}
