import { NextResponse, type NextRequest } from "next/server";
import { parseSetCookie, type SetCookie } from "cookie";
import { checkSession } from "@/lib/api/serverApi";

const privateRoutes = ["/profile", "/notes"];
const publicRoutes = ["/sign-in", "/sign-up"];

const matchesRoute = (pathname: string, routes: string[]) =>
  routes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );

const refreshSession = async (): Promise<SetCookie[]> => {
  try {
    const response = await checkSession();
    const setCookie = response.headers["set-cookie"];
    if (!response.data.success || !setCookie) {
      return [];
    }
    const cookieArray = Array.isArray(setCookie) ? setCookie : [setCookie];
    return cookieArray
      .map((cookieStr) => parseSetCookie(cookieStr))
      .filter((cookie) => cookie.value);
  } catch {
    return [];
  }
};

const applyCookies = (response: NextResponse, cookies: SetCookie[]) => {
  cookies.forEach(({ name, value, ...options }) => {
    response.cookies.set(name, value ?? "", options);
  });
  return response;
};

const buildRequestHeaders = (request: NextRequest, cookies: SetCookie[]) => {
  const cookieMap = new Map(
    request.cookies.getAll().map(({ name, value }) => [name, value]),
  );
  cookies.forEach(({ name, value }) => cookieMap.set(name, value ?? ""));

  const headers = new Headers(request.headers);
  headers.set(
    "cookie",
    Array.from(cookieMap, ([name, value]) => `${name}=${value}`).join("; "),
  );
  return headers;
};

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isPrivateRoute = matchesRoute(pathname, privateRoutes);
  const isPublicRoute = matchesRoute(pathname, publicRoutes);

  const accessToken = request.cookies.get("accessToken")?.value;
  const refreshToken = request.cookies.get("refreshToken")?.value;

  if (accessToken) {
    if (isPublicRoute) {
      return NextResponse.redirect(new URL("/", request.url));
    }
    return NextResponse.next();
  }

  if (refreshToken) {
    const refreshedCookies = await refreshSession();

    if (refreshedCookies.length > 0) {
      if (isPublicRoute) {
        return applyCookies(
          NextResponse.redirect(new URL("/", request.url)),
          refreshedCookies,
        );
      }

      return applyCookies(
        NextResponse.next({
          request: { headers: buildRequestHeaders(request, refreshedCookies) },
        }),
        refreshedCookies,
      );
    }
  }

  if (isPrivateRoute) {
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/profile/:path*", "/notes/:path*", "/sign-in", "/sign-up"],
};
