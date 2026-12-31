import { NextRequest, NextResponse } from "next/server";

export function proxy(request: NextRequest) {
  const password = process.env.BASIC_AUTH_PASSWORD;
  if (!password) return NextResponse.next();

  const authorization = request.headers.get("authorization") || "";
  const valid = authorization.startsWith("Basic ") && atob(authorization.slice(6)) === `${process.env.BASIC_AUTH_USER || "2027"}:${password}`;

  if (valid) return NextResponse.next();

  return new NextResponse("Authentication required", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="2027 Personal Command Centre"' },
  });
}

export const config = { matcher: "/((?!_next/static|_next/image|favicon.ico).*)" };
