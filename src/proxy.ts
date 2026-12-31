import { isPausedWorkspaceRequest, WORKSPACE_PAUSED } from "@/lib/workspace-maintenance";
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { checkoutEnabled, CHECKOUT_PAUSED } from "@/lib/payments/availability";

export async function proxy(request: NextRequest) {
  if (isPausedWorkspaceRequest(request.nextUrl.pathname, request.method)) return NextResponse.json({error:WORKSPACE_PAUSED},{status:503,headers:{"Cache-Control":"no-store"}});
  // NOWPayments has no user session; this exact callback authenticates itself via HMAC.
  if (request.nextUrl.pathname === "/api/payments/webhook" || request.nextUrl.pathname === "/api/payments/status") return NextResponse.next();
  if (request.nextUrl.pathname === "/api/payments/create-invoice" && !checkoutEnabled()) {
    return NextResponse.json({ error: CHECKOUT_PAUSED }, { status: 503 });
  }
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;

  const publicApiPrefixes = ["/api/auth/callback", "/api/health"];
  const isPublicApi = publicApiPrefixes.some((p) => path.startsWith(p));
  const isProtectedRoute =
    path.startsWith("/dashboard") ||
    path.startsWith("/library") ||
    path.startsWith("/projects") ||
    path.startsWith("/voice-training") ||
    path.startsWith("/settings") ||
    path.startsWith("/generate") ||
    (path.startsWith("/api") && !isPublicApi);

  const isAuthRoute = path.startsWith("/auth");

  if (!user && isProtectedRoute && path.startsWith("/api/")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!user && isProtectedRoute) {
    const url = request.nextUrl.clone();
    url.pathname = "/auth/login";
    url.searchParams.set("redirectTo", request.nextUrl.pathname);
    return NextResponse.redirect(url);
  }

  if (user && isAuthRoute && !path.startsWith("/auth/callback")) {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
