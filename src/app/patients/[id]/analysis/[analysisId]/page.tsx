import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { format } from "date-fns";
import { TongueAnalysis } from "@/types";
import AnalysisReport from "@/components/AnalysisReport";
import ClinicalNotes from "@/components/ClinicalNotes";
import ExportButton from "./ExportButton";

export default async function AnalysisDetailPage({
  params,
}: {
  params: { id: string; analysisId: string };
}) {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: analysis } = await supabase
    .from("analyses")
    .select("*, patients!inner(full_name)")
    .eq("id", params.analysisId)
    .eq("practitioner_id", user?.id)
    .single();

  if (!analysis) notFound();

  const patient = analysis.patients as { full_name: string };
  const analysisData = analysis.analysis_data as TongueAnalysis | null;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-sm text-tcm-text-dim">
        <Link href="/patients" className="hover:text-tcm-text">
          Patients
        </Link>
        <span>/</span>
        <Link
          href={`/patients/${params.id}`}
          className="hover:text-tcm-text"
        >
          {patient.full_name}
        </Link>
        <span>/</span>
        <span className="text-tcm-text">Analysis</span>
      </div>

      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">Tongue Analysis</h1>
          <p className="text-tcm-text-dim mt-1">
            {format(
              new Date(analysis.created_at),
              "MMMM d, yyyy 'at' h:mm a"
            )}
          </p>
        </div>
        {analysisData && <ExportButton analysisId={params.analysisId} />}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Tongue Image */}
        <div className="lg:col-span-1">
          <div className="card sticky top-24">
            <h3 className="font-semibold mb-3">Tongue Photograph</h3>
            <div className="rounded-xl overflow-hidden bg-tcm-bg">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={analysis.image_url}
                alt="Tongue photograph"
                className="w-full object-contain"
              />
            </div>
            <div className="mt-4">
              <ClinicalNotes analysisId={params.analysisId} />
            </div>
          </div>
        </div>

        {/* Analysis Report */}
        <div className="lg:col-span-2">
          {analysis.status === "completed" && analysisData ? (
            <AnalysisReport analysis={analysisData} />
          ) : analysis.status === "analyzing" ? (
            <div className="card analyzing-pulse text-center py-16">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-tcm-accent/10 mb-4">
                <svg
                  className="w-8 h-8 text-tcm-accent animate-spin"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-semibold">Analysis in Progress</h3>
              <p className="text-tcm-text-dim mt-2">
                Please refresh the page in a moment.
              </p>
            </div>
          ) : analysis.status === "failed" ? (
            <div className="card border-red-500/30 text-center py-16">
              <h3 className="text-lg font-semibold text-red-400">
                Analysis Failed
              </h3>
              <p className="text-tcm-text-dim mt-2">
                {analysis.error_message || "An error occurred during analysis."}
              </p>
              <Link
                href={`/patients/${params.id}/analysis/new`}
                className="inline-block mt-4 btn-primary text-sm py-2 px-4"
              >
                Try Again
              </Link>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
