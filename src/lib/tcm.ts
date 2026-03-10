export const TONGUE_REGIONS = {
  tip: {
    label: "Tip",
    chineseName: "舌尖",
    organs: ["Heart (心)", "Lung (肺)"],
    meridians: ["Heart Meridian (手少阴心经)", "Lung Meridian (手太阴肺经)"],
  },
  center: {
    label: "Center",
    chineseName: "舌中",
    organs: ["Spleen (脾)", "Stomach (胃)"],
    meridians: [
      "Spleen Meridian (足太阴脾经)",
      "Stomach Meridian (足阳明胃经)",
    ],
  },
  sides: {
    label: "Sides",
    chineseName: "舌边",
    organs: ["Liver (肝)", "Gallbladder (胆)"],
    meridians: [
      "Liver Meridian (足厥阴肝经)",
      "Gallbladder Meridian (足少阳胆经)",
    ],
  },
  root: {
    label: "Root",
    chineseName: "舌根",
    organs: ["Kidney (肾)", "Bladder (膀胱)", "Intestines (肠)"],
    meridians: [
      "Kidney Meridian (足少阴肾经)",
      "Bladder Meridian (足太阳膀胱经)",
    ],
  },
} as const;

export const BODY_COLORS: Record<
  string,
  { hex: string; meaning: string; pattern: string }
> = {
  Pale: {
    hex: "#F5D5C8",
    meaning: "Qi and/or Blood deficiency, Yang deficiency",
    pattern: "Qi Deficiency (气虚) or Yang Deficiency (阳虚)",
  },
  Pink: {
    hex: "#E8A0A0",
    meaning: "Normal, healthy tongue color",
    pattern: "Normal (正常)",
  },
  Red: {
    hex: "#D94040",
    meaning: "Heat pattern, Yin deficiency",
    pattern: "Heat (热证) or Yin Deficiency (阴虚)",
  },
  "Deep Red": {
    hex: "#A01030",
    meaning: "Extreme Heat, Yin severely damaged",
    pattern: "Extreme Heat (热极) or Ying/Blood Level Heat",
  },
  Purple: {
    hex: "#8B4080",
    meaning: "Blood stasis, Qi stagnation",
    pattern: "Blood Stasis (血瘀)",
  },
  "Blue-Purple": {
    hex: "#6040A0",
    meaning: "Blood stasis with Cold, severe stagnation",
    pattern: "Cold Blood Stasis (寒凝血瘀)",
  },
};

export const COATING_COLORS: Record<string, { hex: string; meaning: string }> =
  {
    White: { hex: "#F0F0F0", meaning: "Cold pattern or normal" },
    Yellow: { hex: "#E8D060", meaning: "Heat pattern" },
    Grey: { hex: "#909090", meaning: "Internal Heat or Cold-Damp" },
    Black: { hex: "#404040", meaning: "Extreme Heat or Cold" },
  };

export const CONFIDENCE_COLORS = {
  high: "#22C55E",
  medium: "#EAB308",
  low: "#EF4444",
} as const;

export const PATTERNS_INFO: Record<
  string,
  { description: string; keyIndicators: string[] }
> = {
  "Qi Deficiency": {
    description:
      "Insufficient Qi to perform normal physiological functions. Common in chronic fatigue, weak digestion, and immune deficiency.",
    keyIndicators: [
      "Pale tongue body",
      "Teeth marks on edges",
      "Thin white coating",
      "Swollen tongue",
    ],
  },
  "Blood Stasis": {
    description:
      "Blood is not flowing smoothly through the vessels. Associated with pain, masses, and dark complexion.",
    keyIndicators: [
      "Purple or dark tongue body",
      "Dark spots on tongue",
      "Distended sublingual veins",
      "Purple sublingual veins",
    ],
  },
  "Yin Deficiency": {
    description:
      "Insufficient Yin to balance Yang, leading to relative Heat. Common in chronic illness, aging, and overwork.",
    keyIndicators: [
      "Red tongue body",
      "Little or no coating",
      "Cracks on tongue surface",
      "Dry tongue",
    ],
  },
  "Yang Deficiency": {
    description:
      "Insufficient Yang to warm and activate the body. Associated with cold sensations, edema, and loose stools.",
    keyIndicators: [
      "Pale, swollen tongue",
      "Wet/moist coating",
      "Teeth marks",
      "White slippery coating",
    ],
  },
  "Damp-Heat": {
    description:
      "Combination of Dampness and Heat pathogens. Common in infections, inflammation, and digestive disorders.",
    keyIndicators: [
      "Red tongue body",
      "Yellow greasy coating",
      "Swollen tongue",
      "Sticky coating",
    ],
  },
  "Phlegm-Dampness": {
    description:
      "Accumulation of Phlegm and Dampness in the body. Associated with obesity, mucus, and foggy thinking.",
    keyIndicators: [
      "Swollen tongue with teeth marks",
      "Thick greasy white coating",
      "Slippery tongue surface",
      "Pale tongue",
    ],
  },
  "Liver Qi Stagnation": {
    description:
      "Liver Qi is not flowing smoothly, causing emotional and digestive disturbances.",
    keyIndicators: [
      "Red tongue edges",
      "Purple/dusky tongue edges",
      "Thin yellow coating on sides",
      "Slightly purple tongue body",
    ],
  },
};

export const DISCLAIMER =
  "This AI-assisted tongue analysis is intended as a clinical decision support tool for qualified Traditional Chinese Medicine practitioners. It does not constitute a medical diagnosis and should not replace comprehensive clinical assessment including pulse diagnosis (脉诊 mài zhěn), inquiry (问诊 wèn zhěn), inspection (望诊 wàng zhěn), and palpation (切诊 qiè zhěn). Always correlate tongue findings with the complete Four Examinations (四诊 sì zhěn) and the patient's full clinical picture.";
