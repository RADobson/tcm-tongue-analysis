import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { format } from "date-fns";

export default async function PatientsPage() {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: patients } = await supabase
    .from("patients")
    .select("*")
    .eq("practitioner_id", user?.id)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Patients</h1>
          <p className="text-tcm-text-dim mt-1">
            Manage your patients and their tongue analyses
          </p>
        </div>
        <Link href="/patients/new" className="btn-primary">
          Add Patient
        </Link>
      </div>

      {patients && patients.length > 0 ? (
        <div className="grid gap-4">
          {patients.map((patient) => (
            <Link
              key={patient.id}
              href={`/patients/${patient.id}`}
              className="card hover:border-tcm-accent/30 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-lg">
                    {patient.full_name}
                  </h3>
                  <div className="flex items-center gap-4 mt-1 text-sm text-tcm-text-dim">
                    {patient.gender && <span>{patient.gender}</span>}
                    {patient.date_of_birth && (
                      <span>
                        DOB:{" "}
                        {format(
                          new Date(patient.date_of_birth),
                          "MMM d, yyyy"
                        )}
                      </span>
                    )}
                    {patient.phone && <span>{patient.phone}</span>}
                  </div>
                </div>
                <svg
                  className="w-5 h-5 text-tcm-muted"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="card text-center py-16">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-tcm-accent/10 mb-4">
            <svg
              className="w-8 h-8 text-tcm-accent"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-semibold">No patients yet</h3>
          <p className="text-tcm-text-dim mt-2">
            Add your first patient to begin tongue analysis
          </p>
          <Link
            href="/patients/new"
            className="inline-block mt-4 btn-primary"
          >
            Add Patient
          </Link>
        </div>
      )}
    </div>
  );
}
