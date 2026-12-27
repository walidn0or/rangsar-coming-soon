import { NextResponse, type NextRequest } from "next/server";

const launchTime = Date.parse("2027-01-01T00:00:00+04:30");

export function proxy(request: NextRequest) {
  const launchMode = process.env.COMING_SOON !== "false";
  const waiting = launchMode && Date.now() < launchTime;
  if (!waiting || request.nextUrl.pathname === "/") {
    return NextResponse.next();
  }

  return NextResponse.redirect(new URL("/", request.url));
}

export const config = {
  matcher: ["/((?!_next|api|images|favicon.ico|.*\\..*).*)"],
};
