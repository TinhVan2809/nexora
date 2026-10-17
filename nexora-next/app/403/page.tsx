import Link from "next/link";

export default function ForbiddenPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4">
      <h1 className="text-3xl font-semibold">403 - Không có quyền truy cập</h1>
      <p>Bạn không có quyền xem trang này.</p>
      <Link className="underline" href="/">
        Quay về cửa hàng
      </Link>
    </main>
  );
}
