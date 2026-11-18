import { jwtVerify, type JWTPayload } from "jose";
import { NextResponse, type NextRequest } from "next/server";

const protectedApiSecret =
  process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET;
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

function getSetCookieHeaders(headers: Headers) {
  if (typeof headers.getSetCookie === "function") {
    return headers.getSetCookie();
  }

  const setCookie = headers.get("set-cookie");
  return setCookie ? [setCookie] : [];
}

function getCookieValue(setCookies: string[], name: string) {
  const prefix = `${name}=`;
  const cookie = setCookies.find((value) => value.startsWith(prefix));
  return cookie?.slice(prefix.length).split(";")[0];
}

async function verifyAccessToken(token: string): Promise<JWTPayload | null> {
  if (!protectedApiSecret) {
    return null;
  }

  try {
    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(protectedApiSecret),
      {
        algorithms: ["HS256"],
        issuer: "nexora-api",
        audience: "nexora-web",
      },
    );
    return payload;
  } catch {
    return null;
  }
}

export async function proxy(request: NextRequest) {
  if (!protectedApiSecret) {
    return NextResponse.redirect(new URL("/auth/login", request.url));
  }
  if (!apiBaseUrl) {
    return new NextResponse("API_BASE_URL is not configured.", { status: 503 });
  }

  let token = request.cookies.get("accessToken")?.value;
  let payload = token ? await verifyAccessToken(token) : null;
  if (
    payload &&
    typeof payload.exp === "number" &&
    payload.exp <= Date.now() / 1000 + 30
  ) {
    payload = null;
  }
  let refreshedCookies: string[] = [];

  if (!payload) {
    const refreshToken = request.cookies.get("refreshToken")?.value;
    if (!refreshToken) {
      return NextResponse.redirect(new URL("/auth/login", request.url));
    }

    let refreshResponse: Response;
    try {
      refreshResponse = await fetch(`${apiBaseUrl}/api/auth/refresh`, {
        method: "POST",
        headers: {
          cookie: `refreshToken=${encodeURIComponent(refreshToken)}`,
        },
        cache: "no-store",
      });
    } catch {
      return new NextResponse("Authentication service is unavailable.", {
        status: 503,
      });
    }

    refreshedCookies = getSetCookieHeaders(refreshResponse.headers);
    if (!refreshResponse.ok) {
      if (refreshResponse.status !== 401) {
        return new NextResponse("Unable to refresh the authentication session.", {
          status: 503,
        });
      }

      const response = NextResponse.redirect(new URL("/auth/login", request.url));
      for (const cookie of refreshedCookies) {
        response.headers.append("set-cookie", cookie);
      }
      return response;
    }

    token = getCookieValue(refreshedCookies, "accessToken");
    if (!token) {
      return new NextResponse("Authentication service returned no access token.", {
        status: 502,
      });
    }
    payload = await verifyAccessToken(token);
    if (!payload) {
      return new NextResponse("Authentication service returned an invalid access token.", {
        status: 502,
      });
    }
  }

  if (
    typeof payload.sub !== "string" ||
    !Number.isInteger(payload.tv) ||
    !["admin", "customer"].includes(String(payload.role))
  ) {
    return NextResponse.redirect(new URL("/auth/login", request.url));
  }

  const isAdminRoute = [
    "/dashboard",
    "/products-management",
    "/orders-management",
  ].some(
    (path) =>
      request.nextUrl.pathname === path ||
      request.nextUrl.pathname.startsWith(`${path}/`),
  );
  if (isAdminRoute && payload.role !== "admin") {
    return NextResponse.redirect(new URL("/", request.url));
  }

  const requestHeaders = new Headers(request.headers);
  if (refreshedCookies.length > 0 && token) {
    request.cookies.set("accessToken", token);
    requestHeaders.set("cookie", request.cookies.toString());
  }

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  for (const cookie of refreshedCookies) {
    response.headers.append("set-cookie", cookie);
  }
  return response;
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/products-management/:path*",
    "/orders-management/:path*",
  ],
};
