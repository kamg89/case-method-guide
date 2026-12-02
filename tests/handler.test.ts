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
async function call(action:string,data:any={},token=''){const r=await handler(new Request('https://test/functions/v1/case-guide',{method:'POST',headers:{'Content-Type':'application/json','x-case-session':token,origin:'http://127.0.0.1:4173'},body:JSON.stringify({action,...(action==='save'?{lessonVersion:LESSON_VERSION}:{}),...data})}));return{status:r.status,body:await r.json()};}
beforeAll(async()=>{pg=new PGlite();await pg.exec('create role anon;create role authenticated;create role service_role bypassrls;');await pg.exec(readFileSync('supabase/migrations/20261024213014_case_guide.sql','utf8'));await pg.exec(readFileSync('supabase/migrations/20261202211951_class_email_login.sql','utf8'));await pg.exec(readFileSync('supabase/migrations/20261202212706_email_only_access.sql','utf8'));await pg.exec(readFileSync('supabase/migrations/20261202222911_instructor_email_access.sql','utf8'));const db={from:(t:string)=>new Query(t),rpc:async(name:string,args:any)=>{try{const vals=Object.values(args);const r=await pg.query<any>(`select ${name}(${Object.keys(args).map((k,i)=>`${k} => $${i+1}`).join(',')}) as data`,vals.map(v=>typeof v==='object'?JSON.stringify(v):v));return{data:r.rows[0].data,error:null};}catch(e:any){return{data:null,error:{message:e.message,code:e.code}};}}};handler=makeHandler(db);
 for(const code of ['owner-test','owner-two'])await pg.query("insert into cg_credentials(role,token_hash) values('instructor',$1)",[await hash(code)]);
 teacher=(await call('login',{code:'owner-test'})).body.token;secondTeacher=(await call('login',{code:'owner-two'})).body.token;
 cohort=(await call('createCohort',{name:'Synthetic QA cohort'},teacher)).body.cohort.id;
 const imported=await call('importRoster',{cohortId:cohort,rows:[{student_id:'T1',display_name:'Synthetic Student'}]},teacher);expect(imported.status).toBe(200);
 student=(await call('login',{code:imported.body.codes[0].code})).body.token;
 learner=(await pg.query<any>('select id from cg_learners')).rows[0].id;
},30000);
afterAll(async()=>await pg.close());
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
 expect((await call('revokeCode',{learnerId:id},teacher)).status).toBe(200);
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
