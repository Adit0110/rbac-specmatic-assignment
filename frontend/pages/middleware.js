import { NextResponse } from "next/server";

export function middleware(req) {
  const { pathname } = req.nextUrl;

  // ✅ Public routes (anyone can access)
  const publicRoutes = ["/", "/verify", "/register", "/unauthorized"];

  if (publicRoutes.includes(pathname)) {
    return NextResponse.next();
  }

  // ✅ Get token from request headers or cookies
  // Note: localStorage is not accessible in middleware
  // So we'll handle auth check in the pages themselves
  
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/user/:path*",
    "/dashboard/:path*",
  ],
};