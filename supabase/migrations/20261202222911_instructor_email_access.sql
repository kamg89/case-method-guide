-- Additive change inside the dedicated Case Method Guide database.
-- Existing credential IDs, code hashes, sessions, and cohort ownership stay intact.
alter table public.cg_credentials add column login_email text;
alter table public.cg_credentials add constraint cg_instructor_email_only check (
 login_email is null or (
  role = 'instructor' and login_email = lower(btrim(login_email))
  and char_length(login_email) <= 80
  and login_email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
 )
);
create unique index cg_instructor_login_email_idx on public.cg_credentials(login_email) where login_email is not null;
-- cg_credentials already has RLS and no anon/authenticated grants. No new grants.
