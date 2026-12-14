import {TERMS_VERSION} from '../shared/login-terms';
import {passwordHash} from '../supabase/functions/case-guide/password';
import {PGlite} from '@electric-sql/pglite';
import {beforeAll,afterAll,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {makeHandler,hash} from '../supabase/functions/case-guide/handler';
import {lessonFor} from '../shared/versions';
import {LESSON_VERSION} from '../shared/lesson';
import {fullAnswers} from './fixtures';
// A Postgres-backed adapter for the query subset used by the Edge Function.
// The production smoke test separately verifies actual Supabase/PostgREST behavior.
let pg:PGlite,handler:(r:Request)=>Promise<Response>,teacher:string,student:string,secondTeacher:string,cohort:string,learner:string;
class Query{
 op='select';fields='*';values:any=null;filters:{k:string;v:any;op:string}[]=[];singleMode=false;optional=false;options:any={};conflict:any={};sorts:string[]=[];rangeValue:number[]=[];
 constructor(public table:string){}
 select(fields='*',options={}){this.fields=fields;this.options=options;return this;}
 insert(v:any){this.op='insert';this.values=v;return this;}
 upsert(v:any,options={}){this.op='upsert';this.values=v;this.conflict=options;return this;}
 update(v:any){this.op='update';this.values=v;return this;}
 delete(){this.op='delete';return this;}
 eq(k:string,v:any){this.filters.push({k,v,op:'='});return this;}
 is(k:string,v:any){this.filters.push({k,v,op:'is'});return this;}
 lt(k:string,v:any){this.filters.push({k,v,op:'<'});return this;}
 in(k:string,v:any){this.filters.push({k,v,op:'in'});return this;}
 single(){this.singleMode=true;return this;}
 maybeSingle(){this.singleMode=true;this.optional=true;return this;}
 order(k:string,o:any={}){this.sorts.push(`"${k}" ${o.ascending===false?'desc':'asc'}`);return this;}
 limit(n:number){this.rangeValue=[0,n-1];return this;}
 range(a:number,b:number){this.rangeValue=[a,b];return this;}
 then(resolve:any,reject:any){return this.exec().then(resolve,reject);}
 async exec(){try{const args:any[]=[];const param=(v:any)=>{args.push(v);return '$'+args.length;};const columns=(v:any)=>Object.keys(v).map(k=>'"'+k+'"').join(',');let sql='';
 if(this.op==='insert'||this.op==='upsert'){const ks=Object.keys(this.values);sql=`insert into ${this.table} (${columns(this.values)}) values (${ks.map(k=>param(this.values[k])).join(',')})`;if(this.op==='upsert'){sql+=` on conflict (${this.conflict.onConflict||'id'}) `+(this.conflict.ignoreDuplicates?'do nothing':'do update set '+ks.map(k=>`"${k}"=excluded."${k}"`).join(','));}}
 else if(this.op==='update')sql=`update ${this.table} set `+Object.keys(this.values).map(k=>`"${k}"=${param(this.values[k])}`).join(',');
 else if(this.op==='delete')sql=`delete from ${this.table}`;
 else sql=`select ${this.options.count?'count(*)::int as count':this.fields} from ${this.table}`;
 if(this.filters.length)sql+=' where '+this.filters.map(f=>f.op==='is'?`"${f.k}" is null`:f.op==='in'?`"${f.k}" = any(${param(f.v)})`:`"${f.k}" ${f.op} ${param(f.v)}`).join(' and ');
 if(this.sorts.length)sql+=' order by '+this.sorts.join(',');if(this.rangeValue.length)sql+=` limit ${this.rangeValue[1]-this.rangeValue[0]+1} offset ${this.rangeValue[0]}`;
 if(this.op!=='select')sql+=' returning '+this.fields;const r=await pg.query<any>(sql,args);if(this.options.count)return{data:null,count:r.rows[0].count,error:null};if(this.singleMode&&!r.rows.length&&!this.optional)return{data:null,error:{message:'not found'}};return{data:this.singleMode?r.rows[0]||null:r.rows,error:null};}catch(e:any){return{data:null,error:{message:e.message,code:e.code}};}}
}
async function call(action:string,data:any={},token=''){const r=await handler(new Request('https://test/functions/v1/case-guide',{method:'POST',headers:{'Content-Type':'application/json','x-case-session':token,origin:'http://127.0.0.1:4173'},body:JSON.stringify({action,...(['emailLogin','login'].includes(action)?{termsAccepted:true,termsVersion:TERMS_VERSION}:{}),...(action==='save'?{lessonVersion:LESSON_VERSION}:{}),...data})}));return{status:r.status,body:await r.json()};}
beforeAll(async()=>{pg=new PGlite();await pg.exec('create role anon;create role authenticated;create role service_role bypassrls;');await pg.exec(readFileSync('supabase/migrations/20261024213014_case_guide.sql','utf8'));await pg.exec(readFileSync('supabase/migrations/20261202211951_class_email_login.sql','utf8'));await pg.exec(readFileSync('supabase/migrations/20261202212706_email_only_access.sql','utf8'));await pg.exec(readFileSync('supabase/migrations/20261202222911_instructor_email_access.sql','utf8'));await pg.exec(readFileSync('supabase/migrations/20261202225038_login_honor_and_password.sql','utf8'));
 await pg.exec(readFileSync('supabase/migrations/20261213205523_cohort_admin_access.sql','utf8'));
 const db={from:(t:string)=>new Query(t),rpc:async(name:string,args:any)=>{try{const vals=Object.values(args);const r=await pg.query<any>(`select ${name}(${Object.keys(args).map((k,i)=>`${k} => $${i+1}`).join(',')}) as data`,vals.map(v=>v!==null&&typeof v==='object'?JSON.stringify(v):v));return{data:r.rows[0].data,error:null};}catch(e:any){return{data:null,error:{message:e.message,code:e.code}};}}};handler=makeHandler(db);
 for(const code of ['owner-test','owner-two'])await pg.query("insert into cg_credentials(role,token_hash) values('instructor',$1)",[await hash(code)]);
 teacher=(await call('login',{code:'owner-test'})).body.token;secondTeacher=(await call('login',{code:'owner-two'})).body.token;
 cohort=(await call('createCohort',{name:'Synthetic QA cohort'},teacher)).body.cohort.id;
 const imported=await call('importRoster',{cohortId:cohort,rows:[{student_id:'T1',display_name:'Synthetic Student'}]},teacher);expect(imported.status).toBe(200);
 const signedStudent=await call('login',{code:imported.body.codes[0].code});expect(signedStudent.status).toBe(200);student=signedStudent.body.token;
 learner=(await pg.query<any>('select id from cg_learners')).rows[0].id;
},30000);
afterAll(async()=>await pg.close());
it('limits a second admin to the assigned cohort and rechecks access on every request',async()=>{
 const admin=(await pg.query<any>('select id from cg_credentials where token_hash=$1',[await hash('owner-two')])).rows[0].id;
 const shared=(await call('createCohort',{name:'Shared class'},teacher)).body.cohort;
 await pg.query('insert into cg_cohort_admins(instructor_id,cohort_id) values($1,$2)',[admin,shared.id]);
 try {
  expect((await call('cohorts',{},secondTeacher)).body.cohorts).toEqual([{...shared,class_login:false}]);
  expect((await call('roster',{cohortId:shared.id},secondTeacher)).body.rows).toEqual([]);
  expect((await call('updateCohort',{cohortId:shared.id,name:'Renamed'},secondTeacher)).status).toBe(200);
  expect((await call('cohorts',{},teacher)).body.cohorts).toContainEqual({...shared,name:'Renamed',class_login:false});
  expect((await call('export',{cohortId:cohort,instructor_id:shared.owner_id},secondTeacher)).status).toBe(404);
  expect((await call('revokeCode',{learnerId:learner},secondTeacher)).status).toBe(404);
  expect((await call('roster',{cohortId:shared.id},student)).status).toBe(403);
  await pg.query('delete from cg_cohort_admins where instructor_id=$1 and cohort_id=$2',[admin,shared.id]);
  expect((await call('cohorts',{},secondTeacher)).body.cohorts).toEqual([]);
  expect((await call('roster',{cohortId:shared.id},secondTeacher)).status).toBe(404);
  expect((await call('roster',{cohortId:shared.id},teacher)).status).toBe(200);
 } finally {
  await pg.query('delete from cg_cohorts where id=$1',[shared.id]);
 }
});
it('keeps class permissions private and read-only for the application',async()=>{
 for(const role of ['anon','authenticated','service_role']){
  await pg.exec('set role '+role);
  try {
   for(const relation of ['cg_cohort_admins','cg_instructor_cohorts']){
    const read=pg.query('select * from '+relation);
    if(role==='service_role')await expect(read).resolves.toBeDefined();
    else await expect(read).rejects.toThrow('permission denied');
   }
   await expect(pg.query('delete from cg_cohort_admins where false')).rejects.toThrow('permission denied');
  } finally {await pg.exec('reset role');}
 }
});
it('requires authentication and rejects foreign origins',async()=>{expect((await call('cohorts')).status).toBe(401);const r=await handler(new Request('https://test',{method:'POST',headers:{origin:'https://attacker.example'},body:'{"action":"health"}'}));expect(r.status).toBe(403);});
it('isolates students and instructors from unauthorized records',async()=>{expect((await call('cohorts',{},student)).status).toBe(403);expect((await call('roster',{cohortId:cohort},secondTeacher)).status).toBe(404);expect((await call('replaceCode',{learnerId:learner},secondTeacher)).status).toBe(404);const r=await call('load',{},student);expect(r.body.attempt.learner_id).toBeUndefined();expect(r.body.name).toBe('Synthetic Student');});
it('authorizes the preview check only for instructors without creating learner activity',async()=>{
 const before=(await pg.query<any>('select (select count(*) from cg_attempts)::int as attempts, (select count(*) from cg_events)::int as events')).rows[0];
 expect((await call('cohorts',{},teacher)).status).toBe(200);
 expect((await call('cohorts',{role:'instructor',preview:true},student)).status).toBe(403);
 const after=(await pg.query<any>('select (select count(*) from cg_attempts)::int as attempts, (select count(*) from cg_events)::int as events')).rows[0];
 expect(after).toEqual(before);
});
it('does not let student requests opt out of required answers through preview flags',async()=>{
 const a=(await call('load',{},student)).body.attempt;
 for(const fields of [{stage:0,checkpoint:true},{stage:7,checkpoint:true,submit:true}]){
  const response=await call('save',{revision:a.revision,responses:{},...fields,preview:true,demo:true,role:'instructor'},student);
  expect(response.status).toBe(400);
 }
 expect((await call('load',{},student)).body.attempt.checkpoints).toEqual([]);
});
it('rejects skipping, stale saves, missing disclosure, and replay after completion',async()=>{let a=(await call('load',{},student)).body.attempt;const responses=fullAnswers();expect((await call('save',{revision:a.revision,responses,stage:7,checkpoint:true,submit:true},student)).status).toBe(400);
 for(let stage=0;stage<8;stage++){const stageResponses=stage===0?{privacy:responses.privacy}:stage===1?{privacy:responses.privacy,firstRead:responses.firstRead}:responses;const r=await call('save',{revision:a.revision,responses:stageResponses,stage,checkpoint:true},student);expect(r.status).toBe(200);a=r.body.attempt;if(stage===2)expect((await call('save',{revision:a.revision,responses:{...responses,initial:'digital'},stage},student)).status).toBe(400);}
 expect((await call('save',{revision:a.revision-1,responses,stage:7},student)).status).toBe(409);
 expect((await call('save',{revision:a.revision,responses:{...responses,aiUse:'used'},stage:7,submit:true},student)).status).toBe(400);
 const r=await call('save',{revision:a.revision,responses,stage:7,submit:true},student);expect(r.body.attempt.completed_at).toBeTruthy();
 expect((await call('save',{revision:r.body.attempt.revision,responses,stage:7},student)).status).toBe(409);
});
it('rejects stale clients without silently reinterpreting new attempts',async()=>{const r=await call('save',{lessonVersion:'warby-2024-v3',revision:0,responses:{},stage:0},student);expect(r.status).toBe(409);});
it('revocation invalidates an existing student session',async()=>{expect((await call('replaceCode',{learnerId:learner},teacher)).status).toBe(200);expect((await call('load',{},student)).status).toBe(401);});

it('resumes and completes a version 3 attempt with its original requirements',async()=>{
 const imported=await call('importRoster',{cohortId:cohort,rows:[{student_id:'LEGACY',display_name:'Legacy test'}]},teacher);
 const token=(await call('login',{code:imported.body.codes[0].code})).body.token;
 const started=(await call('load',{},token)).body.attempt;
 await pg.query("update cg_attempts set lesson_version='warby-2024-v3' where id=$1",[started.id]);
 let a=(await call('load',{},token)).body.attempt;
 const old=lessonFor('warby-2024-v3');const responses=fullAnswers();
 for(const fields of Object.values(old.required))for(const [key,min] of Object.entries(fields))if((responses[key]||'').trim().length<min)responses[key]='Evidence and a reason to check the assumption. '.repeat(Math.ceil(min/40));
 expect([0,1,2,3,4,5,6,7].flatMap(s=>old.validateStage(s,responses))).toEqual([]);
 for(let stage=0;stage<8;stage++){
  const saved=await call('save',{lessonVersion:undefined,revision:a.revision,responses,stage,checkpoint:true},token);
  expect(saved.status).toBe(200);a=saved.body.attempt;
 }
 const complete=await call('save',{lessonVersion:undefined,revision:a.revision,responses,stage:7,submit:true},token);
 expect(complete.status).toBe(200);expect(complete.body.attempt.lesson_version).toBe('warby-2024-v3');expect(complete.body.attempt.completed_at).toBeTruthy();
});

it('checks the active roster before showing the terms, without signing anyone in',async()=>{
 const email='roster.test+case@example.test';
 const unknown=await call('beginLogin',{email:'unlisted@example.test'});
 expect(unknown.status).toBe(401);
 expect(unknown.body).toEqual({error:expect.stringContaining('class roster')});
 expect((await call('emailLogin',{email:'unlisted@example.test'})).status).toBe(401);
 const cohortId=(await call('createCohort',{name:'Roster screening'},teacher)).body.cohort.id;
 const rows=[{student_id:email,display_name:'Sample student'}];
 expect((await call('importRoster',{cohortId,rows},teacher)).status).toBe(200);
 expect((await call('beginLogin',{email})).status).toBe(401);
 expect((await call('enableEmailAccess',{cohortId},teacher)).status).toBe(200);
 const start=await call('beginLogin',{email:' Roster.Test+Case@Example.Test '});
 expect(start.status).toBe(200);
 expect(start.body).toEqual({kind:'student'});
 const sessions=await pg.query(`select 1 from cg_sessions s join cg_credentials d on d.id=s.credential_id
  join cg_learners l on l.id=d.learner_id where l.cohort_id=$1`,[cohortId]);
 expect(sessions.rows).toHaveLength(0);
 const report=(await call('export',{cohortId},teacher)).body;
 expect(report.agreements).toHaveLength(0);
 expect(report.rows[0].attempt).toBeFalsy();
 const duplicate=(await call('createCohort',{name:'Duplicate roster test'},teacher)).body.cohort.id;
 await call('enableEmailAccess',{cohortId:duplicate},teacher);
 await call('importRoster',{cohortId:duplicate,rows},teacher);
 for(const action of ['beginLogin','emailLogin'])expect((await call(action,{email})).status).toBe(401);
});

it('uses roster emails alone, keeps records private after completion, and enforces revocation',async()=>{
 const classCohort=(await call('createCohort',{name:'Synthetic email cohort'},teacher)).body.cohort.id;
 expect((await call('enableEmailAccess',{cohortId:classCohort},secondTeacher)).status).toBe(404);
 expect((await call('enableEmailAccess',{cohortId:classCohort},teacher)).status).toBe(200);
 const imported=await call('importRoster',{cohortId:classCohort,rows:[{student_id:' Learner.One@example.test ',display_name:'Email One'},{student_id:'learner.two@example.test',display_name:'Email Two'}]},teacher);
 expect(imported.status).toBe(200);expect(imported.body.codes).toEqual([]);
 const settings=(await pg.query<any>('select * from cg_class_access where cohort_id=$1',[classCohort])).rows[0];
 expect(settings.email_only).toBe(true);expect(settings.password_hash).toBeNull();
 expect((await call('emailLogin',{email:'unknown@example.test'})).status).toBe(401);
 const login=await call('emailLogin',{email:' LEARNER.ONE@EXAMPLE.TEST '});expect(login.status).toBe(200);expect(login.body.role).toBe('student');const t=login.body.token;
 const second=(await call('emailLogin',{email:'learner.two@example.test'})).body.token;
 expect((await call('enableEmailAccess',{cohortId:classCohort},t)).status).toBe(403);
 let a=(await call('load',{},t)).body.attempt;const answers=fullAnswers();
 for(let stage=0;stage<8;stage++){const r=await call('save',{revision:a.revision,responses:answers,stage,checkpoint:true,submit:stage===7},t);expect(r.status).toBe(200);a=r.body.attempt;}
 expect(a.completed_at).toBeTruthy();expect(a.responses).toEqual({});
 const resumed=(await call('emailLogin',{email:'learner.one@example.test'})).body.token;
 expect((await call('load',{},resumed)).body.attempt.responses).toEqual({});
 expect((await call('detail',{attemptId:a.id},resumed)).status).toBe(403);
 expect((await call('load',{attemptId:a.id},second)).body.attempt.responses).toEqual({});
 const exported=(await call('export',{cohortId:classCohort},teacher)).body;
 expect(exported.rows.find((r:any)=>r.external_id==='learner.one@example.test').attempt.responses).toEqual(answers);
 expect(JSON.stringify((await call('cohorts',{},teacher)).body)).not.toContain('password_hash');
 expect((await call('enableEmailAccess',{cohortId:classCohort},teacher)).status).toBe(200);
 expect((await call('load',{},resumed)).status).toBe(401);expect((await call('load',{},second)).status).toBe(401);
 const replacement=(await call('emailLogin',{email:'learner.one@example.test'})).body.token;
 const id=exported.rows.find((r:any)=>r.external_id==='learner.one@example.test').id;
 expect((await call('beginLogin',{email:'learner.one@example.test'})).body).toEqual({kind:'student'});
 expect((await call('revokeCode',{learnerId:id},teacher)).status).toBe(200);
 expect((await call('beginLogin',{email:'learner.one@example.test'})).status).toBe(401);
 expect((await call('load',{},replacement)).status).toBe(401);
 expect((await call('emailLogin',{email:'learner.one@example.test'})).status).toBe(401);
 const restored=await call('replaceCode',{learnerId:id},teacher);
 expect((await call('login',{code:restored.body.code})).status).toBe(401);
 const fresh=(await call('emailLogin',{email:'learner.one@example.test'})).body.token;
 expect((await call('load',{},fresh)).body.attempt.completed_at).toBeTruthy();
});

it('requires the private instructor credential for email-based admin login',async()=>{
 const code='synthetic-instructor-email-code';
 const id=(await pg.query<any>("insert into cg_credentials(role,token_hash,login_email) values('instructor',$1,'teacher@example.test') returning id",[await hash(code)])).rows[0].id;
 expect((await call('instructorLogin',{email:'teacher@example.test'})).status).toBe(400);
 expect((await call('instructorLogin',{email:'teacher@example.test',code:'wrong'})).status).toBe(401);
 expect((await call('instructorLogin',{email:'other@example.test',code})).status).toBe(401);
 expect((await call('emailLogin',{email:'teacher@example.test'})).status).toBe(401);
 const signed=await call('instructorLogin',{email:' TEACHER@EXAMPLE.TEST ',code});
 expect(signed.status).toBe(200);expect(signed.body.role).toBe('instructor');
 expect((await call('cohorts',{},signed.body.token)).status).toBe(200);
 expect((await call('login',{code})).body.role).toBe('instructor');
 await expect(pg.query("update cg_credentials set login_email='student@example.test' where learner_id=$1",[learner])).rejects.toThrow();
 await expect(pg.query("insert into cg_credentials(role,token_hash,login_email) values('instructor','other-hash','teacher@example.test')")).rejects.toThrow();
 await pg.query('update cg_credentials set revoked_at=now() where id=$1',[id]);
 expect((await call('instructorLogin',{email:'teacher@example.test',code})).status).toBe(401);
 expect((await call('cohorts',{},signed.body.token)).status).toBe(401);
});

it('shows a password step only for active instructor emails and requires the stored password',async()=>{
 const password='Synthetic password for testing';
 const id=(await pg.query<any>("insert into cg_credentials(role,token_hash,login_email,password_hash) values('instructor',$1,'password-admin@example.test',$2) returning id",[await hash('backup-test-code'),await passwordHash(password)])).rows[0].id;
 const start=await call('beginLogin',{email:' PASSWORD-ADMIN@EXAMPLE.TEST '});expect(start.body).toEqual({kind:'instructor'});
 expect((await call('beginLogin',{email:'unknown@example.test'})).status).toBe(401);
 expect((await call('adminPasswordLogin',{email:'password-admin@example.test',password:'wrong'})).status).toBe(401);
 const result=await call('adminPasswordLogin',{email:'password-admin@example.test',password});expect(result.status).toBe(200);expect(result.body.role).toBe('instructor');expect(result.body.password_hash).toBeUndefined();
 expect((await call('cohorts',{},result.body.token)).status).toBe(200);
 await pg.query('update cg_credentials set revoked_at=now() where id=$1',[id]);
 expect((await call('beginLogin',{email:'password-admin@example.test'})).status).toBe(401);
 expect((await call('adminPasswordLogin',{email:'password-admin@example.test',password})).status).toBe(401);
});

it('requires current honor-code acceptance and keeps receipts after logout',async()=>{
 const c=(await call('createCohort',{name:'Synthetic honor cohort'},teacher)).body.cohort.id;
 await call('enableEmailAccess',{cohortId:c},teacher);
 await call('importRoster',{cohortId:c,rows:[{student_id:'honor@example.test',display_name:'Honor test'}]},teacher);
 for(const data of [{termsAccepted:false},{termsAccepted:undefined},{termsVersion:'old-version'}])expect((await call('emailLogin',{email:'honor@example.test',...data})).status).toBe(400);
 const before=(await pg.query<any>('select count(*)::int as n from cg_login_agreements g join cg_learners l on l.id=g.learner_id where l.cohort_id=$1',[c])).rows[0].n;expect(before).toBe(0);
 const signed=await call('emailLogin',{email:'honor@example.test'});expect(signed.status).toBe(200);
 const report=(await call('export',{cohortId:c},teacher)).body;expect(report.agreements).toHaveLength(1);expect(report.agreements[0].terms_version).toBe(TERMS_VERSION);expect(report.agreements[0].accepted_at).toBeTruthy();expect(report.rows[0].agreement).toEqual(report.agreements[0]);
 const old='a'.repeat(48);const row=(await pg.query<any>('select id from cg_credentials where learner_id=$1 and revoked_at is null',[report.rows[0].id])).rows[0];
 await pg.query("insert into cg_sessions(token_hash,credential_id,expires_at) values($1,$2,now()+interval '1 day')",[await hash(old),row.id]);
 expect((await call('load',{},old)).status).toBe(401);
 await call('logout',{},signed.body.token);
 expect((await call('export',{cohortId:c},teacher)).body.agreements).toHaveLength(1);
 expect((await call('deleteCohort',{cohortId:c,confirm:'Synthetic honor cohort'},teacher)).status).toBe(200);
 expect((await pg.query<any>('select count(*)::int as n from cg_login_agreements where learner_id=$1',[report.rows[0].id])).rows[0].n).toBe(0);
});

 it('keeps version 4 saved answers under their original completion contract',async()=>{const imported=await call('importRoster',{cohortId:cohort,rows:[{student_id:'V4-SAVED',display_name:'Saved v4 test'}]},teacher);const token=(await call('login',{code:imported.body.codes[0].code})).body.token;let a=(await call('load',{},token)).body.attempt;await pg.query("update cg_attempts set lesson_version='warby-2024-v4' where id=$1",[a.id]);a=(await call('load',{},token)).body.attempt;const responses={...fullAnswers(),marginChange:undefined,reflection:'Use evidence to test whether a capability supports the investment.'};for(let stage=0;stage<8;stage++){const r=await call('save',{lessonVersion:'warby-2024-v4',revision:a.revision,responses,stage,checkpoint:true,submit:stage===7},token);expect(r.status).toBe(200);a=r.body.attempt;}expect(a.lesson_version).toBe('warby-2024-v4');expect(a.completed_at).toBeTruthy();});
