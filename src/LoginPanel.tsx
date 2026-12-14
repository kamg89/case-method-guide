import {useEffect,useRef,useState,type FormEvent} from 'react';
import {api,API_URL} from './api';
import {Button} from './components';
import {TERMS_VERSION} from '../shared/login-terms';
import ParticipationTerms from './ParticipationTerms';

export default function LoginPanel({instructor=false}:{instructor?:boolean}){
 const [email,setEmail]=useState(''),[code,setCode]=useState(''),[password,setPassword]=useState('');
 const [phase,setPhase]=useState<'email'|'terms'>('email'),[accepted,setAccepted]=useState(false),[adminOpen,setAdminOpen]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const dialog=useRef<HTMLDialogElement>(null),passwordInput=useRef<HTMLInputElement>(null),emailInput=useRef<HTMLInputElement>(null),termsHeading=useRef<HTMLHeadingElement>(null);
 useEffect(()=>{if(adminOpen){dialog.current?.showModal();passwordInput.current?.focus();}else if(dialog.current?.open){dialog.current.close();emailInput.current?.focus();}},[adminOpen]);
 useEffect(()=>{if(phase==='terms')termsHeading.current?.focus();},[phase]);
 function signedIn(result:{token:string;role:string}){sessionStorage.setItem('cg.session',result.token);sessionStorage.setItem('cg.role',result.role);setPassword('');setCode('');location.hash=result.role==='instructor'?'instructor':'learn';}
 async function submit(event:FormEvent){event.preventDefault();setBusy(true);setError('');try{
  if(phase==='terms'){if(!accepted)throw new Error('Confirm the terms before signing in.');signedIn(await api('emailLogin',{email,termsAccepted:true,termsVersion:TERMS_VERSION},''));}
  else {
   const result=await api('beginLogin',{email},'');
   if(result.kind==='instructor')setAdminOpen(true);
   else if(instructor)throw new Error('Use your registered instructor email, or the private admin code below.');
   else if(result.kind==='student'){setEmail(email.trim().toLowerCase());setAccepted(false);setPhase('terms');}
   else throw new Error('We could not confirm your email. Please try again.');
  }
 }catch(e){setError((e as Error).message);}finally{setBusy(false);}}
 async function passwordSubmit(event:FormEvent){event.preventDefault();setBusy(true);setError('');try{signedIn(await api('adminPasswordLogin',{email,password},''));}catch(e){setError((e as Error).message);}finally{setBusy(false);}}
 async function codeSubmit(event:FormEvent){event.preventDefault();setBusy(true);setError('');try{const result=await api('login',{code},'');if(result.role!=='instructor'){await api('logout',{},result.token);throw new Error('Use the private instructor code.');}signedIn(result);}catch(e){setError((e as Error).message);}finally{setBusy(false);}}
 function cancelPassword(){if(busy)return;setAdminOpen(false);setPassword('');setError('');}
 return <>
 {phase==='terms'?<main className="narrow terms-login"><span className="eyebrow">Before you sign in</span><h1 ref={termsHeading} tabIndex={-1}>Participation terms &amp; honor code</h1><p>Signing in as <strong>{email}</strong>. Read these terms and confirm your agreement.</p><ParticipationTerms/><form onSubmit={submit}><label className="check"><input type="checkbox" checked={accepted} onChange={e=>setAccepted(e.target.checked)} required disabled={busy}/> I confirm that this is my own email address and agree to the terms above.</label>{error&&<p className="error" role="alert">{error}</p>}<div className="actions"><Button type="submit" disabled={!accepted||busy}>{busy?'Signing in…':'Agree and sign in'}</Button><Button secondary disabled={busy} onClick={()=>{setPhase('email');setAccepted(false);setError('');}}>Use a different email</Button></div></form></main>:<main className={instructor?"instructor-login":"login-layout"}>{instructor?<h1 className="sr-only">Instructor sign-in</h1>:<div><span className="eyebrow">Case preparation guide</span><h1>Start or resume the guide.</h1><p>Enter the email address listed for you on the class roster. You’ll confirm the participation terms before signing in.</p><p className="hint">Students do not need a password. After submission, you see completion and the preparation handouts, without scores or completed answers.</p></div>}<div><form className="login-card" onSubmit={submit}><label htmlFor="login-email">{instructor?'Instructor email':'Your email'}</label><input id="login-email" ref={emailInput} type="email" autoComplete="username" value={email} onChange={e=>{setEmail(e.target.value);setAccepted(false);}} required maxLength={80} autoCapitalize="none" spellCheck={false} disabled={busy}/>{error&&!adminOpen&&<p className="error" role="alert">{error}</p>}<Button type="submit" disabled={busy||!API_URL}>{busy?'Checking…':'Continue'}</Button></form>{instructor&&<details className="backup-login"><summary>Use my private admin code instead</summary><form onSubmit={codeSubmit}><label htmlFor="backup-code">Private admin code</label><input id="backup-code" type="password" autoComplete="off" value={code} onChange={e=>setCode(e.target.value)} required maxLength={80}/><Button type="submit" disabled={busy}>Sign in with code</Button></form></details>}</div></main>}
 <dialog className="password-dialog" ref={dialog} aria-labelledby="password-title" onCancel={e=>{e.preventDefault();cancelPassword();}}><form onSubmit={passwordSubmit}><span className="eyebrow">Instructor access</span><h2 id="password-title">Enter your password</h2><p>{email.trim().toLowerCase()}</p><label htmlFor="admin-password">Admin password</label><input ref={passwordInput} id="admin-password" type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required maxLength={256} disabled={busy}/>{error&&<p className="error" role="alert">{error}</p>}<div className="actions"><Button type="submit" disabled={busy}>{busy?'Signing in…':'Sign in'}</Button><Button secondary disabled={busy} onClick={cancelPassword}>Cancel</Button></div></form></dialog>
 </>;
}
