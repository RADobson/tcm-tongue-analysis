import OpenAI from "openai";
import { TongueAnalysis } from "@/types";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const TCM_ANALYSIS_PROMPT = `You are an expert Traditional Chinese Medicine (TCM) tongue diagnostician with decades of clinical experience. Analyze this tongue photograph using the principles of TCM tongue diagnosis (shé zhěn 舌诊).

Provide a comprehensive analysis covering ALL of the following:

1. TONGUE BODY COLOR (shé sè 舌色):
   - Classify as: Pale (淡白), Light Red/Pink (淡红), Red (红), Deep Red/Crimson (绛), Purple (紫), Blue-Purple (青紫)
   - Note any color variations across regions

2. TONGUE SHAPE (shé xíng 舌形):
   - Size: Swollen (胖大), Thin (瘦薄), Normal (正常)
   - Texture: Stiff (强硬), Flaccid (萎软), Trembling (颤动), Normal (正常)
   - Features: Teeth marks (齿痕), Cracks/Fissures (裂纹), Thorns/Prickles (芒刺), Deviated (歪斜)

3. TONGUE COATING (shé tāi 舌苔):
   - Color: White (白), Yellow (黄), Grey (灰), Black (黑)
   - Thickness: Thin (薄), Thick (厚)
   - Quality: Moist (润), Dry (燥), Greasy/Sticky (腻), Peeled/Geographic (剥)
   - Distribution across tongue regions

4. TONGUE MOISTURE (shé jīn 舌津):
   - Classify as: Moist (润), Dry (燥), Slippery (滑), Sticky (黏)

5. SUBLINGUAL VEINS (shé xià mài luò 舌下脉络):
   - If visible: Color, distension, length, branching

6. REGIONAL ORGAN MAPPING (zàng fǔ qū yù 脏腑区域):
   - Tip (舌尖): Heart (心 xīn) and Lung (肺 fèi)
   - Center (舌中): Spleen (脾 pí) and Stomach (胃 wèi)
   - Sides (舌边): Liver (肝 gān) and Gallbladder (胆 dǎn)
   - Root (舌根): Kidney (肾 shèn), Bladder (膀胱 páng guāng), Intestines (肠 cháng)

7. PATTERN IDENTIFICATION (biàn zhèng 辨证):
   Identify likely TCM patterns such as:
   - Qi Deficiency (气虚), Blood Deficiency (血虚), Blood Stasis (血瘀)
   - Yin Deficiency (阴虚), Yang Deficiency (阳虚)
   - Damp-Heat (湿热), Phlegm-Dampness (痰湿)
   - Liver Qi Stagnation (肝气郁结)
   - Heart Fire (心火), Stomach Fire (胃火)
   - Cold-Dampness (寒湿), Toxic Heat (热毒)

8. RED FLAGS:
   - Note any findings that may require urgent medical attention
   - Signs of serious pathology

Return ONLY a valid JSON object (no markdown, no code fences) with this exact structure:
{
  "bodyColor": {
    "primary": "string - main color classification",
    "variations": ["string - regional color differences"],
    "tcmTerm": "string - Chinese character term",
    "pinyinTerm": "string - pinyin romanization"
  },
  "shape": {
    "size": "string - Swollen/Thin/Normal",
    "texture": "string - Stiff/Flaccid/Trembling/Normal",
    "features": ["string - observed features"],
    "tcmTerms": ["string - Chinese terms for features"]
  },
  "coating": {
    "color": "string",
    "thickness": "string - Thin/Thick",
    "quality": "string - Moist/Dry/Greasy/Peeled",
    "distribution": {
      "tip": "string - coating at tip",
      "center": "string - coating at center",
      "sides": "string - coating at sides",
      "root": "string - coating at root"
    },
    "tcmTerms": ["string"]
  },
  "moisture": {
    "level": "string - Moist/Dry/Slippery/Sticky",
    "tcmTerm": "string"
  },
  "sublingualVeins": {
    "visible": true,
    "description": "string",
    "significance": "string - TCM meaning"
  },
  "organMapping": {
    "tip": { "organs": "Heart, Lung", "findings": "string", "significance": "string" },
    "center": { "organs": "Spleen, Stomach", "findings": "string", "significance": "string" },
    "sides": { "organs": "Liver, Gallbladder", "findings": "string", "significance": "string" },
    "root": { "organs": "Kidney, Bladder, Intestines", "findings": "string", "significance": "string" }
  },
  "patterns": [
    {
      "name": "string - English name",
      "chineseName": "string - Chinese characters",
      "pinyinName": "string - pinyin",
      "confidence": "high|medium|low",
      "supportingEvidence": ["string - observations that support this pattern"],
      "description": "string - clinical significance"
    }
  ],
  "redFlags": ["string - any urgent concerns"],
  "summary": "string - comprehensive diagnostic summary in 2-3 sentences",
  "recommendations": ["string - suggested follow-up or treatment considerations"]
}

IMPORTANT: Be thorough and precise. Include appropriate confidence levels. This is for clinical decision support — accuracy matters. If the image quality is poor or the tongue is not clearly visible, note this in your analysis.`;

export async function analyzeTongueImage(
  imageUrl: string
): Promise<TongueAnalysis> {
  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      {
        role: "user",
        content: [
          { type: "text", text: TCM_ANALYSIS_PROMPT },
          {
            type: "image_url",
            image_url: {
              url: imageUrl,
              detail: "high",
            },
          },
        ],
      },
    ],
    max_tokens: 4096,
    temperature: 0.2,
  });

  const content = response.choices[0]?.message?.content;
  if (!content) {
    throw new Error("No analysis response received from AI");
  }

  const cleaned = content
    .replace(/```json\s*/g, "")
    .replace(/```\s*/g, "")
    .trim();

  const analysis: TongueAnalysis = JSON.parse(cleaned);
  return analysis;
}
