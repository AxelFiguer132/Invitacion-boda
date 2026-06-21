import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Protect all administrative paths except the login page
  const isAdminPath = pathname.startsWith("/admin") && pathname !== "/admin/login";
  const isAdminApiPath = pathname.startsWith("/api/admin");

  if (isAdminPath || isAdminApiPath) {
    const session = request.cookies.get("admin_session")?.value;

    const user = process.env.ADMIN_USERNAME || "admin";
    const pass = process.env.ADMIN_PASSWORD || "adminpassword";
    const credentials = `${user}:${pass}`;

    // Compute expected hash using Web Crypto API (safe for Edge and Node runtimes)
    const encoder = new TextEncoder();
    const data = encoder.encode(credentials);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const expectedHash = hashArray
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");

    const isAuthorized = session === expectedHash;

    if (!isAuthorized) {
      if (isAdminApiPath) {
        return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
      }
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
