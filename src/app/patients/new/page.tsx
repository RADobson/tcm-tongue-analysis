"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function NewPatientPage() {
  const [formData, setFormData] = useState({
    full_name: "",
    date_of_birth: "",
    gender: "",
    phone: "",
    email: "",
    medical_history: "",
    current_medications: "",
    allergies: "",
    notes: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  function updateField(field: string, value: string) {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setError("Not authenticated");
      setLoading(false);
      return;
    }

    const { data, error: insertError } = await supabase
      .from("patients")
      .insert({
        practitioner_id: user.id,
        full_name: formData.full_name,
        date_of_birth: formData.date_of_birth || null,
        gender: formData.gender || null,
        phone: formData.phone || null,
        email: formData.email || null,
        medical_history: formData.medical_history || null,
        current_medications: formData.current_medications || null,
        allergies: formData.allergies || null,
        notes: formData.notes || null,
      })
      .select()
      .single();

    if (insertError) {
      setError(insertError.message);
      setLoading(false);
      return;
    }

    router.push(`/patients/${data.id}`);
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <Link
          href="/patients"
          className="text-tcm-text-dim hover:text-tcm-text text-sm flex items-center gap-1"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Patients
        </Link>
      </div>

      <h1 className="text-2xl font-bold mb-6">Add New Patient</h1>

      <form onSubmit={handleSubmit} className="card space-y-5">
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-red-400 text-sm">
            {error}
          </div>
        )}

        <div>
          <label htmlFor="full_name" className="label">
            Full Name *
          </label>
          <input
            id="full_name"
            type="text"
            value={formData.full_name}
            onChange={(e) => updateField("full_name", e.target.value)}
            className="input-field"
            placeholder="Patient's full name"
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="date_of_birth" className="label">
              Date of Birth
            </label>
            <input
              id="date_of_birth"
              type="date"
              value={formData.date_of_birth}
              onChange={(e) => updateField("date_of_birth", e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label htmlFor="gender" className="label">
              Gender
            </label>
            <select
              id="gender"
              value={formData.gender}
              onChange={(e) => updateField("gender", e.target.value)}
              className="input-field"
            >
              <option value="">Select</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="phone" className="label">
              Phone
            </label>
            <input
              id="phone"
              type="tel"
              value={formData.phone}
              onChange={(e) => updateField("phone", e.target.value)}
              className="input-field"
              placeholder="+1 (555) 000-0000"
            />
          </div>
          <div>
            <label htmlFor="email" className="label">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => updateField("email", e.target.value)}
              className="input-field"
              placeholder="patient@email.com"
            />
          </div>
        </div>

        <div>
          <label htmlFor="medical_history" className="label">
            Medical History
          </label>
          <textarea
            id="medical_history"
            value={formData.medical_history}
            onChange={(e) => updateField("medical_history", e.target.value)}
            className="input-field min-h-[100px]"
            placeholder="Relevant medical history, previous diagnoses, surgical history..."
          />
        </div>

        <div>
          <label htmlFor="current_medications" className="label">
            Current Medications
          </label>
          <textarea
            id="current_medications"
            value={formData.current_medications}
            onChange={(e) => updateField("current_medications", e.target.value)}
            className="input-field min-h-[80px]"
            placeholder="List current medications and supplements..."
          />
        </div>

        <div>
          <label htmlFor="allergies" className="label">
            Allergies
          </label>
          <input
            id="allergies"
            type="text"
            value={formData.allergies}
            onChange={(e) => updateField("allergies", e.target.value)}
            className="input-field"
            placeholder="Known allergies"
          />
        </div>

        <div>
          <label htmlFor="notes" className="label">
            Additional Notes
          </label>
          <textarea
            id="notes"
            value={formData.notes}
            onChange={(e) => updateField("notes", e.target.value)}
            className="input-field min-h-[80px]"
            placeholder="Any additional notes about this patient..."
          />
        </div>

        <div className="flex gap-3 pt-2">
          <button type="submit" className="btn-primary flex-1" disabled={loading}>
            {loading ? "Adding Patient..." : "Add Patient"}
          </button>
          <Link href="/patients" className="btn-secondary">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
