import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

// Marketing / learner screens that an ADMIN should never land on.
const ADMIN_BLOCKED_PREFIXES = [
  "/dashboard",
  "/learn",
  "/quiz",
  "/study",
  "/payment",
];

/** Folders under /uploads that must never be statically public. */
const BLOCKED_UPLOAD_FOLDERS = new Set([
  "ebooks",
  "receipts",
  "community-media",
  "newsletter",
  "course-assets",
  "payment-qr",
]);

function isAdminBlocked(pathname: string) {
  if (pathname === "/") {
    return true;
  }
  return ADMIN_BLOCKED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

function isAllowed(pathname: string, role?: string) {
  if (pathname.startsWith("/admin")) {
    return role === "ADMIN";
  }

  if (pathname.startsWith("/instructor")) {
    return role === "ADMIN" || role === "INSTRUCTOR";
  }

  if (
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/study") ||
    pathname.startsWith("/payment") ||
    pathname.startsWith("/live") ||
    pathname.startsWith("/community") ||
    pathname.startsWith("/newsletter/pay") ||
    (pathname.includes("/ebooks/") && pathname.endsWith("/read"))
  ) {
    return Boolean(role);
  }

  return true;
}

function denySensitiveStatic(pathname: string) {
  const lower = pathname.toLowerCase();

  // Paid site PDF — never serve from public/ or legacy asset URL.
  if (
    lower === "/rajuimageandqr/e-book.pdf" ||
    lower === "/api/assets/e-book.pdf" ||
    lower.endsWith("/e-book.pdf")
  ) {
    return true;
  }

  // Any PDF under brand assets folder.
  if (lower.startsWith("/rajuimageandqr/") && lower.endsWith(".pdf")) {
    return true;
  }

  // Sensitive upload folders (legacy public/uploads).
  const uploadMatch = /^\/uploads\/([^/]+)\//i.exec(pathname);
  if (uploadMatch && BLOCKED_UPLOAD_FOLDERS.has(uploadMatch[1])) {
    return true;
  }

  return false;
}

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  if (denySensitiveStatic(pathname)) {
    return NextResponse.json(
      { error: "Forbidden. This file is private." },
      { status: 403 },
    );
  }

  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  });

  const role = token?.role as string | undefined;

  // Admins only see admin views. Live hosting/viewing stays available.
  if (role === "ADMIN" && !pathname.startsWith("/live") && isAdminBlocked(pathname)) {
    return NextResponse.redirect(new URL("/admin", request.url));
  }

  if (isAllowed(pathname, role)) {
    return NextResponse.next();
  }

  const signInUrl = new URL("/login", request.url);
  signInUrl.searchParams.set("callbackUrl", pathname);
  return NextResponse.redirect(signInUrl);
}

export const config = {
  matcher: [
    "/",
    "/admin/:path*",
    "/instructor/:path*",
    "/dashboard/:path*",
    "/learn/:path*",
    "/blog/:path*",
    "/ebooks/:path*",
    "/quiz/:path*",
    "/study/:path*",
    "/payment/:path*",
    "/live/:path*",
    "/community",
    "/community/:path*",
    "/newsletter",
    "/newsletter/:path*",
    "/api/assets/:path*",
    "/rajuimageandqr/:path*",
    "/uploads/:path*",
  ],
};
