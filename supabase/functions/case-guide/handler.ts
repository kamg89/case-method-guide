import { LESSON_VERSION, validAnswers } from '../../../shared/lesson.ts';
import {normalizeEmail,validEmail} from './email.ts';
import {verifyPassword} from './password.ts';
import {TERMS_VERSION} from '../../../shared/login-terms.ts';
import { lessonFor } from '../../../shared/versions.ts';
const origins = new Set(['https://kamg89.github.io','http://127.0.0.1:4173','http://localhost:4173']);
export async function hash(s:string){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))).map(x=>x.toString(16).padStart(2,'0')).join('');}
function secret(){return Array.from(crypto.getRandomValues(new Uint8Array(24))).map(x=>x.toString(16).padStart(2,'0')).join('');}
class HttpError extends Error{constructor(public status:number,message:string){super(message);}}
function check(ok:unknown,message:string,status=400):asserts ok{if(!ok)throw new HttpError(status,message);}
function unwrap(r:any){if(r.error){const m=r.error.message||'';if(m.includes('CONFLICT'))throw new HttpError(409,'Another tab or device saved newer work. Compare your draft with the saved version.');if(m.includes('COMPLETED'))throw new HttpError(409,'This attempt is complete. Ask your instructor to reopen it.');if(r.error.code==='23505')throw new HttpError(409,'That student ID already exists in this cohort. No duplicate record was added.');throw new HttpError(500,'The request could not be saved. Please retry.');}return r.data;}
function text(v:unknown,max:number){return typeof v==='string'&&v.trim().length>0&&v.length<=max;}
const uuid=(s:unknown)=>typeof s==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(s);
const studentAttempt=(a:any)=>({id:a.id,lesson_version:a.lesson_version,revision:a.revision,stage:a.completed_at?7:a.stage,checkpoints:a.checkpoints,responses:a.completed_at?{}:a.responses,started_at:a.completed_at||a.started_at,updated_at:a.updated_at,completed_at:a.completed_at});
export function makeHandler(db:any){return async(req:Request)=>{
 const origin=req.headers.get('origin');
 const headers:Record<string,string>={'Content-Type':'application/json','Cache-Control':'no-store','Vary':'Origin','Access-Control-Allow-Headers':'content-type, x-case-session','Access-Control-Allow-Methods':'POST, OPTIONS'};
 if(origin&&origins.has(origin))headers['Access-Control-Allow-Origin']=origin;
 const send=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers});
 try{
  if(origin&&!origins.has(origin))throw new HttpError(403,'This origin is not allowed.');
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
  check(req.method==='POST','Use POST.',405);
  const reader=req.body?.getReader();check(reader,'A request body is required.');let body='';let bytes=0;const decoder=new TextDecoder();
  while(true){const {value,done}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>100000){await reader.cancel();throw new HttpError(413,'Request is too large.');}body+=decoder.decode(value,{stream:true});}body+=decoder.decode();
  let b:any;try{b=JSON.parse(body);}catch{throw new HttpError(400,'Invalid request.');}check(b&&typeof b==='object'&&!Array.isArray(b),'Invalid request.');
  if(b.action==='health')return send({ok:true,version:LESSON_VERSION});
  if(['beginLogin','login','emailLogin','instructorLogin','adminPasswordLogin'].includes(b.action)){
   const ip=(req.headers.get('x-forwarded-for')||'unknown').split(',')[0].trim();
   const bucket=Math.floor(Date.now()/600000);
   // Allow a whole class behind one campus IP; also limit each email separately.
   const allowed=unwrap(await db.rpc('cg_rate_limit',{p_key:await hash('login:'+ip),p_bucket:bucket,p_limit:120}));check(allowed,'Too many attempts. Wait ten minutes before trying again.',429);
   let credential:any;let classVersion:string|null=null;
   if(b.action==='adminPasswordLogin'){
    const email=normalizeEmail(b.email);check(validEmail(email)&&typeof b.password==='string'&&b.password.length>0&&b.password.length<=256,'Enter your instructor email and password.');
    const allowed=unwrap(await db.rpc('cg_rate_limit',{p_key:await hash('admin-password:'+email),p_bucket:bucket,p_limit:5}));check(allowed,'Too many password attempts. Wait ten minutes before trying again.',429);
    credential=unwrap(await db.from('cg_credentials').select('*').eq('login_email',email).eq('role','instructor').is('revoked_at',null).maybeSingle());
    check(credential?.password_hash&&await verifyPassword(b.password,credential.password_hash),'The email or password is not valid.',401);
   }else if(b.action==='instructorLogin'){
    const email=normalizeEmail(b.email);check(validEmail(email)&&text(b.code,80),'Enter your instructor email and private admin code.');
    const emailAllowed=unwrap(await db.rpc('cg_rate_limit',{p_key:await hash('instructor-email:'+email),p_bucket:bucket,p_limit:15}));check(emailAllowed,'Too many attempts. Wait ten minutes before trying again.',429);
    credential=unwrap(await db.from('cg_credentials').select('*').eq('login_email',email).eq('token_hash',await hash(b.code.trim())).eq('role','instructor').is('revoked_at',null).maybeSingle());
    check(credential,'The instructor email or admin code is not valid.',401);
   }else if(b.action==='beginLogin'||b.action==='emailLogin'){
    const firstStep=b.action==='beginLogin';
    const email=normalizeEmail(b.email);check(validEmail(email),'Enter a valid email address.');
    if(firstStep){
     const instructor=unwrap(await db.from('cg_credentials').select('id').eq('login_email',email).eq('role','instructor').is('revoked_at',null).maybeSingle());
     if(instructor)return send({kind:'instructor'});
    }
    // Check before showing the terms and again at sign-in, even if the first step was skipped.
    const rateKey=(firstStep?'class-email-start:':'class-email:')+email;
    const emailAllowed=unwrap(await db.rpc('cg_rate_limit',{p_key:await hash(rateKey),p_bucket:bucket,p_limit:15}));check(emailAllowed,'Too many attempts for this email. Wait ten minutes before trying again.',429);
    const denied='Email not recognized. Use the email address on your class roster or contact your instructor.';
    const learners=unwrap(await db.from('cg_learners').select('id,cohort_id').eq('external_id',email).limit(11));
    // Never decide that a match is unique from a truncated list.
    check(learners.length<=10,denied,401);
    const matches:any[]=[];
    for(const l of learners){
     const config=unwrap(await db.from('cg_class_access').select('email_only,version').eq('cohort_id',l.cohort_id).maybeSingle());
     if(config?.email_only){
      const c=unwrap(await db.from('cg_credentials').select('id,role').eq('learner_id',l.id).eq('role','student').is('revoked_at',null).maybeSingle());
      if(c)matches.push({credential:c,version:config.version});
     }
    }
    check(matches.length===1,denied,401);
    if(firstStep)return send({kind:'student'});
    credential=matches[0].credential;classVersion=matches[0].version;
   }else{
    check(text(b.code,80),'Enter your access code.');
    credential=unwrap(await db.from('cg_credentials').select('*').eq('token_hash',await hash(b.code.trim())).is('revoked_at',null).maybeSingle());check(credential,'That access code is not valid.',401);
    if(credential.role==='student'){
     const l=unwrap(await db.from('cg_learners').select('cohort_id').eq('id',credential.learner_id).single());
     const config=unwrap(await db.from('cg_class_access').select('version,email_only').eq('cohort_id',l.cohort_id).maybeSingle());
     check(!config?.email_only,'Use your roster email as the access code for this class.',401);
    }
   }
   const token=secret();
   if(credential.role==='student'){
    check(b.termsAccepted===true&&b.termsVersion===TERMS_VERSION,'Review and accept the current participation terms before signing in.',400);
    unwrap(await db.rpc('cg_open_student_session',{p_hash:await hash(token),p_credential:credential.id,p_class_version:classVersion,p_terms_version:TERMS_VERSION}));
   }else unwrap(await db.from('cg_sessions').insert({token_hash:await hash(token),credential_id:credential.id,class_version:classVersion,expires_at:new Date(Date.now()+7*86400000).toISOString()}));
   await db.from('cg_sessions').delete().lt('expires_at',new Date().toISOString());
   return send({token,role:credential.role});
  }
  const token=req.headers.get('x-case-session');check(token&&/^[a-f0-9]{48}$/.test(token),'Please sign in again.',401);
  const session=unwrap(await db.from('cg_sessions').select('credential_id,expires_at,class_version,terms_version').eq('token_hash',await hash(token)).maybeSingle());check(session&&new Date(session.expires_at).getTime()>Date.now(),'Your session expired. Please sign in again.',401);
  const cred=unwrap(await db.from('cg_credentials').select('*').eq('id',session.credential_id).is('revoked_at',null).maybeSingle());check(cred,'This access has been revoked.',401);
  if(b.action==='logout'){unwrap(await db.from('cg_sessions').delete().eq('token_hash',await hash(token)));return send({ok:true});}
  const allowed=unwrap(await db.rpc('cg_rate_limit',{p_key:'session:'+session.credential_id,p_bucket:Math.floor(Date.now()/60000),p_limit:120}));check(allowed,'Please wait a minute before retrying.',429);
  if(cred.role==='student'){
   check(session.terms_version===TERMS_VERSION,'Please sign in again to accept the participation terms for this session.',401);
   const learner=unwrap(await db.from('cg_learners').select('id,display_name,cohort_id').eq('id',cred.learner_id).single());
   const classAccess=unwrap(await db.from('cg_class_access').select('version,email_only').eq('cohort_id',learner.cohort_id).maybeSingle());
   if(classAccess?.email_only)check(session.class_version===classAccess.version,'Class access changed. Please sign in again.',401);
   else check(!session.class_version,'Class access has been disabled.',401);
   let a=unwrap(await db.from('cg_attempts').select('*').eq('learner_id',learner.id).maybeSingle());
   if(!a){unwrap(await db.from('cg_attempts').upsert({learner_id:learner.id,lesson_version:LESSON_VERSION},{onConflict:'learner_id',ignoreDuplicates:true}));a=unwrap(await db.from('cg_attempts').select('*').eq('learner_id',learner.id).single());}
   if(b.action==='load'){
    const cohort=unwrap(await db.from('cg_cohorts').select('name,deadline').eq('id',learner.cohort_id).single());
    return send({attempt:studentAttempt(a),name:learner.display_name,cohort});
   }
   check(['warby-2024-v3','warby-2024-v4',LESSON_VERSION].includes(a.lesson_version),'This lesson version is not supported. Contact your instructor.',409);
   const {INITIAL_POSITION_STAGE,validateStage,readyToSubmit}=lessonFor(a.lesson_version);
   if(b.action==='save'){
    check(!a.completed_at,'This exercise is complete.',409);
    if(a.lesson_version===LESSON_VERSION)check(b.lessonVersion===a.lesson_version,'The guide has been updated. Reload this page before continuing. Your saved work is safe.',409);
    check(validAnswers(b.responses),'Invalid response data.');if(a.checkpoints.includes(INITIAL_POSITION_STAGE))for(const k of ['initial','initialReason','initialConfidence'])check(b.responses[k]===a.responses[k],'Your first judgment is preserved after its checkpoint. Revise your position in the later stages.');check(Number.isInteger(b.stage)&&b.stage>=0&&b.stage<8,'Invalid stage.');check(Number.isInteger(b.revision)&&b.revision>=0,'Invalid revision.');
    check(b.stage<=Math.max(-1,...a.checkpoints)+1,'Complete the preceding stage first.');
    const checkpoint=b.checkpoint===true;const submit=b.submit===true;
    if(checkpoint)check(validateStage(b.stage,b.responses).length===0,'Complete the required fields before continuing.');
    const cps=checkpoint?[...a.checkpoints,b.stage]:a.checkpoints;
    if(submit)check(readyToSubmit(b.responses,cps),'Complete every stage and your AI disclosure before submitting.');
    const saved=unwrap(await db.rpc('cg_save',{p_id:a.id,p_revision:b.revision,p_answers:b.responses,p_stage:b.stage,p_checkpoint:checkpoint,p_submit:submit}));
    return send({attempt:studentAttempt(saved)});
   }
   if(b.action==='event'){
    if(a.completed_at)return send({ok:true});
    check(uuid(b.id)&&Number.isInteger(b.stage)&&b.stage>=0&&b.stage<8&&['feedback','reference','retry'].includes(b.kind),'Invalid event.');
    unwrap(await db.from('cg_events').upsert({id:b.id,attempt_id:a.id,stage:b.stage,kind:b.kind},{onConflict:'id',ignoreDuplicates:true}));return send({ok:true});
   }
   if(b.action==='tick'){
    check(Number.isInteger(b.bucket)&&Math.abs(b.bucket-Math.floor(Date.now()/15000))<=8,'Expired activity interval.');
    check(Number.isInteger(b.stage)&&b.stage>=0&&b.stage<8&&Number.isInteger(b.visible)&&Number.isInteger(b.active)&&b.visible>=0&&b.visible<=15000&&b.active>=0&&b.active<=b.visible,'Invalid activity interval.');
    if(!a.completed_at)unwrap(await db.rpc('cg_tick',{p_id:a.id,p_bucket:b.bucket,p_stage:b.stage,p_visible:b.visible,p_active:b.active}));return send({ok:true});
   }
   throw new HttpError(403,'This operation requires instructor access.');
  }
  const accessibleCohorts=()=>db.from('cg_instructor_cohorts')
   .select('id,owner_id,name,deadline,created_at').eq('instructor_id',cred.id);
  async function cohort(id:string){check(uuid(id),'Invalid cohort.');const c=unwrap(await accessibleCohorts().eq('id',id).maybeSingle());check(c,'Cohort not found.',404);return c;}
  async function learner(id:string){check(uuid(id),'Invalid student.');const l=unwrap(await db.from('cg_learners').select('*').eq('id',id).maybeSingle());check(l,'Student not found.',404);await cohort(l.cohort_id);return l;}
  async function attempt(id:string){check(uuid(id),'Invalid attempt.');const a=unwrap(await db.from('cg_attempts').select('*').eq('id',id).maybeSingle());check(a,'Attempt not found.',404);await learner(a.learner_id);return a;}
  if(b.action==='cohorts'){const cs=unwrap(await accessibleCohorts().order('created_at',{ascending:false}));const settings=cs.length?unwrap(await db.from('cg_class_access').select('cohort_id,email_only').in('cohort_id',cs.map((c:any)=>c.id))):[];return send({cohorts:cs.map((c:any)=>({...c,class_login:settings.some((s:any)=>s.cohort_id===c.id&&s.email_only)}))});}
  if(b.action==='enableEmailAccess'){
   await cohort(b.cohortId);
   const ls=unwrap(await db.from('cg_learners').select('external_id').eq('cohort_id',b.cohortId));check(ls.every((l:any)=>validEmail(l.external_id)&&l.external_id===normalizeEmail(l.external_id)),'Use a lowercase email address as every student ID before enabling email access.');
   unwrap(await db.from('cg_class_access').upsert({cohort_id:b.cohortId,email_only:true,password_hash:null,version:crypto.randomUUID(),updated_at:new Date().toISOString()},{onConflict:'cohort_id'}));return send({ok:true});
  }
  if(b.action==='createCohort'){
   check(text(b.name,120),'Enter a cohort name.');check(!b.deadline||Number.isFinite(Date.parse(b.deadline)),'Invalid deadline.');
   return send({cohort:unwrap(await db.from('cg_cohorts').insert({owner_id:cred.id,name:b.name.trim(),deadline:b.deadline||null}).select().single())});
  }
  if(b.action==='updateCohort'){await cohort(b.cohortId);check(text(b.name,120),'Enter a cohort name.');check(!b.deadline||Number.isFinite(Date.parse(b.deadline)),'Invalid deadline.');unwrap(await db.from('cg_cohorts').update({name:b.name.trim(),deadline:b.deadline||null}).eq('id',b.cohortId));return send({ok:true});}
  if(b.action==='importRoster'){
   await cohort(b.cohortId);const classAccess=unwrap(await db.from('cg_class_access').select('version,email_only').eq('cohort_id',b.cohortId).maybeSingle());check(Array.isArray(b.rows)&&b.rows.length>0&&b.rows.length<=200,'Import between 1 and 200 students at a time.');
   const ids=new Set();const rows=[];const codes=[];
   for(const r of b.rows){check(r&&text(r.student_id,80)&&text(r.display_name,160),'Each row needs a student ID and display name.');const raw=r.student_id.trim();const id=validEmail(normalizeEmail(raw))?normalizeEmail(raw):raw;if(classAccess?.email_only)check(validEmail(id),'Use each student email as the student ID for email access.');check(!ids.has(id),'Duplicate student ID in this import.');ids.add(id);const code=secret();rows.push({student_id:id,display_name:r.display_name.trim(),token_hash:await hash(code)});codes.push({student_id:id,display_name:r.display_name.trim(),code});}
   const count=await db.from('cg_learners').select('id',{count:'exact',head:true}).eq('cohort_id',b.cohortId);check((count.count||0)+rows.length<=500,'This cohort has a 500-student limit.');
   unwrap(await db.rpc('cg_import',{p_cohort:b.cohortId,p_rows:rows}));return send(classAccess?.email_only?{codes:[],imported:rows.length}:{codes});
  }
  if(b.action==='replaceCode'){await learner(b.learnerId);const code=secret();unwrap(await db.rpc('cg_replace_code',{p_learner:b.learnerId,p_hash:await hash(code)}));return send({code});}
  if(b.action==='revokeCode'){await learner(b.learnerId);unwrap(await db.from('cg_credentials').update({revoked_at:new Date().toISOString()}).eq('learner_id',b.learnerId));return send({ok:true});}
  if(b.action==='roster'||b.action==='export'){
   await cohort(b.cohortId);
   const ls=unwrap(await db.from('cg_learners').select('*').eq('cohort_id',b.cohortId).order('display_name'));const ids=ls.map((x:any)=>x.id);
   const agreements:any[]=[];if(ids.length)for(let offset=0;;offset+=1000){const page=unwrap(await db.from('cg_login_agreements').select('*').in('learner_id',ids).order('accepted_at',{ascending:false}).order('id').range(offset,offset+999));agreements.push(...page);if(page.length<1000)break;}
   const as=ids.length?unwrap(await db.from('cg_attempts').select('*').in('learner_id',ids)):[];const aids=as.map((x:any)=>x.id);
   const reviews=aids.length?unwrap(await db.from('cg_reviews').select('*').in('attempt_id',aids)):[];
   // Paginate timing data. A cohort can readily exceed the API's default 1000-row limit.
   const ticks:any[]=[];if(aids.length){for(let offset=0;;offset+=1000){const page=unwrap(await db.from('cg_ticks').select('*').in('attempt_id',aids).order('attempt_id').order('bucket').range(offset,offset+999));ticks.push(...page);if(page.length<1000)break;}}
   const stats=new Map();for(const t of ticks){let s=stats.get(t.attempt_id)||{visible_ms:0,active_ms:0,stages:{}};s.visible_ms+=t.visible_ms;s.active_ms+=t.active_ms;const part=s.stages[t.stage]||{visible_ms:0,active_ms:0};part.visible_ms+=t.visible_ms;part.active_ms+=t.active_ms;s.stages[t.stage]=part;stats.set(t.attempt_id,s);}
   const rows=ls.map((l:any)=>{const a=as.find((x:any)=>x.learner_id===l.id);return {...l,agreement:agreements.find((g:any)=>g.learner_id===l.id)||null,attempt:a||null,review:reviews.find((x:any)=>x.attempt_id===a?.id)||null,activity:stats.get(a?.id)||{visible_ms:0,active_ms:0,stages:{}}};});
   if(b.action==='export'){
    const revisions:any[]=[];const events:any[]=[];
    for(const table of ['cg_revisions','cg_events']){if(aids.length){for(let offset=0;;offset+=1000){const page=unwrap(await db.from(table).select('*').in('attempt_id',aids).order('id').range(offset,offset+999));(table==='cg_revisions'?revisions:events).push(...page);if(page.length<1000)break;}}}
    return send({exported_at:new Date().toISOString(),lesson_version:LESSON_VERSION,rows,revisions,events,agreements});
   }
   return send({rows});
  }
  if(b.action==='detail'){await attempt(b.attemptId);return send({revisions:unwrap(await db.from('cg_revisions').select('*').eq('attempt_id',b.attemptId).order('revision')),events:unwrap(await db.from('cg_events').select('*').eq('attempt_id',b.attemptId).order('created_at').limit(1000))});}
  if(b.action==='review'){await attempt(b.attemptId);check(typeof b.notes==='string'&&b.notes.length<=10000,'Notes are too long.');unwrap(await db.from('cg_reviews').upsert({attempt_id:b.attemptId,notes:b.notes,reviewed:b.reviewed===true,updated_at:new Date().toISOString()}));return send({ok:true});}
  if(b.action==='reopen'){await attempt(b.attemptId);unwrap(await db.rpc('cg_reopen',{p_id:b.attemptId}));return send({ok:true});}
  if(b.action==='deleteCohort'){const c=await cohort(b.cohortId);check(b.confirm===c.name,'Type the exact cohort name to delete it.');unwrap(await db.from('cg_cohorts').delete().eq('id',c.id));return send({ok:true});}
  throw new HttpError(400,'Unknown operation.');
 }catch(e){if(e instanceof HttpError)return send({error:e.message},e.status);return send({error:'The service could not complete this request. Please retry.'},500);}
};}
