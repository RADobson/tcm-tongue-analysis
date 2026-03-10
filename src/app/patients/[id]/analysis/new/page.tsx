"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import CameraCapture from "@/components/CameraCapture";
import Link from "next/link";

export default function NewAnalysisPage() {
  const params = useParams();
  const patientId = params.id as string;
  const router = useRouter();
  const supabase = createClient();

  const [imageBlob, setImageBlob] = useState<Blob | null>(null);
  const [status, setStatus] = useState<
    "idle" | "uploading" | "analyzing" | "complete" | "error"
  >("idle");
  const [error, setError] = useState("");

  async function handleAnalyze() {
    if (!imageBlob) return;

    try {
      setStatus("uploading");
      setError("");

      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      // Upload image to Supabase Storage
      const fileName = `${user.id}/${patientId}/${Date.now()}.jpg`;
      const { error: uploadError } = await supabase.storage
        .from("tongue-images")
        .upload(fileName, imageBlob, {
          contentType: "image/jpeg",
          upsert: false,
        });

      if (uploadError) throw uploadError;

      // Get public URL
      const {
        data: { publicUrl },
      } = supabase.storage.from("tongue-images").getPublicUrl(fileName);

      // Create analysis record
      const { data: analysis, error: insertError } = await supabase
        .from("analyses")
        .insert({
          patient_id: patientId,
          practitioner_id: user.id,
          image_url: publicUrl,
          image_path: fileName,
          status: "analyzing",
        })
        .select()
        .single();

      if (insertError) throw insertError;

      setStatus("analyzing");

      // Convert blob to base64 for API
      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve) => {
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(imageBlob);
      });
      const base64Image = await base64Promise;

      // Call analyze API
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          analysisId: analysis.id,
          imageUrl: base64Image,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Analysis failed");
      }

      setStatus("complete");
      router.push(`/patients/${patientId}/analysis/${analysis.id}`);
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <Link
          href={`/patients/${patientId}`}
          className="text-tcm-text-dim hover:text-tcm-text text-sm flex items-center gap-1"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          Back to Patient
        </Link>
      </div>

      <h1 className="text-2xl font-bold mb-6">New Tongue Analysis</h1>

      <div className="space-y-6">
        <div className="card">
          <h2 className="font-semibold mb-4">Step 1: Capture Tongue Photo</h2>
          <CameraCapture
            onCapture={setImageBlob}
            disabled={status !== "idle" && status !== "error"}
          />
        </div>

        {imageBlob && status !== "uploading" && status !== "analyzing" && (
          <div className="card">
            <h2 className="font-semibold mb-2">Step 2: Run AI Analysis</h2>
            <p className="text-sm text-tcm-text-dim mb-4">
              The AI will analyze the tongue photograph using TCM diagnostic
              frameworks covering body color, shape, coating, moisture, organ
              mapping, and pattern identification.
            </p>

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-red-400 text-sm mb-4">
                {error}
              </div>
            )}

            <button onClick={handleAnalyze} className="btn-primary w-full">
              Analyze Tongue
            </button>
          </div>
        )}

        {(status === "uploading" || status === "analyzing") && (
          <div className="card analyzing-pulse text-center py-12">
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
            <h3 className="text-lg font-semibold mb-2">
              {status === "uploading"
                ? "Uploading Image..."
                : "Analyzing Tongue..."}
            </h3>
            <p className="text-sm text-tcm-text-dim">
              {status === "uploading"
                ? "Securely uploading the tongue photograph..."
                : "AI is performing comprehensive TCM tongue diagnosis. This may take 15-30 seconds."}
            </p>
            {status === "analyzing" && (
              <div className="mt-4 text-xs text-tcm-muted space-y-1">
                <p>Analyzing body color (shé sè 舌色)...</p>
                <p>Evaluating shape and coating (shé xíng 舌形, shé tāi 舌苔)...</p>
                <p>Mapping organ regions (zàng fǔ 脏腑)...</p>
                <p>Identifying patterns (biàn zhèng 辨证)...</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
