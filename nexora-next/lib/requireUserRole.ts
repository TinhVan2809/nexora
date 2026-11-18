import { cookies } from "next/headers";
import { redirect } from "next/navigation";

type UserRole = "admin" | "customer";

export async function requireUserRole(role: UserRole) {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("accessToken")?.value;
  if (!accessToken) {
    redirect("/auth/login");
  }

  const configuredApiBaseUrl =
    process.env.API_BASE_URL || process.env.NEXT_PUBLIC_API_BASE_URL;
  const apiBaseUrl = (
    configuredApiBaseUrl
      ? (/^https?:\/\//i.test(configuredApiBaseUrl)
          ? configuredApiBaseUrl
          : `https://${configuredApiBaseUrl}`)
      : process.env.NODE_ENV === "production"
        ? ""
        : "http://localhost:5000"
  ).replace(/\/$/, "");
  if (!apiBaseUrl) {
    throw new Error("API_BASE_URL must be configured for production server requests.");
  }
  const response = await fetch(`${apiBaseUrl}/api/auth/me`, {
    headers: {
      cookie: `accessToken=${encodeURIComponent(accessToken)}`,
    },
    cache: "no-store",
  });

  if (!response.ok) {
    redirect("/auth/login");
  }

  const result = await response.json();
  const user = result.data?.user;
  if (!user || !["admin", "customer"].includes(user.role)) {
    redirect("/auth/login");
  }

  if (user.role !== role) {
    redirect(user.role === "admin" ? "/dashboard" : "/");
  }

  return user;
}
