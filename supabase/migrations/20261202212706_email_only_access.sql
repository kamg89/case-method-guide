-- Email-only access is opt-in for a cohort. No roster or response data changes.
-- The nullable legacy hash supports removing the now-unused class password.
alter table public.cg_class_access add column email_only boolean not null default false;
alter table public.cg_class_access alter column password_hash drop not null;
