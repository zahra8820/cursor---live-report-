"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const supabase = createClient();
      // #region agent log
      fetch("http://127.0.0.1:7594/ingest/cf5a0c5e-f4f0-4ea8-a155-24e3c31dc5f3", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Debug-Session-Id": "1da681",
        },
        body: JSON.stringify({
          sessionId: "1da681",
          location: "app/login/page.tsx:beforeSignIn",
          message: "before signInWithPassword",
          data: {
            urlHost: (() => {
              const u = process.env.NEXT_PUBLIC_SUPABASE_URL;
              if (!u) return "missing";
              try {
                return new URL(u).hostname;
              } catch {
                return "invalid";
              }
            })(),
            hasClientKey: !!(
              process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
              process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY
            ),
          },
          timestamp: Date.now(),
          hypothesisId: "C",
          runId: "pre-fix",
        }),
      }).catch(() => {});
      // #endregion
      const { error } = await supabase.auth.signInWithPassword({ email, password });

      if (error) {
        // #region agent log
        fetch("http://127.0.0.1:7594/ingest/cf5a0c5e-f4f0-4ea8-a155-24e3c31dc5f3", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Debug-Session-Id": "1da681",
          },
          body: JSON.stringify({
            sessionId: "1da681",
            location: "app/login/page.tsx:authError",
            message: "signInWithPassword returned error",
            data: {
              msg: error.message,
              code: "code" in error ? String((error as { code?: string }).code ?? "") : "",
              status: "status" in error ? Number((error as { status?: number }).status) : null,
            },
            timestamp: Date.now(),
            hypothesisId: "F",
            runId: "pre-fix",
          }),
        }).catch(() => {});
        // #endregion
        setError(error.message);
        return;
      }
      // #region agent log
      fetch("http://127.0.0.1:7594/ingest/cf5a0c5e-f4f0-4ea8-a155-24e3c31dc5f3", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Debug-Session-Id": "1da681",
        },
        body: JSON.stringify({
          sessionId: "1da681",
          location: "app/login/page.tsx:signInOk",
          message: "signIn success before navigate",
          data: {},
          timestamp: Date.now(),
          hypothesisId: "G",
          runId: "pre-fix",
        }),
      }).catch(() => {});
      // #endregion
      router.push("/");
      router.refresh();
    } catch (err) {
      // #region agent log
      fetch("http://127.0.0.1:7594/ingest/cf5a0c5e-f4f0-4ea8-a155-24e3c31dc5f3", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Debug-Session-Id": "1da681",
        },
        body: JSON.stringify({
          sessionId: "1da681",
          location: "app/login/page.tsx:catch",
          message: "login signIn catch",
          data: { err: err instanceof Error ? err.message : String(err) },
          timestamp: Date.now(),
          hypothesisId: "A",
          runId: "pre-fix",
        }),
      }).catch(() => {});
      // #endregion
      setError("Terjadi kesalahan. Coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-slate-200 to-slate-100 px-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
          <div className="border-l-4 border-l-blue-600 pl-4 mb-6">
            <h1 className="text-2xl font-bold text-slate-900">Masuk</h1>
            <p className="text-slate-600 text-sm mt-1">
              Masuk ke akun untuk mengakses dashboard report.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-slate-700 mb-1.5">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="nama@email.com"
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-slate-700 mb-1.5">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="••••••••"
              />
            </div>

            {error && (
              <p className="text-sm text-red-700 bg-red-50 px-4 py-2.5 rounded-lg border border-red-200">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg bg-slate-900 text-white font-semibold hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? "Memproses..." : "Masuk"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Belum punya akun?{" "}
            <Link href="/signup" className="font-semibold text-blue-600 hover:underline">
              Daftar
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
