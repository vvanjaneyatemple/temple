import { requireSuperAdmin } from "@/lib/auth/require-admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function AdminAuditLogsPage() {
  await requireSuperAdmin();
  const supabase = await createSupabaseServerClient();

  const { data: logs } = await supabase
    .from("audit_logs")
    .select("id, action, entity_type, entity_id, created_at")
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-maroon">Audit Logs</h1>
        <p className="mt-1 text-sm text-stone-600">
          Immutable log of the latest 50 database changes. No role can edit or delete entries.
        </p>
      </div>

      <section className="overflow-hidden rounded-2xl border border-sand bg-white shadow-sm">
        {!logs || logs.length === 0 ? (
          <p className="p-6 text-sm text-stone-500">No audit entries yet.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-sand bg-cream text-xs uppercase text-stone-500">
              <tr>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Table</th>
                <th className="px-4 py-3">Time (IST)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand">
              {logs.map((row) => (
                <tr key={row.id}>
                  <td className="px-4 py-3 font-semibold text-maroon">{row.action}</td>
                  <td className="px-4 py-3 text-stone-800">{row.entity_type}</td>
                  <td className="px-4 py-3 text-stone-500">
                    {new Intl.DateTimeFormat("en-IN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                      timeZone: "Asia/Kolkata",
                    }).format(new Date(row.created_at))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
