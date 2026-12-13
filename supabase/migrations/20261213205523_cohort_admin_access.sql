-- Membership is per class. Only the database administrator can provision it.
create table public.cg_cohort_admins (
  instructor_id uuid not null references public.cg_credentials(id) on delete cascade,
  cohort_id uuid not null references public.cg_cohorts(id) on delete cascade,
  primary key (instructor_id, cohort_id)
);
create index cg_cohort_admins_cohort_idx on public.cg_cohort_admins(cohort_id);
alter table public.cg_cohort_admins enable row level security;
revoke all on public.cg_cohort_admins from public, anon, authenticated, service_role;
grant select on public.cg_cohort_admins to service_role;

-- Listing a class and opening an individual record use the same access check.
-- The function supplies the instructor ID from the authenticated session.
create view public.cg_instructor_cohorts with (security_invoker = true) as
select a.instructor_id, c.id, c.owner_id, c.name, c.deadline, c.created_at
from (
  select owner_id as instructor_id, id as cohort_id from public.cg_cohorts
  union
  select instructor_id, cohort_id from public.cg_cohort_admins
) a
join public.cg_cohorts c on c.id = a.cohort_id
join public.cg_credentials i on i.id = a.instructor_id
where i.role = 'instructor' and i.revoked_at is null;
revoke all on public.cg_instructor_cohorts from public, anon, authenticated, service_role;
grant select on public.cg_instructor_cohorts to service_role;
