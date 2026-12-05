import type { Metadata } from "next";
import { desc } from "drizzle-orm";
import { db, auditLogs } from "@/db";
import { formatIsoDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Audit Log — Bihari Ji Traders Admin",
  robots: { index: false, follow: false },
};

export default async function AdminAuditPage() {
  const logs = await db
    .select()
    .from(auditLogs)
    .orderBy(desc(auditLogs.createdAt))
    .limit(150);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-stone-900">
          Catalogue &amp; Security Audit Trail
        </h1>
        <p className="text-xs text-stone-600">
          Chronological record of MRP updates, product edits, category changes, visibility updates, imports, and owner sign-ins.
        </p>
      </div>

      <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
        <table className="min-w-full divide-y divide-stone-200 text-left text-xs">
          <thead className="bg-stone-50 text-[11px] font-bold uppercase tracking-wider text-stone-600">
            <tr>
              <th className="px-4 py-3">Timestamp</th>
              <th className="px-4 py-3">Actor</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Field</th>
              <th className="px-4 py-3">Previous → New</th>
              <th className="px-4 py-3">Details / Note</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {logs.map((log) => (
              <tr key={log.id} className="hover:bg-stone-50/50">
                <td className="whitespace-nowrap px-4 py-2.5 text-stone-500">
                  {formatIsoDate(log.createdAt)}
                </td>
                <td className="px-4 py-2.5 font-medium text-stone-800">
                  {log.actorEmail}
                </td>
                <td className="px-4 py-2.5">
                  <span className="rounded bg-stone-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-stone-800">
                    {log.action}
                  </span>
                </td>
                <td className="px-4 py-2.5 font-mono text-stone-600">
                  {log.fieldChanged || "—"}
                </td>
                <td className="max-w-xs truncate px-4 py-2.5 text-stone-700">
                  {log.previousValue || log.newValue ? (
                    <span>
                      {log.previousValue ?? "—"} → {log.newValue ?? "—"}
                    </span>
                  ) : (
                    "—"
                  )}
                </td>
                <td className="px-4 py-2.5 text-stone-600">
                  {log.note || log.entityId}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
