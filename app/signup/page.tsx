"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function SignUpPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError("Password dan konfirmasi password tidak sama.");
      return;
    }

    if (password.length < 6) {
      setError("Password minimal 6 karakter.");
      return;
    }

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
          location: "app/signup/page.tsx:beforeSignUp",
          message: "before signUp",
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
          },
          timestamp: Date.now(),
          hypothesisId: "C",
          runId: "pre-fix",
        }),
      }).catch(() => {});
      // #endregion
      const { error } = await supabase.auth.signUp({ email, password });

      if (error) {
        setError(error.message);
        return;
      }

      setSuccess(true);
      router.refresh();

      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session) {
        router.push("/");
      }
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
          location: "app/signup/page.tsx:catch",
          message: "signup catch",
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

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-slate-200 to-slate-100 px-4">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8 text-center">
            <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4 text-emerald-600 text-xl font-bold">✓</div>
            <h1 className="text-2xl font-bold text-slate-900 mb-2">Cek email</h1>
            <p className="text-slate-600 text-sm mb-6">
              Kami telah mengirim link konfirmasi ke <strong className="text-slate-800">{email}</strong>.
              Klik link tersebut untuk mengaktifkan akun, lalu masuk.
            </p>
            <Link
              href="/login"
              className="inline-block px-5 py-2.5 rounded-lg bg-slate-900 text-white font-semibold hover:bg-slate-800 transition-colors"
            >
              Ke halaman masuk
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-slate-200 to-slate-100 px-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
          <div className="border-l-4 border-l-emerald-600 pl-4 mb-6">
            <h1 className="text-2xl font-bold text-slate-900">Daftar</h1>
            <p className="text-slate-600 text-sm mt-1">
              Buat akun untuk mengakses dashboard report live streaming.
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
                minLength={6}
                className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Min. 6 karakter"
              />
            </div>
            <div>
              <label htmlFor="confirm" className="block text-sm font-semibold text-slate-700 mb-1.5">
                Konfirmasi Password
              </label>
              <input
                id="confirm"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={6}
                className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Ulangi password"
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
              {loading ? "Memproses..." : "Daftar"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Sudah punya akun?{" "}
            <Link href="/login" className="font-semibold text-blue-600 hover:underline">
              Masuk
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
