-- Additive change for the dedicated Case Method Guide project only.
-- Existing cohorts, credentials, attempts and responses remain untouched.
create table public.cg_class_access (
 cohort_id uuid primary key references public.cg_cohorts(id) on delete cascade,
 password_hash text not null check (password_hash ~ '^pbkdf2_sha256\$600000\$[0-9a-f]{32}\$[0-9a-f]{64}$'),
 version uuid not null default gen_random_uuid(),
 updated_at timestamptz not null default now()
);
alter table public.cg_class_access enable row level security;
revoke all on public.cg_class_access from public, anon, authenticated;
grant select, insert, update, delete on public.cg_class_access to service_role;

-- A changed password invalidates shared-login sessions on their next request,
-- including sessions created concurrently with the password change.
alter table public.cg_sessions add column class_version uuid;
-- For class-login cohorts, external_id is the normalized roster email.
create index cg_learners_email_lookup_idx on public.cg_learners(external_id);
