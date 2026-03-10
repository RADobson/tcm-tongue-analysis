import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { analyzeTongueImage } from "@/lib/openai";

export async function POST(request: Request) {
  try {
    const { analysisId, imageUrl } = await request.json();

    if (!analysisId || !imageUrl) {
      return NextResponse.json(
        { error: "Missing analysisId or imageUrl" },
        { status: 400 }
      );
    }

    const supabase = createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Verify the analysis belongs to the user
    const { data: analysis } = await supabase
      .from("analyses")
      .select("id")
      .eq("id", analysisId)
      .eq("practitioner_id", user.id)
      .single();

    if (!analysis) {
      return NextResponse.json(
        { error: "Analysis not found" },
        { status: 404 }
      );
    }

    // Run AI analysis
    const analysisData = await analyzeTongueImage(imageUrl);

    // Update the analysis record
    const { error: updateError } = await supabase
      .from("analyses")
      .update({
        analysis_data: analysisData,
        status: "completed",
      })
      .eq("id", analysisId);

    if (updateError) {
      throw updateError;
    }

    return NextResponse.json({ success: true, data: analysisData });
  } catch (error) {
    console.error("Analysis error:", error);

    // Try to update status to failed
    try {
      const { analysisId } = await request.clone().json();
      if (analysisId) {
        const supabase = createClient();
        await supabase
          .from("analyses")
          .update({
            status: "failed",
            error_message:
              error instanceof Error ? error.message : "Analysis failed",
          })
          .eq("id", analysisId);
      }
    } catch {
      // Ignore cleanup errors
    }

    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 }
    );
  }
}
