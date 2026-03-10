import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { format } from "date-fns";

export default async function PatientDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: patient } = await supabase
    .from("patients")
    .select("*")
    .eq("id", params.id)
    .eq("practitioner_id", user?.id)
    .single();

  if (!patient) notFound();

  const { data: analyses } = await supabase
    .from("analyses")
    .select("*")
    .eq("patient_id", params.id)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-sm text-tcm-text-dim">
        <Link href="/patients" className="hover:text-tcm-text">
          Patients
        </Link>
        <span>/</span>
        <span className="text-tcm-text">{patient.full_name}</span>
      </div>

      {/* Patient Info */}
      <div className="card">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold">{patient.full_name}</h1>
            <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-tcm-text-dim">
              {patient.gender && <span>{patient.gender}</span>}
              {patient.date_of_birth && (
                <span>
                  DOB: {format(new Date(patient.date_of_birth), "MMM d, yyyy")}
                </span>
              )}
              {patient.phone && <span>{patient.phone}</span>}
              {patient.email && <span>{patient.email}</span>}
            </div>
          </div>
          <div className="flex gap-2">
            {analyses && analyses.length >= 2 && (
              <Link
                href={`/patients/${params.id}/compare`}
                className="btn-secondary text-sm py-2 px-4"
              >
                Compare
              </Link>
            )}
            <Link
              href={`/patients/${params.id}/analysis/new`}
              className="btn-primary text-sm py-2 px-4"
            >
              New Analysis
            </Link>
          </div>
        </div>

        {(patient.medical_history ||
          patient.current_medications ||
          patient.allergies) && (
          <div className="mt-4 pt-4 border-t border-tcm-border grid gap-4 sm:grid-cols-3">
            {patient.medical_history && (
              <div>
                <div className="text-xs font-medium text-tcm-muted uppercase tracking-wider mb-1">
                  Medical History
                </div>
                <p className="text-sm text-tcm-text-dim">
                  {patient.medical_history}
                </p>
              </div>
            )}
            {patient.current_medications && (
              <div>
                <div className="text-xs font-medium text-tcm-muted uppercase tracking-wider mb-1">
                  Medications
                </div>
                <p className="text-sm text-tcm-text-dim">
                  {patient.current_medications}
                </p>
              </div>
            )}
            {patient.allergies && (
              <div>
                <div className="text-xs font-medium text-tcm-muted uppercase tracking-wider mb-1">
                  Allergies
                </div>
                <p className="text-sm text-tcm-text-dim">
                  {patient.allergies}
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Analysis Timeline */}
      <div>
        <h2 className="text-lg font-semibold mb-4">Analysis Timeline</h2>
        {analyses && analyses.length > 0 ? (
          <div className="space-y-4">
            {analyses.map((analysis, index) => (
              <Link
                key={analysis.id}
                href={`/patients/${params.id}/analysis/${analysis.id}`}
                className="card hover:border-tcm-accent/30 transition-colors flex items-center gap-4"
              >
                {/* Timeline indicator */}
                <div className="flex flex-col items-center self-stretch">
                  <div
                    className={`w-3 h-3 rounded-full flex-shrink-0 ${
                      analysis.status === "completed"
                        ? "bg-green-500"
                        : analysis.status === "analyzing"
                          ? "bg-yellow-500"
                          : analysis.status === "failed"
                            ? "bg-red-500"
                            : "bg-tcm-muted"
                    }`}
                  />
                  {index < analyses.length - 1 && (
                    <div className="w-px flex-1 bg-tcm-border mt-1" />
                  )}
                </div>

                {/* Thumbnail */}
                <div className="w-16 h-16 rounded-xl bg-tcm-bg overflow-hidden flex-shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={analysis.image_url}
                    alt="Tongue photo"
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="font-medium">
                    {format(
                      new Date(analysis.created_at),
                      "MMMM d, yyyy 'at' h:mm a"
                    )}
                  </div>
                  {analysis.status === "completed" &&
                    analysis.analysis_data && (
                      <div className="text-sm text-tcm-text-dim mt-1 truncate">
                        {(analysis.analysis_data as Record<string, unknown>).summary as string}
                      </div>
                    )}
                </div>

                <span
                  className={`text-xs px-3 py-1 rounded-full flex-shrink-0 ${
                    analysis.status === "completed"
                      ? "bg-green-500/10 text-green-400"
                      : analysis.status === "analyzing"
                        ? "bg-yellow-500/10 text-yellow-400"
                        : analysis.status === "failed"
                          ? "bg-red-500/10 text-red-400"
                          : "bg-tcm-border text-tcm-text-dim"
                  }`}
                >
                  {analysis.status}
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="card text-center py-12">
            <p className="text-tcm-text-dim">No analyses yet for this patient.</p>
            <Link
              href={`/patients/${params.id}/analysis/new`}
              className="inline-block mt-4 btn-primary text-sm py-2 px-4"
            >
              Start First Analysis
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
