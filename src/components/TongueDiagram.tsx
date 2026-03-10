"use client";

import { useState } from "react";
import { TongueAnalysis, TongueRegion } from "@/types";
import { TONGUE_REGIONS } from "@/lib/tcm";

interface TongueDiagramProps {
  analysis: TongueAnalysis;
}

const REGION_COLORS: Record<string, string> = {
  normal: "#D4A574",
  concern: "#EAB308",
  significant: "#EF4444",
};

function getRegionColor(significance: string): string {
  const lower = significance.toLowerCase();
  if (
    lower.includes("significant") ||
    lower.includes("severe") ||
    lower.includes("marked") ||
    lower.includes("patholog")
  ) {
    return REGION_COLORS.significant;
  }
  if (
    lower.includes("mild") ||
    lower.includes("slight") ||
    lower.includes("moderate") ||
    lower.includes("some")
  ) {
    return REGION_COLORS.concern;
  }
  return REGION_COLORS.normal;
}

export default function TongueDiagram({ analysis }: TongueDiagramProps) {
  const [activeRegion, setActiveRegion] = useState<TongueRegion | null>(null);

  const regions: { key: TongueRegion; data: typeof analysis.organMapping.tip }[] = [
    { key: "tip", data: analysis.organMapping.tip },
    { key: "center", data: analysis.organMapping.center },
    { key: "sides", data: analysis.organMapping.sides },
    { key: "root", data: analysis.organMapping.root },
  ];

  const activeData = activeRegion ? analysis.organMapping[activeRegion] : null;
  const activeInfo = activeRegion ? TONGUE_REGIONS[activeRegion] : null;

  return (
    <div className="space-y-4">
      <h3 className="font-semibold text-tcm-text">
        Organ Region Mapping{" "}
        <span className="text-tcm-text-dim font-normal text-sm">
          (zàng fǔ qū yù 脏腑区域)
        </span>
      </h3>

      <div className="flex flex-col sm:flex-row items-center gap-6">
        {/* SVG Tongue Diagram */}
        <div className="relative w-48 h-72 flex-shrink-0">
          <svg viewBox="0 0 200 300" className="w-full h-full">
            {/* Tongue outline */}
            <path
              d="M100 10 C140 10 170 40 175 80 C180 120 178 160 175 190 C170 230 155 260 140 275 C125 290 115 295 100 295 C85 295 75 290 60 275 C45 260 30 230 25 190 C22 160 20 120 25 80 C30 40 60 10 100 10Z"
              fill="#1a1a1a"
              stroke="#404040"
              strokeWidth="2"
            />

            {/* Tip region */}
            <path
              d="M100 20 C130 20 150 40 155 65 C155 75 145 85 100 85 C55 85 45 75 45 65 C50 40 70 20 100 20Z"
              fill={getRegionColor(analysis.organMapping.tip.significance)}
              fillOpacity={activeRegion === "tip" ? 0.6 : 0.25}
              stroke={getRegionColor(analysis.organMapping.tip.significance)}
              strokeWidth={activeRegion === "tip" ? 2 : 1}
              className="tongue-region"
              onMouseEnter={() => setActiveRegion("tip")}
              onMouseLeave={() => setActiveRegion(null)}
              onClick={() =>
                setActiveRegion(activeRegion === "tip" ? null : "tip")
              }
            />
            <text
              x="100"
              y="58"
              textAnchor="middle"
              fill="white"
              fontSize="11"
              fontWeight="500"
              pointerEvents="none"
            >
              Tip
            </text>

            {/* Left side region */}
            <path
              d="M45 85 C40 85 30 110 27 145 C24 175 25 200 28 220 C32 195 35 165 38 135 C40 115 42 95 45 85Z"
              fill={getRegionColor(analysis.organMapping.sides.significance)}
              fillOpacity={activeRegion === "sides" ? 0.6 : 0.25}
              stroke={getRegionColor(analysis.organMapping.sides.significance)}
              strokeWidth={activeRegion === "sides" ? 2 : 1}
              className="tongue-region"
              onMouseEnter={() => setActiveRegion("sides")}
              onMouseLeave={() => setActiveRegion(null)}
              onClick={() =>
                setActiveRegion(activeRegion === "sides" ? null : "sides")
              }
            />

            {/* Right side region */}
            <path
              d="M155 85 C160 85 170 110 173 145 C176 175 175 200 172 220 C168 195 165 165 162 135 C160 115 158 95 155 85Z"
              fill={getRegionColor(analysis.organMapping.sides.significance)}
              fillOpacity={activeRegion === "sides" ? 0.6 : 0.25}
              stroke={getRegionColor(analysis.organMapping.sides.significance)}
              strokeWidth={activeRegion === "sides" ? 2 : 1}
              className="tongue-region"
              onMouseEnter={() => setActiveRegion("sides")}
              onMouseLeave={() => setActiveRegion(null)}
              onClick={() =>
                setActiveRegion(activeRegion === "sides" ? null : "sides")
              }
            />
            <text
              x="22"
              y="155"
              textAnchor="middle"
              fill="white"
              fontSize="9"
              fontWeight="500"
              transform="rotate(-90 22 155)"
              pointerEvents="none"
            >
              Sides
            </text>
            <text
              x="178"
              y="155"
              textAnchor="middle"
              fill="white"
              fontSize="9"
              fontWeight="500"
              transform="rotate(90 178 155)"
              pointerEvents="none"
            >
              Sides
            </text>

            {/* Center region */}
            <path
              d="M100 95 C135 95 148 100 150 115 C152 140 150 170 148 190 C145 195 130 200 100 200 C70 200 55 195 52 190 C50 170 48 140 50 115 C52 100 65 95 100 95Z"
              fill={getRegionColor(
                analysis.organMapping.center.significance
              )}
              fillOpacity={activeRegion === "center" ? 0.6 : 0.25}
              stroke={getRegionColor(
                analysis.organMapping.center.significance
              )}
              strokeWidth={activeRegion === "center" ? 2 : 1}
              className="tongue-region"
              onMouseEnter={() => setActiveRegion("center")}
              onMouseLeave={() => setActiveRegion(null)}
              onClick={() =>
                setActiveRegion(activeRegion === "center" ? null : "center")
              }
            />
            <text
              x="100"
              y="152"
              textAnchor="middle"
              fill="white"
              fontSize="11"
              fontWeight="500"
              pointerEvents="none"
            >
              Center
            </text>

            {/* Root region */}
            <path
              d="M100 210 C130 210 145 215 150 220 C155 235 150 255 140 270 C130 282 118 290 100 290 C82 290 70 282 60 270 C50 255 45 235 50 220 C55 215 70 210 100 210Z"
              fill={getRegionColor(analysis.organMapping.root.significance)}
              fillOpacity={activeRegion === "root" ? 0.6 : 0.25}
              stroke={getRegionColor(analysis.organMapping.root.significance)}
              strokeWidth={activeRegion === "root" ? 2 : 1}
              className="tongue-region"
              onMouseEnter={() => setActiveRegion("root")}
              onMouseLeave={() => setActiveRegion(null)}
              onClick={() =>
                setActiveRegion(activeRegion === "root" ? null : "root")
              }
            />
            <text
              x="100"
              y="255"
              textAnchor="middle"
              fill="white"
              fontSize="11"
              fontWeight="500"
              pointerEvents="none"
            >
              Root
            </text>
          </svg>
        </div>

        {/* Region Details */}
        <div className="flex-1 w-full">
          {activeData && activeInfo ? (
            <div className="bg-tcm-bg rounded-xl p-4 space-y-3">
              <div className="flex items-center gap-2">
                <h4 className="font-semibold text-tcm-accent">
                  {activeInfo.label}
                </h4>
                <span className="text-sm text-tcm-text-dim">
                  {activeInfo.chineseName}
                </span>
              </div>
              <div>
                <div className="text-xs font-medium text-tcm-muted uppercase tracking-wider mb-1">
                  Organs
                </div>
                <p className="text-sm">{activeData.organs}</p>
              </div>
              <div>
                <div className="text-xs font-medium text-tcm-muted uppercase tracking-wider mb-1">
                  Findings
                </div>
                <p className="text-sm">{activeData.findings}</p>
              </div>
              <div>
                <div className="text-xs font-medium text-tcm-muted uppercase tracking-wider mb-1">
                  Significance
                </div>
                <p className="text-sm">{activeData.significance}</p>
              </div>
              <div>
                <div className="text-xs font-medium text-tcm-muted uppercase tracking-wider mb-1">
                  Related Meridians
                </div>
                <div className="flex flex-wrap gap-2 mt-1">
                  {activeInfo.meridians.map((m) => (
                    <span
                      key={m}
                      className="text-xs bg-tcm-surface px-2 py-1 rounded-lg"
                    >
                      {m}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {regions.map(({ key, data }) => (
                <button
                  key={key}
                  onClick={() => setActiveRegion(key)}
                  className="w-full text-left bg-tcm-bg rounded-xl p-3 hover:bg-tcm-border/30 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-medium text-sm">
                        {TONGUE_REGIONS[key].label}
                      </span>
                      <span className="text-tcm-text-dim text-xs ml-2">
                        {data.organs}
                      </span>
                    </div>
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{
                        backgroundColor: getRegionColor(data.significance),
                      }}
                    />
                  </div>
                  <p className="text-xs text-tcm-text-dim mt-1 truncate">
                    {data.findings}
                  </p>
                </button>
              ))}
              <p className="text-xs text-tcm-muted text-center mt-2">
                Click a region or hover on the diagram for details
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
