import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { getOwnerSession, isGoogleOAuthConfigured } from "@/lib/auth";
import { LoginForm } from "@/components/admin/LoginForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Owner Sign In — Bihari Ji Traders Admin",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await getOwnerSession();
  if (session) redirect("/admin");

  const sp = await searchParams;
  const error = typeof sp.error === "string" ? sp.error : undefined;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F6F4EF] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-7 shadow-sm sm:p-8">
        <div className="mb-6 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#B91C1C] text-white">
            <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-3 font-display text-2xl font-extrabold text-stone-900">
            Owner Administration Sign In
          </h1>
          <p className="mt-1 text-xs text-stone-600">
            Store Owner Administration Only — Public Catalogue Visitors Do Not Need an Account
          </p>
        </div>

        <LoginForm
          googleConfigured={isGoogleOAuthConfigured()}
          initialError={error}
        />

        <div className="mt-6 border-t border-stone-100 pt-4 text-center">
          <Link
            href="/"
            className="text-xs font-semibold text-stone-600 hover:text-[#B91C1C]"
          >
            ← Return to Public Catalogue
          </Link>
        </div>
      </div>
    </div>
  );
}
