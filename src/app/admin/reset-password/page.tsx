"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { KeyRound, CheckCircle2, AlertCircle } from "lucide-react";

function ResetFormInner() {
  const sp = useSearchParams();
  const router = useRouter();
  const [token, setToken] = useState(sp.get("token") || "");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setStatus("error");
      setMessage("Passwords do not match.");
      return;
    }
    setStatus("saving");
    setMessage("");
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setStatus("error");
        setMessage(data.error || "Password reset failed.");
        return;
      }
      setStatus("done");
      setMessage("Password updated. Redirecting to sign in...");
      setTimeout(() => router.push("/admin/login"), 1500);
    } catch {
      setStatus("error");
      setMessage("Network error.");
    }
  };

  return (
    <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-7 shadow-sm sm:p-8">
      <div className="mb-5 text-center">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-stone-900 text-white">
          <KeyRound className="h-5 w-5" />
        </div>
        <h1 className="mt-3 font-display text-xl font-extrabold text-stone-900">
          Owner Password Reset
        </h1>
        <p className="mt-1 text-xs text-stone-600">
          Generate a one-time reset link on the server using{" "}
          <code className="rounded bg-stone-100 px-1 py-0.5 font-mono">
            npx tsx scripts/generate-reset-token.ts
          </code>{" "}
          or rotate credentials with{" "}
          <code className="rounded bg-stone-100 px-1 py-0.5 font-mono">
            npm run owner:bootstrap
          </code>.
        </p>
      </div>

      {status === "error" && (
        <div className="mb-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-900">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#B91C1C]" />
          <span>{message}</span>
        </div>
      )}

      {status === "done" && (
        <div className="mb-4 flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
          <span>{message}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="reset-token"
            className="block text-xs font-semibold uppercase tracking-wide text-stone-700"
          >
            One-Time Reset Token
          </label>
          <input
            id="reset-token"
            type="text"
            required
            value={token}
            onChange={(e) => setToken(e.target.value)}
            className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 font-mono text-xs text-stone-900 focus:border-[#B91C1C] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="new-password"
            className="block text-xs font-semibold uppercase tracking-wide text-stone-700"
          >
            New Password (min 10 chars)
          </label>
          <input
            id="new-password"
            type="password"
            required
            minLength={10}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 text-sm text-stone-900 focus:border-[#B91C1C] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="confirm-password"
            className="block text-xs font-semibold uppercase tracking-wide text-stone-700"
          >
            Confirm New Password
          </label>
          <input
            id="confirm-password"
            type="password"
            required
            minLength={10}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 text-sm text-stone-900 focus:border-[#B91C1C] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={status === "saving"}
          className="h-10 w-full rounded-lg bg-[#B91C1C] text-sm font-semibold text-white hover:bg-[#991B1B] disabled:opacity-50"
        >
          {status === "saving" ? "Updating..." : "Update Owner Password"}
        </button>
      </form>

      <div className="mt-5 text-center">
        <Link
          href="/admin/login"
          className="text-xs font-semibold text-stone-600 hover:text-[#B91C1C]"
        >
          ← Back to Sign In
        </Link>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F6F4EF] px-4 py-12">
      <Suspense fallback={<div className="text-sm text-stone-500">Loading...</div>}>
        <ResetFormInner />
      </Suspense>
    </div>
  );
}
