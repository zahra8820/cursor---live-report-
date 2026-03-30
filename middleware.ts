import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PUBLIC_PATHS = ["/login", "/signup"];

export async function middleware(request: NextRequest) {
  // #region agent log
  fetch("http://127.0.0.1:7594/ingest/cf5a0c5e-f4f0-4ea8-a155-24e3c31dc5f3", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Debug-Session-Id": "1da681",
    },
    body: JSON.stringify({
      sessionId: "1da681",
      location: "middleware.ts:entry",
      message: "middleware entry",
      data: {
        path: request.nextUrl.pathname,
        hasUrl: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
        urlHost: (() => {
          const u = process.env.NEXT_PUBLIC_SUPABASE_URL;
          if (!u) return "missing";
          try {
            return new URL(u).hostname;
          } catch {
            return "invalid";
          }
        })(),
        hasKey: !!(
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
          process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY
        ),
      },
      timestamp: Date.now(),
      hypothesisId: "E",
      runId: "pre-fix",
    }),
  }).catch(() => {});
  // #endregion

  try {
    let response = NextResponse.next({
      request: { headers: request.headers },
    });

    const supabaseKey =
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY!;
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      supabaseKey,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value }) =>
              response.cookies.set(name, value)
            );
          },
        },
      }
    );

    await supabase.auth.getUser();

    const path = request.nextUrl.pathname;
    const isPublic = PUBLIC_PATHS.some((p) => path.startsWith(p));

    if (!isPublic && path === "/") {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        return NextResponse.redirect(new URL("/login", request.url));
      }
    }

    if (isPublic) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        return NextResponse.redirect(new URL("/", request.url));
      }
    }

    return response;
  } catch (e) {
    // #region agent log
    fetch("http://127.0.0.1:7594/ingest/cf5a0c5e-f4f0-4ea8-a155-24e3c31dc5f3", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Debug-Session-Id": "1da681",
      },
      body: JSON.stringify({
        sessionId: "1da681",
        location: "middleware.ts:catch",
        message: "middleware threw",
        data: {
          err: e instanceof Error ? e.message : String(e),
          name: e instanceof Error ? e.name : "",
        },
        timestamp: Date.now(),
        hypothesisId: "B",
        runId: "pre-fix",
      }),
    }).catch(() => {});
    // #endregion
    throw e;
  }
}

export const config = {
  matcher: ["/", "/login", "/signup"],
};
