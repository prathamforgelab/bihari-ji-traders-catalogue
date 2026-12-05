"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Mail, AlertCircle } from "lucide-react";

const ERROR_MESSAGES: Record<string, string> = {
  google_not_configured:
    "Google Sign-In is not configured yet (set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in server environment).",
  google_denied: "Google Sign-In was cancelled or denied.",
  invalid_oauth_state: "OAuth verification failed. Please try again.",
  google_token_error: "Unable to verify Google authorization code.",
  google_userinfo_error: "Unable to retrieve verified Google email profile.",
  unauthorized_owner:
    "Access restricted: that Google account is not the authorized store owner.",
  google_callback_failed: "Google Sign-In encountered an unexpected error.",
};

export function LoginForm({
  googleConfigured,
  initialError,
}: {
  googleConfigured: boolean;
  initialError?: string;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(
    initialError ? ERROR_MESSAGES[initialError] || "Sign-in failed." : ""
  );
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Sign-in failed.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-xs font-medium text-red-900"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#B91C1C]" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="owner-email"
            className="block text-xs font-semibold uppercase tracking-wide text-stone-700"
          >
            Owner Email
          </label>
          <div className="relative mt-1.5">
            <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-stone-400" />
            <input
              id="owner-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="owner@biharijitraders.example"
              className="h-10 w-full rounded-lg border border-stone-300 bg-white pl-9 pr-3 text-sm text-stone-900 focus:border-[#B91C1C] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="owner-password"
              className="block text-xs font-semibold uppercase tracking-wide text-stone-700"
            >
              Password
            </label>
            <Link
              href="/admin/reset-password"
              className="text-xs font-medium text-[#B91C1C] hover:underline"
            >
              Reset password
            </Link>
          </div>
          <div className="relative mt-1.5">
            <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-stone-400" />
            <input
              id="owner-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-10 w-full rounded-lg border border-stone-300 bg-white pl-9 pr-3 text-sm text-stone-900 focus:border-[#B91C1C] focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="h-10 w-full rounded-lg bg-[#B91C1C] text-sm font-semibold text-white transition hover:bg-[#991B1B] disabled:opacity-60"
        >
          {loading ? "Signing in..." : "Sign in to Owner Console"}
        </button>
      </form>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-stone-200" />
        </div>
        <div className="relative flex justify-center text-xs">
          <span className="bg-white px-2.5 text-stone-500">or</span>
        </div>
      </div>

      {googleConfigured ? (
        <a
          href="/api/auth/google"
          className="flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-stone-300 bg-white text-sm font-semibold text-stone-800 transition hover:bg-stone-50"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
            />
          </svg>
          <span>Continue with Google (Owner Account)</span>
        </a>
      ) : (
        <div className="rounded-lg border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-center text-xs text-stone-600">
          Google Sign-In activates automatically once{" "}
          <code className="font-mono">GOOGLE_CLIENT_ID</code> and{" "}
          <code className="font-mono">GOOGLE_CLIENT_SECRET</code> are configured.
        </div>
      )}
    </div>
  );
}
