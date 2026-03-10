-- TCM Tongue Analysis Database Schema

-- Enable UUID generation
create extension if not exists "uuid-ossp";

-- Enum for analysis status
create type analysis_status as enum ('uploading', 'analyzing', 'completed', 'failed');

-- Practitioners table (linked to Supabase auth.users)
create table practitioners (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  clinic_name text,
  credentials text,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- Patients table
create table patients (
  id uuid primary key default uuid_generate_v4(),
  practitioner_id uuid not null references practitioners(id) on delete cascade,
  full_name text not null,
  date_of_birth date,
  gender text,
  phone text,
  email text,
  medical_history text,
  current_medications text,
  allergies text,
  notes text,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- Tongue analyses table
create table analyses (
  id uuid primary key default uuid_generate_v4(),
  patient_id uuid not null references patients(id) on delete cascade,
  practitioner_id uuid not null references practitioners(id) on delete cascade,
  image_url text not null,
  image_path text not null,
  analysis_data jsonb,
  status analysis_status default 'uploading' not null,
  error_message text,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- Clinical notes attached to analyses
create table clinical_notes (
  id uuid primary key default uuid_generate_v4(),
  analysis_id uuid not null references analyses(id) on delete cascade,
  practitioner_id uuid not null references practitioners(id) on delete cascade,
  content text not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- Indexes
create index idx_patients_practitioner on patients(practitioner_id);
create index idx_analyses_patient on analyses(patient_id);
create index idx_analyses_practitioner on analyses(practitioner_id);
create index idx_analyses_created on analyses(created_at desc);
create index idx_clinical_notes_analysis on clinical_notes(analysis_id);

-- Updated_at trigger function
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger practitioners_updated_at before update on practitioners
  for each row execute function update_updated_at();
create trigger patients_updated_at before update on patients
  for each row execute function update_updated_at();
create trigger analyses_updated_at before update on analyses
  for each row execute function update_updated_at();
create trigger clinical_notes_updated_at before update on clinical_notes
  for each row execute function update_updated_at();

-- Row Level Security
alter table practitioners enable row level security;
alter table patients enable row level security;
alter table analyses enable row level security;
alter table clinical_notes enable row level security;

-- Practitioners: users can only access their own profile
create policy "Practitioners can view own profile"
  on practitioners for select using (auth.uid() = id);
create policy "Practitioners can update own profile"
  on practitioners for update using (auth.uid() = id);
create policy "Practitioners can insert own profile"
  on practitioners for insert with check (auth.uid() = id);

-- Patients: practitioners can only access their own patients
create policy "Practitioners can view own patients"
  on patients for select using (auth.uid() = practitioner_id);
create policy "Practitioners can insert own patients"
  on patients for insert with check (auth.uid() = practitioner_id);
create policy "Practitioners can update own patients"
  on patients for update using (auth.uid() = practitioner_id);
create policy "Practitioners can delete own patients"
  on patients for delete using (auth.uid() = practitioner_id);

-- Analyses: practitioners can only access their own analyses
create policy "Practitioners can view own analyses"
  on analyses for select using (auth.uid() = practitioner_id);
create policy "Practitioners can insert own analyses"
  on analyses for insert with check (auth.uid() = practitioner_id);
create policy "Practitioners can update own analyses"
  on analyses for update using (auth.uid() = practitioner_id);
create policy "Practitioners can delete own analyses"
  on analyses for delete using (auth.uid() = practitioner_id);

-- Clinical notes: practitioners can only access their own notes
create policy "Practitioners can view own notes"
  on clinical_notes for select using (auth.uid() = practitioner_id);
create policy "Practitioners can insert own notes"
  on clinical_notes for insert with check (auth.uid() = practitioner_id);
create policy "Practitioners can update own notes"
  on clinical_notes for update using (auth.uid() = practitioner_id);
create policy "Practitioners can delete own notes"
  on clinical_notes for delete using (auth.uid() = practitioner_id);

-- Storage bucket for tongue images
insert into storage.buckets (id, name, public)
values ('tongue-images', 'tongue-images', false);

-- Storage policies
create policy "Practitioners can upload tongue images"
  on storage.objects for insert
  with check (bucket_id = 'tongue-images' and auth.role() = 'authenticated');

create policy "Practitioners can view tongue images"
  on storage.objects for select
  using (bucket_id = 'tongue-images' and auth.role() = 'authenticated');

create policy "Practitioners can delete own tongue images"
  on storage.objects for delete
  using (bucket_id = 'tongue-images' and auth.role() = 'authenticated');
