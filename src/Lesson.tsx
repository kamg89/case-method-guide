import {useEffect,useRef,useState} from 'react';
import {learningPages} from './LearningPages';
import {version4LearningPages} from './LearningPagesV4';
import {legacyLearningPages} from './LearningPagesV3';
import {lessonFor} from '../shared/versions';
import {LESSON_VERSION,choices,choiceLabel,responseLabels,type Answers} from '../shared/lesson';
import {checklistPdfUrl} from './checklist';
import {Button,CaseDialog,ReferenceContext,type ReferenceTarget,Field,Options} from './components';
import {Debrief} from './Debrief';
import {download} from './api';
import {useLearning} from './useLearning';
import {usePreviewLearning} from './usePreviewLearning';
import SignOutButton from './SignOutButton';
import {guideProgress,previousPage,type GuidePosition} from './navigation';
export default function Lesson(){return <LessonView l={useLearning()}/>;}

function OptionalPodcast(){
 return <aside className="podcast-pick" aria-labelledby="podcast-heading">
  <img className="podcast-cover" src={`${import.meta.env.BASE_URL}images/freakonomics-radio.jpg`} width="1024" height="1024" alt="Freakonomics Radio with Stephen J. Dubner" loading="lazy"/>
  <div className="podcast-heading">
   <span className="podcast-kicker">
    <svg aria-hidden="true" width="26" height="20" viewBox="0 0 26 20" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
     <path d="M1 9v2m4-6v10m4-13v16m4-11v6m4-9v12m4-10v8m4-5v2"/>
    </svg>
    Optional listening
   </span>
   <h2 id="podcast-heading">Curious to know more?</h2>
  </div>
  <div className="podcast-description">
   <h3>Why Do Your Eyeglasses Cost $1,000?</h3>
   <p>Freakonomics Radio explores how EssilorLuxottica grew so large. Hear Warby Parker's founders explain why shoppers were more willing to pay $95 than $45.</p>
  </div>
  <div className="podcast-action">
   <a href="https://freakonomics.com/podcast/why-do-your-eyeglasses-cost-1000/" target="_blank" rel="noopener noreferrer">
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M3 2.2a1 1 0 0 1 1.5-.87l10 5.8a1 1 0 0 1 0 1.74l-10 5.8A1 1 0 0 1 3 13.8z"/></svg>
    Listen to the episode<span className="sr-only"> on Freakonomics Radio (opens in a new tab)</span>
   </a>
   <span>55 min</span>
  </div>
 </aside>;
}
export function PreviewLesson({studentView=false}:{studentView?:boolean}){const admin=usePreviewLearning();const student=usePreviewLearning(true);return <LessonView key={studentView?'student-view':'admin-preview'} l={studentView?student:admin} preview={!studentView} sandbox/>;}
export function LessonView({l,preview=false,sandbox=false}:{l:ReturnType<typeof useLearning>;preview?:boolean;sandbox?:boolean}){
const [reference,setReference]=useState<ReferenceTarget|null>(null),[feedback,setFeedback]=useState(false),[invalid,setInvalid]=useState<string[]>([]),[merges,setMerges]=useState<Record<string,string>>({});const heading=useRef<HTMLHeadingElement>(null);
 const {answers:a,stage:s}=l;
 const lesson=lessonFor(l.attempt?.lesson_version||LESSON_VERSION);
 const {INITIAL_POSITION_STAGE,required,stages,validateStage}=lesson;
 const pagesFor=lesson.LESSON_VERSION===LESSON_VERSION?learningPages:lesson.LESSON_VERSION==='warby-2024-v4'?version4LearningPages:legacyLearningPages;
 const [cursor,setCursor]=useState({stage:0,page:0});
 const allPages=stages.map((_,stage)=>pagesFor({s:stage,a,field,options,set:k=>v=>l.update(k,v),initialLocked:!preview&&!!l.attempt?.checkpoints.includes(INITIAL_POSITION_STAGE),invalid}));
 const pages=allPages[s];
 const requestedCursor=useRef<GuidePosition|null>(null);
 const page=cursor.stage===s?Math.min(cursor.page,pages.length-1):0; const current=pages[page];
 const progress=guideProgress(allPages,{stage:s,page,feedback},!!l.attempt?.completed_at);
 function goPage(p:number,showFeedback=false){setCursor({stage:s,page:p});setFeedback(showFeedback);setInvalid([]);if(!sandbox)try{localStorage.setItem(`cg.page.${l.attempt?.id}.${s}`,String(p));}catch{}window.scrollTo(0,0);}
 useEffect(()=>{
  const requested=requestedCursor.current;
  if(requested?.stage===s){requestedCursor.current=null;goPage(requested.page,requested.feedback);return;}
  let saved=0;if(!sandbox)try{saved=Number(localStorage.getItem(`cg.page.${l.attempt?.id}.${s}`)||0);}catch{}
  setCursor({stage:s,page:Math.max(0,Math.min(saved,pages.length-1))});setFeedback(false);setInvalid([]);
 },[l.attempt?.id,s,sandbox]);
 function set(k:string){return(v:string)=>l.update(k,v);}
 async function back(){
  if(l.attempt?.completed_at){location.hash='';return;}
  const previous=previousPage(allPages,{stage:s,page,feedback});
  if(!previous){if(preview||await l.save())location.hash='';return;}
  if(previous.stage===s){goPage(previous.page,previous.feedback);return;}
  requestedCursor.current=previous;
  if(!await l.navigate(previous.stage))requestedCursor.current=null;
 }
 useEffect(()=>{
  if(l.attempt?.completed_at){
   window.scrollTo(0,0);
   heading.current?.focus({preventScroll:true});
  }else heading.current?.focus();
 },[s,page,feedback,l.attempt?.completed_at]);
 function field(id:string,label:string,hint?:string,rows=4){return <Field id={id} label={label} value={a[id]} onChange={set(id)} hint={hint} min={required[s]?.[id]||0} invalid={invalid.includes(id)} rows={rows}/>;}
 function options(id:string,label:string,opts:readonly(readonly string[])[]){return <Options id={id} label={label} options={opts} value={a[id]} onChange={set(id)} invalid={invalid.includes(id)}/>;}
 async function review(){if(preview){if(current.feedback)setFeedback(true);else await next();return;}const missing=validateStage(s,a).filter(k=>current.fields.includes(k));setInvalid(missing);if(missing.length){setTimeout(()=>document.querySelector<HTMLElement>('[aria-invalid="true"], .invalid input')?.focus(),0);return;}if(await l.save()){if(current.feedback){setFeedback(true);l.event('feedback');window.scrollTo(0,0);}else await next();}}
 async function next(){if(preview){if(page<pages.length-1)goPage(page+1);else if(s<7)await l.navigate(s+1);else await l.save(false,true);return;}if(page<pages.length-1){if(await l.save())goPage(page+1);return;}const missing=validateStage(s,a);setInvalid(missing);if(missing.length){const target=pages.findIndex(p=>p.fields.some(k=>missing.includes(k)));if(target>=0)goPage(target);setInvalid(missing);return;}if(await l.save(true,s===7)){if(s<7)await l.navigate(s+1);}}
 function openCase(target:ReferenceTarget='case'){l.event('reference');setReference(target);}
 if(!l.attempt)return <main className="narrow loading"><h1>Opening your exercise</h1><p role="status">{l.status}</p>

 {l.error&&<div role="alert" className="error">{l.error}</div>}<div className="actions"><Button onClick={()=>l.reload()}>Retry</Button><a href="#">Back to start</a><SignOutButton/></div></main>;
 return <ReferenceContext.Provider value={openCase}><div className="workspace">
 <aside className="sidebar"><a className="brand" href="#"><span className="brand-icon" aria-hidden="true">c.</span>Case preparation</a><div className="sidebar-label">For students · Before each case class</div><nav aria-label="Exercise stages">{stages.map(([title],i)=>{const unlocked=preview||i<=Math.max(-1,...l.attempt!.checkpoints)+1;return <button key={title} disabled={!unlocked||l.busy||(!preview&&!!l.attempt?.completed_at)} className={`stage-link ${s===i?'current':''}`} aria-current={s===i?'step':undefined} onClick={()=>l.navigate(i)}><span className={l.attempt!.checkpoints.includes(i)?'stage-number done':'stage-number'}>{l.attempt!.checkpoints.includes(i)?'✓':String(i+1).padStart(2,'0')}</span><span>{title}</span></button>;})}</nav><div className="sidebar-bottom"><p>{l.name}</p><small>{l.cohort?.name}</small>{l.cohort?.deadline&&<small>Due {new Date(l.cohort.deadline).toLocaleString()}</small>}<a href="#privacy">What this exercise records</a></div></aside>
 <div className="lesson-column"><div className="lesson-topbar"><header className="lesson-toolbar"><button className="text-button back-control" disabled={l.busy} onClick={()=>void back()}>{s===0&&page===0&&!feedback||l.attempt.completed_at?'Back to start':'Back'}</button>
 {!l.attempt.completed_at&&<span className="save-status" role="status"><i className={l.status==='All changes saved'?'saved':''}/>{l.status}</span>}
 <div className="lesson-actions"><SignOutButton disabled={l.busy} beforeSignOut={!sandbox&&!l.attempt.completed_at?()=>l.save():undefined}/></div></header>
 {!l.attempt.completed_at&&<div className="overall-progress"><div><span>Guide progress</span><span>{`Page ${progress.page} of ${progress.total} · ${progress.remaining} ${progress.remaining===1?'page':'pages'} left`}</span></div><progress aria-label="Overall guide progress" max={progress.total} value={progress.value} aria-valuetext={`Page ${progress.page} of ${progress.total}, ${progress.remaining} pages left after this page`}/></div>}
 </div>{sandbox&&<div className="preview-banner"><span>{preview?'Admin preview · Questions are optional':'Student view · Questions are required'} · Test answers are temporary</span><div className="view-switch"><a href={preview?'#instructor/student-view':'#instructor/preview'}>{preview?'Switch to student view':'Switch to admin preview'}</a><a href="#instructor">Instructor workspace</a></div></div>}
 <main className="lesson-main" id="main">
 {!preview&&<label className="mobile-stage-nav">Go to stage<select value={s} disabled={l.busy||(!preview&&!!l.attempt.completed_at)} onChange={e=>l.navigate(Number(e.target.value))}>{stages.map(([title],i)=><option key={title} value={i} disabled={!preview&&i>Math.max(-1,...l.attempt!.checkpoints)+1}>{i+1}. {title}</option>)}</select></label>}
 {preview&&<div className="preview-controls" aria-label="Admin preview navigation">
 <label>Stage<select value={s} onChange={e=>l.navigate(Number(e.target.value))}>{stages.map(([title],i)=><option value={i} key={title}>{i+1}. {title}</option>)}</select></label>
 <label>Page<select value={l.attempt.completed_at?'end':page} onChange={async e=>{if(e.target.value==='end'){await l.save(false,true);return;}const p=Number(e.target.value);if(l.attempt?.completed_at)await l.navigate(s);goPage(p);}}>{pages.map((p,i)=><option value={i} key={p.title+i}>{i+1}. {p.title}</option>)}<option value="end">Completion &amp; preparation notes</option></select></label>
 {s>=4&&s<=6&&<label className="preview-branch">Recommendation branch<select value={a.finalChoice||'stores'} onChange={e=>{for(const key of ['recommendation','finalChoice'])l.update(key,e.target.value);}}>{choices.map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>}
 </div>}
 {l.error&&<div role="alert" className="error">{l.error}{!l.conflict&&<button className="text-button" onClick={()=>l.save()}>Retry save</button>}{l.error.includes('session')&&<a href="#login">Sign in again</a>}</div>}
 {l.conflict&&<section className="conflict" aria-label="Compare recovered work"><h2>Two versions of your work</h2><p>Your draft remains on this device. Compare it with the saved version before continuing.</p>{l.conflict.completed_at?<p>The server has a completed submission. Loading it will close this draft. Download your draft first if you want to keep it.</p>:Object.keys({...a,...l.conflict.responses}).filter(k=>a[k]!==l.conflict!.responses[k]).map(k=><fieldset key={k}><legend>{responseLabels[k]||k}</legend><label><input type="radio" name={`merge-${k}`} checked={merges[k]!=='saved'} onChange={()=>setMerges({...merges,[k]:'local'})}/> This device: {a[k]||'(empty)'}</label><label><input type="radio" name={`merge-${k}`} checked={merges[k]==='saved'} onChange={()=>setMerges({...merges,[k]:'saved'})}/> Saved: {l.conflict!.responses[k]||'(empty)'}</label></fieldset>)}<div className="actions"><Button secondary onClick={()=>download('recovered-draft.json',JSON.stringify(a,null,2),'application/json')}>Download this draft</Button><Button onClick={()=>{const merged={...l.conflict!.responses,...a};for(const k of Object.keys(merged))if(merges[k]==='saved')merged[k]=l.conflict!.responses[k]||'';void l.resolve(merged);}}>Use selected version</Button></div></section>}
 {l.attempt.completed_at?<section className="completion">
 <h1 ref={heading} tabIndex={-1}>Bring your case and your preparation notes.</h1>
 <p className="lead">Before every case class, bring a printed copy of the assigned case and your own handwritten or printed preparation notes. Have them ready to refer to during discussion.</p><p>Use your notes to explain the main issue, compare the options, and support your recommendation with evidence and calculations. Include references and a question you would like to discuss.</p>
 <section className="completion-handout" aria-label="Printable case preparation checklist">
 <p>Print the checklist. The sample notes show one defensible argument and a format you can use. Prepare your own notes first, then compare reasoning with teammates when allowed. Keep your materials usable without a laptop; approved accessibility accommodations apply.</p>
 <div className="actions"><a className="button" href={checklistPdfUrl} download="case-preparation-checklist.pdf">Download the checklist (PDF)</a><a href={`${import.meta.env.BASE_URL}downloads/sample-case-preparation-notes.pdf`} download="sample-case-preparation-notes.pdf">Download sample preparation notes (PDF)</a></div>
 <p className="hint">Each handout is one page. Open the PDF and choose Print. Use Letter paper, or choose Fit for A4.</p>
 </section>
 <OptionalPodcast/>
 <details className="completion-debrief"><summary>Read the debrief again</summary><Debrief/></details>
 <p className="hint">Use the sample notes as an example. Prepare your own notes for each assigned case, and bring that case and those notes to class.</p>
 <section className="completion-confirmation" aria-labelledby="completion-title">
  <div className="completion-mark" aria-hidden="true">
   <svg width="42" height="42" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><path d="m6 16 7 7 13-14"/></svg>
  </div>
  <h2 id="completion-title">Exercise complete</h2>
  <p>{sandbox?'Test complete. No student submission was recorded.':'Your completion has been recorded.'}</p>
  <p className="hint">No score or submitted answers are shown here.</p>
  <a href="#">Return to the start</a>
 </section>
 </section>:<>

 <div className="stage-heading"><div className="stage-heading-top"><span className="eyebrow">{String(s+1).padStart(2,'0')} / 08</span><button className="button secondary case-reference-button" onClick={()=>openCase()} aria-haspopup="dialog">Open case &amp; exhibits</button></div><h1 ref={heading} tabIndex={-1}>{feedback?(s===3?'Check the evidence':'Example and self-review'):current.title}</h1><p className="stage-subtitle">{stages[s][0]} · Page {page+1} of {pages.length}</p></div>
 {feedback?<section className="feedback page-feedback" id="feedback" aria-live="polite"><p className="feedback-explainer">{s===3?"The guide’s explanations are below. Compare the factual answers with yours; you can return to try again. Any written example is for your own review, not a grade.":"These examples were written for the guide. They are not your responses or an assessment of your writing. Compare your reasoning with them, then revise if needed."}</p>{current.feedback}</section>:<div className="stage-body page-body">{current.body}</div>}
 {invalid.length>0&&<p className="error" role="alert">Complete the highlighted responses and remaining selections. Length requirements make space for reasoning; they do not assess its quality.</p>}
 <footer className="stage-footer page-footer"><div>{feedback?<Button secondary onClick={()=>{setFeedback(false);l.event('retry');window.scrollTo(0,0);}}>{preview?'Back to page':'Revise my response'}</Button>:<Button secondary disabled={l.busy} onClick={()=>void back()}>{s===0&&page===0?'Back to start':'Back'}</Button>}</div><Button disabled={l.busy||!!l.conflict} onClick={feedback?next:review}>{preview?(feedback?(page===pages.length-1?(s===7?'View completion':`Next: ${stages[s+1][0]}`):'Continue'):current.feedback?'View feedback':page===pages.length-1?(s===7?'View completion':`Next: ${stages[s+1][0]}`):'Continue'):feedback?(page===pages.length-1?(s===7?'Submit and finish':`Next: ${stages[s+1][0]}`):'Continue'):current.feedback?(s===3?'Check my answers':'See an example'):page===pages.length-1?(s===7?'Submit and finish':`Next: ${stages[s+1][0]}`):'Continue'} <span aria-hidden="true">→</span></Button></footer>

 </>}
 </main><footer className="lesson-footer">Student guide · Prepare for each case class</footer></div><CaseDialog target={reference} onChange={setReference} onClose={()=>setReference(null)}/></div></ReferenceContext.Provider>;
}
