"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, AlertCircle, Upload } from "lucide-react";
import type { SiteSettingsRow } from "@/db";

export function SettingsEditorForm({
  initialSettings,
}: {
  initialSettings: SiteSettingsRow;
}) {
  const router = useRouter();
  const [form, setForm] = useState({
    storeName: initialSettings.storeName,
    locationText: initialSettings.locationText,
    streetAddress: initialSettings.streetAddress || "",
    publicEmail: initialSettings.publicEmail || "",
    whatsappNumber: initialSettings.whatsappNumber || "",
    callNumber: initialSettings.callNumber || "",
    logoUrl: initialSettings.logoUrl || "",
    announcementText: initialSettings.announcementText,
    heroTitle: initialSettings.heroTitle,
    heroSubtitle: initialSettings.heroSubtitle,
    heroCtaLabel: initialSettings.heroCtaLabel,
    aboutSummary: initialSettings.aboutSummary,
    businessHours: initialSettings.businessHours || "",
  });

  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          streetAddress: form.streetAddress || null,
          publicEmail: form.publicEmail || null,
          whatsappNumber: form.whatsappNumber || null,
          callNumber: form.callNumber || null,
          logoUrl: form.logoUrl || null,
          businessHours: form.businessHours || null,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setMessage({ type: "err", text: data.error || "Failed to save settings" });
        return;
      }
      setMessage({ type: "ok", text: "Store settings saved successfully." });
      router.refresh();
    } catch (error) {
      setMessage({
        type: "err",
        text: error instanceof Error ? error.message : "Failed to save settings",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    setMessage(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("purpose", "logo");
      const res = await fetch("/api/admin/uploads", { method: "POST", body: fd });
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setMessage({ type: "err", text: data.error || "Logo upload failed" });
        return;
      }
      setForm((prev) => ({ ...prev, logoUrl: data.url! }));
      setMessage({ type: "ok", text: "Logo uploaded. Click Save Settings to publish." });
    } catch (error) {
      setMessage({
        type: "err",
        text: error instanceof Error ? error.message : "Logo upload failed",
      });
    } finally {
      setUploadingLogo(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {message && (
        <div
          role="status"
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold ${
            message.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-red-200 bg-red-50 text-red-900"
          }`}
        >
          {message.type === "ok" ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-700" />
          ) : (
            <AlertCircle className="h-4 w-4 text-[#B91C1C]" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      <section className="rounded-xl border border-stone-200 bg-white p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-stone-900">
          Store Contact &amp; WhatsApp Configuration
        </h2>
        <p className="text-xs text-stone-600">
          Numbers are validated and normalized to international E.164 format (+91 followed by 10 subscriber digits) before enabling Call or WhatsApp links.
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="whatsapp-number"
              className="block text-xs font-semibold text-stone-700"
            >
              WhatsApp Number (e.g. +91 9129897487)
            </label>
            <input
              id="whatsapp-number"
              type="text"
              value={form.whatsappNumber}
              onChange={(e) =>
                setForm({ ...form, whatsappNumber: e.target.value })
              }
              placeholder="+91 9129897487"
              className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 font-mono text-sm text-stone-900"
            />
          </div>

          <div>
            <label
              htmlFor="call-number"
              className="block text-xs font-semibold text-stone-700"
            >
              Telephone Call Number (e.g. +91 9129897487)
            </label>
            <input
              id="call-number"
              type="text"
              value={form.callNumber}
              onChange={(e) => setForm({ ...form, callNumber: e.target.value })}
              placeholder="+91 9129897487"
              className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 font-mono text-sm text-stone-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Public Contact Email (optional)
            </label>
            <input
              type="email"
              value={form.publicEmail}
              onChange={(e) =>
                setForm({ ...form, publicEmail: e.target.value })
              }
              className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 text-sm text-stone-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Business Hours
            </label>
            <input
              type="text"
              value={form.businessHours}
              onChange={(e) =>
                setForm({ ...form, businessHours: e.target.value })
              }
              className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 text-sm text-stone-900"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-stone-700">
              Showroom Address
            </label>
            <input
              type="text"
              value={form.streetAddress}
              onChange={(e) =>
                setForm({
                  ...form,
                  streetAddress: e.target.value,
                  locationText: e.target.value,
                })
              }
              className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 text-sm text-stone-900"
            />
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-stone-200 bg-white p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-stone-900">
          Storefront Identity &amp; Copy
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Store Name
            </label>
            <input
              type="text"
              required
              value={form.storeName}
              onChange={(e) => setForm({ ...form, storeName: e.target.value })}
              className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 text-sm text-stone-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Custom Logo Upload (optional)
            </label>
            <div className="mt-1 flex items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-stone-300 bg-stone-50 px-3 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-100">
                <Upload className="h-3.5 w-3.5" />
                <span>{uploadingLogo ? "Uploading..." : "Upload Logo"}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="sr-only"
                />
              </label>
              {form.logoUrl && (
                <button
                  type="button"
                  onClick={() => setForm({ ...form, logoUrl: "" })}
                  className="text-xs font-medium text-[#B91C1C] hover:underline"
                >
                  Remove custom logo
                </button>
              )}
            </div>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-stone-700">
              Top Red Announcement Strip Text
            </label>
            <input
              type="text"
              required
              value={form.announcementText}
              onChange={(e) =>
                setForm({ ...form, announcementText: e.target.value })
              }
              className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 text-sm text-stone-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Hero Heading
            </label>
            <input
              type="text"
              required
              value={form.heroTitle}
              onChange={(e) => setForm({ ...form, heroTitle: e.target.value })}
              className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 text-sm text-stone-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Hero CTA Label
            </label>
            <input
              type="text"
              required
              value={form.heroCtaLabel}
              onChange={(e) =>
                setForm({ ...form, heroCtaLabel: e.target.value })
              }
              className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 text-sm text-stone-900"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-stone-700">
              Hero Subtitle
            </label>
            <textarea
              rows={2}
              required
              value={form.heroSubtitle}
              onChange={(e) =>
                setForm({ ...form, heroSubtitle: e.target.value })
              }
              className="mt-1 w-full rounded-lg border border-stone-300 p-3 text-sm text-stone-900"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-stone-700">
              About Store Summary
            </label>
            <textarea
              rows={3}
              required
              value={form.aboutSummary}
              onChange={(e) =>
                setForm({ ...form, aboutSummary: e.target.value })
              }
              className="mt-1 w-full rounded-lg border border-stone-300 p-3 text-sm text-stone-900"
            />
          </div>
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-[#B91C1C] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#991B1B] disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Store Settings"}
        </button>
      </div>
    </form>
  );
}
