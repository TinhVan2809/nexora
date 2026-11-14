import AdminOrderDetails from "@/components/admin/AdminOrderDetails";

export default async function AdminOrderDetailsPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;
  const parsedOrderId = Number(orderId);
  if (!Number.isSafeInteger(parsedOrderId) || parsedOrderId < 1) {
    return <p className="rounded-xl bg-rose-50 p-4 text-rose-700">Mã đơn hàng không hợp lệ.</p>;
  }
  return <AdminOrderDetails orderId={parsedOrderId} />;
}
