import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { TongueAnalysis } from "@/types";
import { jsPDF } from "jspdf";
import { DISCLAIMER } from "@/lib/tcm";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const analysisId = searchParams.get("id");

  if (!analysisId) {
    return NextResponse.json({ error: "Missing analysis ID" }, { status: 400 });
  }

  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: analysis } = await supabase
    .from("analyses")
    .select("*, patients!inner(full_name, date_of_birth, gender)")
    .eq("id", analysisId)
    .eq("practitioner_id", user.id)
    .single();

  if (!analysis) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const { data: practitioner } = await supabase
    .from("practitioners")
    .select("full_name, clinic_name")
    .eq("id", user.id)
    .single();

  const analysisData = analysis.analysis_data as TongueAnalysis;
  const patient = analysis.patients as {
    full_name: string;
    date_of_birth: string;
    gender: string;
  };

  // Generate PDF
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  let y = 20;

  // Title
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.text("TCM Tongue Analysis Report", pageWidth / 2, y, {
    align: "center",
  });
  y += 12;

  // Patient info
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(`Patient: ${patient.full_name}`, 20, y);
  y += 6;
  if (patient.gender) {
    doc.text(`Gender: ${patient.gender}`, 20, y);
    y += 6;
  }
  doc.text(
    `Date: ${new Date(analysis.created_at).toLocaleDateString()}`,
    20,
    y
  );
  y += 6;
  if (practitioner) {
    doc.text(`Practitioner: ${practitioner.full_name}`, 20, y);
    y += 6;
    if (practitioner.clinic_name) {
      doc.text(`Clinic: ${practitioner.clinic_name}`, 20, y);
      y += 6;
    }
  }

  y += 6;
  doc.setDrawColor(200);
  doc.line(20, y, pageWidth - 20, y);
  y += 10;

  // Summary
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("Diagnostic Summary", 20, y);
  y += 7;
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  const summaryLines = doc.splitTextToSize(analysisData.summary, pageWidth - 40);
  doc.text(summaryLines, 20, y);
  y += summaryLines.length * 5 + 8;

  // Body Color
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("Tongue Body Color", 20, y);
  y += 7;
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text(
    `Primary: ${analysisData.bodyColor.primary} (${analysisData.bodyColor.tcmTerm})`,
    20,
    y
  );
  y += 10;

  // Shape
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("Tongue Shape", 20, y);
  y += 7;
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text(`Size: ${analysisData.shape.size}`, 20, y);
  y += 5;
  doc.text(`Texture: ${analysisData.shape.texture}`, 20, y);
  y += 5;
  if (analysisData.shape.features.length > 0) {
    doc.text(`Features: ${analysisData.shape.features.join(", ")}`, 20, y);
    y += 5;
  }
  y += 5;

  // Coating
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("Tongue Coating", 20, y);
  y += 7;
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text(
    `Color: ${analysisData.coating.color} | Thickness: ${analysisData.coating.thickness} | Quality: ${analysisData.coating.quality}`,
    20,
    y
  );
  y += 10;

  // Moisture
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("Moisture", 20, y);
  y += 7;
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text(
    `${analysisData.moisture.level} (${analysisData.moisture.tcmTerm})`,
    20,
    y
  );
  y += 10;

  // Patterns - check if need new page
  if (y > 230) {
    doc.addPage();
    y = 20;
  }

  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("Pattern Identification (Bian Zheng)", 20, y);
  y += 7;

  for (const pattern of analysisData.patterns) {
    if (y > 260) {
      doc.addPage();
      y = 20;
    }
    doc.setFontSize(9);
    doc.setFont("helvetica", "bold");
    doc.text(
      `${pattern.name} (${pattern.chineseName}) - Confidence: ${pattern.confidence}`,
      20,
      y
    );
    y += 5;
    doc.setFont("helvetica", "normal");
    const descLines = doc.splitTextToSize(pattern.description, pageWidth - 40);
    doc.text(descLines, 20, y);
    y += descLines.length * 4 + 4;
  }

  // Red flags
  if (analysisData.redFlags.length > 0) {
    if (y > 250) {
      doc.addPage();
      y = 20;
    }
    y += 4;
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(200, 0, 0);
    doc.text("Red Flags", 20, y);
    doc.setTextColor(0, 0, 0);
    y += 7;
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    for (const flag of analysisData.redFlags) {
      doc.text(`• ${flag}`, 20, y);
      y += 5;
    }
  }

  // Recommendations
  if (analysisData.recommendations.length > 0) {
    if (y > 250) {
      doc.addPage();
      y = 20;
    }
    y += 4;
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("Recommendations", 20, y);
    y += 7;
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    for (const rec of analysisData.recommendations) {
      const recLines = doc.splitTextToSize(`• ${rec}`, pageWidth - 40);
      doc.text(recLines, 20, y);
      y += recLines.length * 4 + 2;
    }
  }

  // Disclaimer
  if (y > 240) {
    doc.addPage();
    y = 20;
  }
  y += 8;
  doc.setDrawColor(200);
  doc.line(20, y, pageWidth - 20, y);
  y += 8;
  doc.setFontSize(7);
  doc.setTextColor(128, 128, 128);
  const disclaimerLines = doc.splitTextToSize(DISCLAIMER, pageWidth - 40);
  doc.text(disclaimerLines, 20, y);

  const pdfBuffer = doc.output("arraybuffer");

  return new NextResponse(pdfBuffer, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="tongue-analysis-${analysisId.slice(0, 8)}.pdf"`,
    },
  });
}
