-- Additive, guide-only changes. Do not reset records or alter other apps.
alter table public.cg_credentials add column password_hash text;
alter table public.cg_credentials add constraint cg_admin_password_only check (
 password_hash is null or (role='instructor' and login_email is not null and password_hash ~ '^pbkdf2_sha256\$600000\$[0-9a-f]{32}\$[0-9a-f]{64}$')
);
alter table public.cg_sessions add column terms_version text;
create table public.cg_login_agreements (
 id uuid primary key default gen_random_uuid(),
 learner_id uuid not null references public.cg_learners(id) on delete cascade,
 terms_version text not null check (char_length(terms_version) between 1 and 80),
 accepted_at timestamptz not null default now()
);
create index cg_login_agreements_learner_time_idx on public.cg_login_agreements(learner_id,accepted_at desc);
alter table public.cg_login_agreements enable row level security;
revoke all on public.cg_login_agreements from public,anon,authenticated;
grant select,insert,delete on public.cg_login_agreements to service_role;

-- Issue the student session and record acceptance in one transaction.
create function public.cg_open_student_session(p_hash text,p_credential uuid,p_class_version uuid,p_terms_version text)
returns void language plpgsql security invoker set search_path='' as $$
declare learner uuid;
begin
 select learner_id into learner from public.cg_credentials where id=p_credential and role='student' and revoked_at is null for share;
 if learner is null then raise exception 'Student credential not active'; end if;
 insert into public.cg_sessions(token_hash,credential_id,class_version,terms_version,expires_at)
 values(p_hash,p_credential,p_class_version,p_terms_version,now()+interval '7 days');
 insert into public.cg_login_agreements(learner_id,terms_version) values(learner,p_terms_version);
end $$;
revoke all on function public.cg_open_student_session(text,uuid,uuid,text) from public,anon,authenticated;
grant execute on function public.cg_open_student_session(text,uuid,uuid,text) to service_role;
