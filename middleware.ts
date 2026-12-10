import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, verifySession } from "@/lib/session";
export async function middleware(req: NextRequest) {
  if (await verifySession(req.cookies.get(COOKIE)?.value)) return NextResponse.next();
  const url = new URL("/login", req.url);
  url.searchParams.set("next", req.nextUrl.pathname);
  return NextResponse.redirect(url);
  // Pengecekan role admin dilakukan di layout admin DAN di setiap API route (jangan hanya andalkan middleware).
}
export const config = { matcher: ["/admin/:path*", "/orders/:path*", "/cart/:path*"] };
