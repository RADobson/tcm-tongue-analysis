import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { format } from "date-fns";

export default async function DashboardPage() {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: practitioner } = await supabase
    .from("practitioners")
    .select("*")
    .eq("id", user?.id)
    .single();

  const { count: patientCount } = await supabase
    .from("patients")
    .select("*", { count: "exact", head: true })
    .eq("practitioner_id", user?.id);

  const { count: analysisCount } = await supabase
    .from("analyses")
    .select("*", { count: "exact", head: true })
    .eq("practitioner_id", user?.id);

  const { data: recentAnalyses } = await supabase
    .from("analyses")
    .select(
      `
      *,
      patients!inner(full_name)
    `
    )
    .eq("practitioner_id", user?.id)
    .order("created_at", { ascending: false })
    .limit(5);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">
          Welcome back
          {practitioner?.full_name ? `, ${practitioner.full_name}` : ""}
        </h1>
        <p className="text-tcm-text-dim mt-1">
          {practitioner?.clinic_name || "TCM Tongue Analysis Dashboard"}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card">
          <div className="text-tcm-text-dim text-sm">Total Patients</div>
          <div className="text-3xl font-bold text-tcm-accent mt-1">
            {patientCount || 0}
          </div>
        </div>
        <div className="card">
          <div className="text-tcm-text-dim text-sm">Total Analyses</div>
          <div className="text-3xl font-bold text-tcm-accent mt-1">
            {analysisCount || 0}
          </div>
        </div>
        <div className="card">
          <div className="text-tcm-text-dim text-sm">Quick Action</div>
          <Link
            href="/patients"
            className="inline-block mt-2 btn-primary text-sm py-2 px-4"
          >
            View Patients
          </Link>
        </div>
      </div>

      {/* Recent Analyses */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Recent Analyses</h2>
          <Link
            href="/patients"
            className="text-sm text-tcm-accent hover:text-tcm-accent-light"
          >
            View all
          </Link>
        </div>

        {recentAnalyses && recentAnalyses.length > 0 ? (
          <div className="space-y-3">
            {recentAnalyses.map((analysis: Record<string, unknown>) => (
              <Link
                key={analysis.id as string}
                href={`/patients/${analysis.patient_id}/analysis/${analysis.id}`}
                className="flex items-center justify-between p-4 rounded-xl bg-tcm-bg hover:bg-tcm-border/50 transition-colors"
              >
                <div>
                  <div className="font-medium">
                    {(analysis.patients as Record<string, unknown>)?.full_name as string}
                  </div>
                  <div className="text-sm text-tcm-text-dim">
                    {format(
                      new Date(analysis.created_at as string),
                      "MMM d, yyyy 'at' h:mm a"
                    )}
                  </div>
                </div>
                <span
                  className={`text-xs px-3 py-1 rounded-full ${
                    analysis.status === "completed"
                      ? "bg-green-500/10 text-green-400"
                      : analysis.status === "analyzing"
                        ? "bg-yellow-500/10 text-yellow-400"
                        : analysis.status === "failed"
                          ? "bg-red-500/10 text-red-400"
                          : "bg-tcm-border text-tcm-text-dim"
                  }`}
                >
                  {analysis.status as string}
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-tcm-text-dim">
            <p>No analyses yet.</p>
            <Link
              href="/patients/new"
              className="inline-block mt-4 btn-primary text-sm py-2 px-4"
            >
              Add Your First Patient
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
