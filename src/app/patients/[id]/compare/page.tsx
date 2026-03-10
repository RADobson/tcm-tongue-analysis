"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Analysis, TongueAnalysis } from "@/types";
import { format } from "date-fns";
import { CONFIDENCE_COLORS } from "@/lib/tcm";
import Link from "next/link";

export default function ComparePage() {
  const params = useParams();
  const patientId = params.id as string;
  const supabase = createClient();

  const [analyses, setAnalyses] = useState<Analysis[]>([]);
  const [leftId, setLeftId] = useState<string>("");
  const [rightId, setRightId] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from("analyses")
        .select("*")
        .eq("patient_id", patientId)
        .eq("status", "completed")
        .order("created_at", { ascending: false });

      if (data && data.length >= 2) {
        setAnalyses(data as Analysis[]);
        setLeftId(data[1].id);
        setRightId(data[0].id);
      }
      setLoading(false);
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [patientId]);

  const leftAnalysis = analyses.find((a) => a.id === leftId);
  const rightAnalysis = analyses.find((a) => a.id === rightId);
  const leftData = leftAnalysis?.analysis_data as TongueAnalysis | null;
  const rightData = rightAnalysis?.analysis_data as TongueAnalysis | null;

  if (loading) {
    return (
      <div className="text-center py-16 text-tcm-text-dim">Loading...</div>
    );
  }

  if (analyses.length < 2) {
    return (
      <div className="text-center py-16">
        <p className="text-tcm-text-dim">
          Need at least 2 completed analyses to compare.
        </p>
        <Link
          href={`/patients/${patientId}`}
          className="inline-block mt-4 btn-primary text-sm py-2 px-4"
        >
          Back to Patient
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-sm text-tcm-text-dim">
        <Link href={`/patients/${patientId}`} className="hover:text-tcm-text">
          Patient
        </Link>
        <span>/</span>
        <span className="text-tcm-text">Compare Analyses</span>
      </div>

      <h1 className="text-2xl font-bold">Side-by-Side Comparison</h1>

      {/* Date Selectors */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Earlier Analysis</label>
          <select
            value={leftId}
            onChange={(e) => setLeftId(e.target.value)}
            className="input-field"
          >
            {analyses.map((a) => (
              <option key={a.id} value={a.id}>
                {format(new Date(a.created_at), "MMM d, yyyy h:mm a")}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Later Analysis</label>
          <select
            value={rightId}
            onChange={(e) => setRightId(e.target.value)}
            className="input-field"
          >
            {analyses.map((a) => (
              <option key={a.id} value={a.id}>
                {format(new Date(a.created_at), "MMM d, yyyy h:mm a")}
              </option>
            ))}
          </select>
        </div>
      </div>

      {leftAnalysis && rightAnalysis && leftData && rightData && (
        <>
          {/* Images side by side */}
          <div className="grid grid-cols-2 gap-4">
            <div className="card">
              <div className="text-sm text-tcm-text-dim mb-2">
                {format(new Date(leftAnalysis.created_at), "MMM d, yyyy")}
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={leftAnalysis.image_url}
                alt="Earlier tongue photo"
                className="w-full rounded-xl"
              />
            </div>
            <div className="card">
              <div className="text-sm text-tcm-text-dim mb-2">
                {format(new Date(rightAnalysis.created_at), "MMM d, yyyy")}
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={rightAnalysis.image_url}
                alt="Later tongue photo"
                className="w-full rounded-xl"
              />
            </div>
          </div>

          {/* Comparison Table */}
          <div className="card overflow-x-auto">
            <h3 className="font-semibold mb-4">Key Findings Comparison</h3>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-tcm-border">
                  <th className="text-left py-3 pr-4 text-tcm-muted font-medium">
                    Aspect
                  </th>
                  <th className="text-left py-3 px-4 text-tcm-muted font-medium">
                    {format(new Date(leftAnalysis.created_at), "MMM d")}
                  </th>
                  <th className="text-left py-3 pl-4 text-tcm-muted font-medium">
                    {format(new Date(rightAnalysis.created_at), "MMM d")}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-tcm-border">
                <tr>
                  <td className="py-3 pr-4 text-tcm-text-dim">Body Color</td>
                  <td className="py-3 px-4">{leftData.bodyColor.primary}</td>
                  <td className="py-3 pl-4">{rightData.bodyColor.primary}</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 text-tcm-text-dim">Shape</td>
                  <td className="py-3 px-4">{leftData.shape.size}</td>
                  <td className="py-3 pl-4">{rightData.shape.size}</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 text-tcm-text-dim">Features</td>
                  <td className="py-3 px-4">
                    {leftData.shape.features.join(", ") || "None"}
                  </td>
                  <td className="py-3 pl-4">
                    {rightData.shape.features.join(", ") || "None"}
                  </td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 text-tcm-text-dim">
                    Coating Color
                  </td>
                  <td className="py-3 px-4">{leftData.coating.color}</td>
                  <td className="py-3 pl-4">{rightData.coating.color}</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 text-tcm-text-dim">
                    Coating Thickness
                  </td>
                  <td className="py-3 px-4">{leftData.coating.thickness}</td>
                  <td className="py-3 pl-4">{rightData.coating.thickness}</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 text-tcm-text-dim">Moisture</td>
                  <td className="py-3 px-4">{leftData.moisture.level}</td>
                  <td className="py-3 pl-4">{rightData.moisture.level}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Patterns Comparison */}
          <div className="grid grid-cols-2 gap-4">
            <div className="card">
              <h4 className="font-semibold mb-3 text-sm">
                Patterns — {format(new Date(leftAnalysis.created_at), "MMM d")}
              </h4>
              <div className="space-y-2">
                {leftData.patterns.map((p, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between bg-tcm-bg rounded-lg p-2"
                  >
                    <span className="text-sm">{p.name}</span>
                    <span
                      className="text-xs px-2 py-0.5 rounded-full"
                      style={{
                        backgroundColor: `${CONFIDENCE_COLORS[p.confidence]}20`,
                        color: CONFIDENCE_COLORS[p.confidence],
                      }}
                    >
                      {p.confidence}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div className="card">
              <h4 className="font-semibold mb-3 text-sm">
                Patterns —{" "}
                {format(new Date(rightAnalysis.created_at), "MMM d")}
              </h4>
              <div className="space-y-2">
                {rightData.patterns.map((p, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between bg-tcm-bg rounded-lg p-2"
                  >
                    <span className="text-sm">{p.name}</span>
                    <span
                      className="text-xs px-2 py-0.5 rounded-full"
                      style={{
                        backgroundColor: `${CONFIDENCE_COLORS[p.confidence]}20`,
                        color: CONFIDENCE_COLORS[p.confidence],
                      }}
                    >
                      {p.confidence}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Summary Comparison */}
          <div className="grid grid-cols-2 gap-4">
            <div className="card bg-tcm-accent/5 border-tcm-accent/20">
              <h4 className="font-semibold text-tcm-accent text-sm mb-2">
                Summary
              </h4>
              <p className="text-sm">{leftData.summary}</p>
            </div>
            <div className="card bg-tcm-accent/5 border-tcm-accent/20">
              <h4 className="font-semibold text-tcm-accent text-sm mb-2">
                Summary
              </h4>
              <p className="text-sm">{rightData.summary}</p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
