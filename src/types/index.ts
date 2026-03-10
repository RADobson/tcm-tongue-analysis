export interface Practitioner {
  id: string;
  full_name: string;
  email: string;
  clinic_name: string | null;
  credentials: string | null;
  created_at: string;
  updated_at: string;
}

export interface Patient {
  id: string;
  practitioner_id: string;
  full_name: string;
  date_of_birth: string | null;
  gender: string | null;
  phone: string | null;
  email: string | null;
  medical_history: string | null;
  current_medications: string | null;
  allergies: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Analysis {
  id: string;
  patient_id: string;
  practitioner_id: string;
  image_url: string;
  image_path: string;
  analysis_data: TongueAnalysis | null;
  status: "uploading" | "analyzing" | "completed" | "failed";
  error_message: string | null;
  created_at: string;
  updated_at: string;
}

export interface ClinicalNote {
  id: string;
  analysis_id: string;
  practitioner_id: string;
  content: string;
  created_at: string;
  updated_at: string;
}

export interface TongueAnalysis {
  bodyColor: {
    primary: string;
    variations: string[];
    tcmTerm: string;
    pinyinTerm: string;
  };
  shape: {
    size: string;
    texture: string;
    features: string[];
    tcmTerms: string[];
  };
  coating: {
    color: string;
    thickness: string;
    quality: string;
    distribution: {
      tip: string;
      center: string;
      sides: string;
      root: string;
    };
    tcmTerms: string[];
  };
  moisture: {
    level: string;
    tcmTerm: string;
  };
  sublingualVeins: {
    visible: boolean;
    description: string;
    significance: string;
  };
  organMapping: {
    tip: OrganRegion;
    center: OrganRegion;
    sides: OrganRegion;
    root: OrganRegion;
  };
  patterns: TCMPattern[];
  redFlags: string[];
  summary: string;
  recommendations: string[];
}

export interface OrganRegion {
  organs: string;
  findings: string;
  significance: string;
}

export interface TCMPattern {
  name: string;
  chineseName: string;
  pinyinName: string;
  confidence: "high" | "medium" | "low";
  supportingEvidence: string[];
  description: string;
}

export type TongueRegion = "tip" | "center" | "sides" | "root";
