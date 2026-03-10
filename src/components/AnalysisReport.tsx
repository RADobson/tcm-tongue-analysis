"use client";

import { TongueAnalysis } from "@/types";
import { BODY_COLORS, CONFIDENCE_COLORS, DISCLAIMER } from "@/lib/tcm";
import TongueDiagram from "./TongueDiagram";

interface AnalysisReportProps {
  analysis: TongueAnalysis;
}

export default function AnalysisReport({ analysis }: AnalysisReportProps) {
  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="card bg-tcm-accent/5 border-tcm-accent/20">
        <h3 className="font-semibold text-tcm-accent mb-2">
          Diagnostic Summary
        </h3>
        <p className="text-tcm-text leading-relaxed">{analysis.summary}</p>
      </div>

      {/* Body Color */}
      <div className="card">
        <h3 className="font-semibold mb-3">
          Tongue Body Color{" "}
          <span className="text-tcm-text-dim font-normal text-sm">
            (shé sè 舌色)
          </span>
        </h3>
        <div className="flex items-center gap-4">
          <div
            className="w-12 h-12 rounded-xl border border-tcm-border"
            style={{
              backgroundColor:
                BODY_COLORS[analysis.bodyColor.primary]?.hex || "#E8A0A0",
            }}
          />
          <div>
            <div className="font-medium">
              {analysis.bodyColor.primary}
            </div>
            <div className="text-sm text-tcm-text-dim">
              {analysis.bodyColor.tcmTerm} ({analysis.bodyColor.pinyinTerm})
            </div>
          </div>
        </div>
        {analysis.bodyColor.variations.length > 0 && (
          <div className="mt-3">
            <div className="text-xs font-medium text-tcm-muted uppercase tracking-wider mb-1">
              Regional Variations
            </div>
            <div className="flex flex-wrap gap-2">
              {analysis.bodyColor.variations.map((v, i) => (
                <span
                  key={i}
                  className="text-sm bg-tcm-bg px-3 py-1 rounded-lg"
                >
                  {v}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Shape */}
      <div className="card">
        <h3 className="font-semibold mb-3">
          Tongue Shape{" "}
          <span className="text-tcm-text-dim font-normal text-sm">
            (shé xíng 舌形)
          </span>
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="text-xs font-medium text-tcm-muted uppercase tracking-wider mb-1">
              Size
            </div>
            <p className="text-sm">{analysis.shape.size}</p>
          </div>
          <div>
            <div className="text-xs font-medium text-tcm-muted uppercase tracking-wider mb-1">
              Texture
            </div>
            <p className="text-sm">{analysis.shape.texture}</p>
          </div>
        </div>
        {analysis.shape.features.length > 0 && (
          <div className="mt-3">
            <div className="text-xs font-medium text-tcm-muted uppercase tracking-wider mb-1">
              Features
            </div>
            <div className="flex flex-wrap gap-2">
              {analysis.shape.features.map((f, i) => (
                <span
                  key={i}
                  className="text-sm bg-tcm-bg px-3 py-1 rounded-lg"
                >
                  {f}
                  {analysis.shape.tcmTerms[i] && (
                    <span className="text-tcm-muted ml-1">
                      ({analysis.shape.tcmTerms[i]})
                    </span>
                  )}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Coating */}
      <div className="card">
        <h3 className="font-semibold mb-3">
          Tongue Coating{" "}
          <span className="text-tcm-text-dim font-normal text-sm">
            (shé tāi 舌苔)
          </span>
        </h3>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <div className="text-xs font-medium text-tcm-muted uppercase tracking-wider mb-1">
              Color
            </div>
            <p className="text-sm">{analysis.coating.color}</p>
          </div>
          <div>
            <div className="text-xs font-medium text-tcm-muted uppercase tracking-wider mb-1">
              Thickness
            </div>
            <p className="text-sm">{analysis.coating.thickness}</p>
          </div>
          <div>
            <div className="text-xs font-medium text-tcm-muted uppercase tracking-wider mb-1">
              Quality
            </div>
            <p className="text-sm">{analysis.coating.quality}</p>
          </div>
        </div>
        <div className="mt-3">
          <div className="text-xs font-medium text-tcm-muted uppercase tracking-wider mb-2">
            Distribution by Region
          </div>
          <div className="grid grid-cols-2 gap-2">
            {Object.entries(analysis.coating.distribution).map(
              ([region, desc]) => (
                <div key={region} className="bg-tcm-bg rounded-lg p-2">
                  <span className="text-xs text-tcm-accent capitalize">
                    {region}:
                  </span>{" "}
                  <span className="text-xs">{desc}</span>
                </div>
              )
            )}
          </div>
        </div>
      </div>

      {/* Moisture */}
      <div className="card">
        <h3 className="font-semibold mb-3">
          Moisture{" "}
          <span className="text-tcm-text-dim font-normal text-sm">
            (shé jīn 舌津)
          </span>
        </h3>
        <p>
          {analysis.moisture.level}{" "}
          <span className="text-tcm-text-dim">
            ({analysis.moisture.tcmTerm})
          </span>
        </p>
      </div>

      {/* Sublingual Veins */}
      {analysis.sublingualVeins.visible && (
        <div className="card">
          <h3 className="font-semibold mb-3">
            Sublingual Veins{" "}
            <span className="text-tcm-text-dim font-normal text-sm">
              (shé xià mài luò 舌下脉络)
            </span>
          </h3>
          <p className="text-sm">{analysis.sublingualVeins.description}</p>
          <p className="text-sm text-tcm-text-dim mt-1">
            {analysis.sublingualVeins.significance}
          </p>
        </div>
      )}

      {/* Tongue Diagram */}
      <div className="card">
        <TongueDiagram analysis={analysis} />
      </div>

      {/* Pattern Identification */}
      <div className="card">
        <h3 className="font-semibold mb-4">
          Pattern Identification{" "}
          <span className="text-tcm-text-dim font-normal text-sm">
            (biàn zhèng 辨证)
          </span>
        </h3>
        <div className="space-y-4">
          {analysis.patterns.map((pattern, i) => (
            <div
              key={i}
              className="bg-tcm-bg rounded-xl p-4 space-y-2"
            >
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-medium">{pattern.name}</span>
                  <span className="text-tcm-text-dim text-sm ml-2">
                    {pattern.chineseName} ({pattern.pinyinName})
                  </span>
                </div>
                <span
                  className="text-xs px-3 py-1 rounded-full font-medium"
                  style={{
                    backgroundColor: `${CONFIDENCE_COLORS[pattern.confidence]}20`,
                    color: CONFIDENCE_COLORS[pattern.confidence],
                  }}
                >
                  {pattern.confidence} confidence
                </span>
              </div>
              <p className="text-sm text-tcm-text-dim">
                {pattern.description}
              </p>
              {pattern.supportingEvidence.length > 0 && (
                <div>
                  <div className="text-xs font-medium text-tcm-muted uppercase tracking-wider mb-1">
                    Supporting Evidence
                  </div>
                  <ul className="text-sm text-tcm-text-dim space-y-1">
                    {pattern.supportingEvidence.map((evidence, j) => (
                      <li key={j} className="flex items-start gap-2">
                        <span className="text-tcm-accent mt-1">·</span>
                        {evidence}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Red Flags */}
      {analysis.redFlags.length > 0 && (
        <div className="card border-red-500/30 bg-red-500/5">
          <h3 className="font-semibold text-red-400 mb-3">
            Red Flags — Requires Attention
          </h3>
          <ul className="space-y-2">
            {analysis.redFlags.map((flag, i) => (
              <li
                key={i}
                className="flex items-start gap-2 text-sm"
              >
                <svg
                  className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z"
                  />
                </svg>
                {flag}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Recommendations */}
      {analysis.recommendations.length > 0 && (
        <div className="card">
          <h3 className="font-semibold mb-3">Recommendations</h3>
          <ul className="space-y-2">
            {analysis.recommendations.map((rec, i) => (
              <li
                key={i}
                className="flex items-start gap-2 text-sm text-tcm-text-dim"
              >
                <span className="text-tcm-accent mt-0.5">→</span>
                {rec}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Disclaimer */}
      <div className="bg-tcm-surface/50 rounded-xl p-4 border border-tcm-border">
        <p className="text-xs text-tcm-muted leading-relaxed">{DISCLAIMER}</p>
      </div>
    </div>
  );
}
