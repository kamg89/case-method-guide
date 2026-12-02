import {useState} from 'react';
import {api} from './api';

export default function SignOutButton({beforeSignOut,disabled=false}:{beforeSignOut?:()=>Promise<boolean>;disabled?:boolean}){
 const [busy,setBusy]=useState(false),[unsynced,setUnsynced]=useState(false);
 async function leave(keepDraft=false){
  setBusy(true);
  if(!keepDraft&&beforeSignOut){
   let saved=false;try{saved=await beforeSignOut();}catch{/* Keep the recovery draft and offer an explicit exit. */}
   if(!saved){setUnsynced(true);setBusy(false);return;}
  }
  const instructor=sessionStorage.getItem('cg.role')==='instructor';
  try{await api('logout');}catch{/* Local sign-out must also work offline or after session expiry. */}
  sessionStorage.removeItem('cg.session');sessionStorage.removeItem('cg.role');
  const destination=instructor?'instructor/login':'login';
  if(location.hash===`#${destination}`)location.reload();else location.hash=destination;
 }
 return <div className="sign-out-control"><button type="button" className="text-button" disabled={disabled||busy} onClick={()=>void leave()}>{busy?'Signing out…':'Sign out'}</button>{unsynced&&<div className="sign-out-warning" role="alert"><p>Your latest work has not synced. Stay here to retry or compare versions. If you sign out now, your recovery draft stays on this browser; it will not be available on another device.</p><button type="button" className="text-button" disabled={busy} onClick={()=>void leave(true)}>Sign out and keep local draft</button><button type="button" className="text-button" disabled={busy} onClick={()=>setUnsynced(false)}>Stay here</button></div>}</div>;
}
