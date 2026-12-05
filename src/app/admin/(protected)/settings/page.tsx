import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/settings";
import { SettingsEditorForm } from "@/components/admin/SettingsEditorForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Store Settings — Bihari Ji Traders Admin",
  robots: { index: false, follow: false },
};

export default async function AdminSettingsPage() {
  const settings = await getSiteSettings();

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-stone-900">
          Storefront &amp; Contact Settings
        </h1>
        <p className="text-xs text-stone-600">
          Configure Bihari Ji Traders’ WhatsApp number, phone number, address, logo, and public hero copy.
        </p>
      </div>

      <SettingsEditorForm initialSettings={settings} />
    </div>
  );
}
