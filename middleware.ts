import { NextResponse } from "next/server";

export function middleware(request: { nextUrl: { clone?: any; pathname?: any; }; cookies: { get: (arg0: string) => { (): any; new(): any; value: string; }; }; }) {
  const { pathname } = request.nextUrl;
  const isLoggedIn = request.cookies.get("alkh_auth")?.value === "1";

  const isAuthPage = pathname === "/login" || pathname === "/signup";
  const isDashboard =
    pathname === "/dashboard" || pathname.startsWith("/dashboard/");

  if (isLoggedIn && (pathname === "/" || isAuthPage)) {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    url.search = "";
    return NextResponse.redirect(url);
  }

  if (!isLoggedIn && isDashboard) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};