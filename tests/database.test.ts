import {PGlite} from '@electric-sql/pglite';
import {beforeAll,afterAll,describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
let db:PGlite;let cohort:string;let learner:string;let attempt:string;let admin:string;
beforeAll(async()=>{db=new PGlite();await db.exec('create role anon; create role authenticated; create role service_role bypassrls;');await db.exec(readFileSync('supabase/migrations/20261024213014_case_guide.sql','utf8'));await db.exec(readFileSync('supabase/migrations/20261202211951_class_email_login.sql','utf8'));await db.exec(readFileSync('supabase/migrations/20261202212706_email_only_access.sql','utf8'));await db.exec(readFileSync('supabase/migrations/20261202222911_instructor_email_access.sql','utf8'));await db.exec(readFileSync('supabase/migrations/20261202225038_login_honor_and_password.sql','utf8'));admin=(await db.query<any>("insert into cg_credentials(role,token_hash) values('instructor','admin') returning id")).rows[0].id;cohort=(await db.query<any>("insert into cg_cohorts(owner_id,name) values($1,'Test') returning id",[admin])).rows[0].id;await db.query('select cg_import($1,$2)',[cohort,JSON.stringify([{student_id:'1',display_name:'Test Student',token_hash:'student'}])]);learner=(await db.query<any>('select id from cg_learners')).rows[0].id;attempt=(await db.query<any>("insert into cg_attempts(learner_id,lesson_version) values($1,'warby-2024-v1') returning id",[learner])).rows[0].id;},30000);
afterAll(async()=>await db.close());
describe('database invariants',()=>{
 it('atomically rejects stale saves and preserves checkpoint snapshots',async()=>{await db.query('select cg_save($1,0,$2,0,true,false)',[attempt,JSON.stringify({orientation:'evidence'})]);await expect(db.query('select cg_save($1,0,$2,0,false,false)',[attempt,'{}'])).rejects.toThrow('CONFLICT');expect((await db.query<any>('select count(*)::int as n from cg_revisions')).rows[0].n).toBe(1);});
 it('deduplicates overlapping activity intervals across tabs',async()=>{await db.query('select cg_tick($1,100,1,10000,8000)',[attempt]);await db.query('select cg_tick($1,100,2,15000,10000)',[attempt]);const r=(await db.query<any>('select * from cg_ticks')).rows[0];expect(r.visible_ms).toBe(15000);expect(r.active_ms).toBe(10000);expect(r.stage).toBe(1);});
 it('imports the roster transactionally',async()=>{await expect(db.query('select cg_import($1,$2)',[cohort,JSON.stringify([{student_id:'2',display_name:'Other',token_hash:'other'},{student_id:'1',display_name:'Duplicate',token_hash:'duplicate'}])])).rejects.toThrow();expect((await db.query<any>('select count(*)::int as n from cg_learners')).rows[0].n).toBe(1);});
 it('revokes existing codes and sessions during rotation',async()=>{const old=(await db.query<any>("select id from cg_credentials where token_hash='student'")).rows[0].id;await db.query("insert into cg_sessions values('session',$1,now()+interval '7 days',now())",[old]);await db.query('select cg_replace_code($1,$2)',[learner,'replacement']);expect((await db.query<any>('select count(*)::int as n from cg_sessions')).rows[0].n).toBe(0);expect((await db.query<any>('select revoked_at from cg_credentials where id=$1',[old])).rows[0].revoked_at).toBeTruthy();});
 it('blocks browser roles from both tables and privileged functions',async()=>{await db.exec('set role anon');await expect(db.query('select * from public.cg_class_access')).rejects.toThrow('permission denied');await expect(db.query('select * from public.cg_attempts')).rejects.toThrow('permission denied');await expect(db.query("select cg_rate_limit('x',0,2)")).rejects.toThrow('permission denied');await db.exec('reset role; set role authenticated');await expect(db.query('select * from public.cg_credentials')).rejects.toThrow('permission denied');await db.exec('reset role');});
 it('enables RLS on every application table',async()=>{const r=await db.query<any>("select relname,relrowsecurity from pg_class where relname like 'cg_%' and relkind='r'");expect(r.rows.length).toBe(12);expect(r.rows.every(x=>x.relrowsecurity)).toBe(true);});
 it('locks a completed attempt, preserves history on reopen, and cascades cohort deletion',async()=>{await db.query('select cg_save($1,1,$2,7,true,true)',[attempt,'{}']);await expect(db.query('select cg_save($1,2,$2,7,false,false)',[attempt,'{}'])).rejects.toThrow('COMPLETED');await db.query('select cg_reopen($1)',[attempt]);expect((await db.query<any>('select completed_at,revision from cg_attempts')).rows[0]).toMatchObject({completed_at:null,revision:3});await db.query('delete from cg_cohorts where id=$1',[cohort]);for(const table of ['cg_learners','cg_attempts','cg_revisions','cg_ticks','cg_sessions','cg_events'])expect((await db.query<any>(`select count(*)::int as n from ${table}`)).rows[0].n).toBe(0);});
});

it('denies direct access to acceptance records and their session-issuing function',async()=>{
 await db.exec('set role anon');
 await expect(db.query('select * from cg_login_agreements')).rejects.toThrow('permission denied');
 await expect(db.query("select cg_open_student_session('x',null,null,'version')")).rejects.toThrow('permission denied');
 await db.exec('reset role');
});
it('rolls back session issuance when an agreement cannot be recorded',async()=>{
 const c=(await db.query<any>("insert into cg_cohorts(owner_id,name) values($1,'Atomic agreement test') returning id",[admin])).rows[0].id;
 await db.query('select cg_import($1,$2)',[c,JSON.stringify([{student_id:'atomic',display_name:'Synthetic atomic test',token_hash:'atomic'}])]);
 const id=(await db.query<any>("select id from cg_credentials where token_hash='atomic'")).rows[0].id;
 await expect(db.query("select cg_open_student_session('failed-session',$1,null,'')",[id])).rejects.toThrow();
 expect((await db.query<any>("select count(*)::int as n from cg_sessions where token_hash='failed-session'")).rows[0].n).toBe(0);
 await db.query('delete from cg_cohorts where id=$1',[c]);
});
