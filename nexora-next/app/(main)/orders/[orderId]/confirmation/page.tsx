import OrderConfirmationPage from "@/components/main/OrderConfirmationPage";

export const instant = false;

export default async function Page({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;
  const parsedOrderId = Number(orderId);
  if (!Number.isSafeInteger(parsedOrderId) || parsedOrderId < 1) {
    return <main className="mx-auto max-w-3xl px-4 py-16">Đơn hàng không hợp lệ.</main>;
  }
  return <OrderConfirmationPage orderId={parsedOrderId} />;
}
