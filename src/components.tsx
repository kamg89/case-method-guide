import {createContext,useContext,useLayoutEffect,useRef,type ReactNode} from 'react';
import {caseSections,caseNote,caseTitle,sourceUrl,industryTitle} from './case';
export function Button({children,onClick,secondary=false,disabled=false,type='button'}:{children:ReactNode;onClick?:()=>void;secondary?:boolean;disabled?:boolean;type?:'button'|'submit'}){return <button type={type} className={secondary?'button secondary':'button'} onClick={onClick} disabled={disabled}>{children}</button>;}
export function Field({id,label,value,onChange,hint,invalid=false,min=0,rows=4}:{id:string;label:string;value:string;onChange:(v:string)=>void;hint?:string;invalid?:boolean;min?:number;rows?:number}){return <div className={`field ${invalid?'invalid':''}`}><label htmlFor={id}>{label}</label>{hint&&<p id={`${id}-hint`} className="hint">{hint}</p>}<textarea id={id} aria-invalid={invalid} aria-describedby={`${hint?`${id}-hint `:""}${id}-count`} value={value||''} onChange={e=>onChange(e.target.value)} rows={rows} maxLength={6000}/><div id={`${id}-count`} className="field-meta">{min>0?`${(value||'').trim().length} characters · at least ${min} to develop the thought`:'Use the space you need.'}{invalid&&<span> Add your response before continuing.</span>}</div></div>;}
export function Options({id,label,options,value,onChange,invalid=false}:{id:string;label:string;options:readonly (readonly string[])[];value:string;onChange:(v:string)=>void;invalid?:boolean}){return <fieldset className={`options ${invalid?'invalid':''}`}><legend>{label}</legend>{options.map(([key,title,description],i)=><label className={`option ${value===key?'selected':''}`} key={key}><input type="radio" name={id} value={key} checked={value===key} onChange={()=>onChange(key)}/><span><strong>{title}</strong>{description&&<small>{description}</small>}</span><span className="option-mark" aria-hidden="true">{value===key?'✓':String(i+1).padStart(2,'0')}</span></label>)}</fieldset>;}
export function Confidence({id,value,onChange}:{id:string;value:string;onChange:(v:string)=>void}){return <fieldset className="confidence"><legend>How confident are you in this choice?</legend><div>{['1','2','3','4','5'].map(n=><label key={n} className={value===n?'selected':''}><input type="radio" name={id} checked={value===n} onChange={()=>onChange(n)}/><span>{n}</span></label>)}</div><p className="hint">1 = tentative · 5 = very confident. Confidence is not a score.</p></fieldset>;}
export function Note({children,title='A useful distinction'}:{children:ReactNode;title?:string}){return <aside className="note"><span className="eyebrow">{title}</span><div>{children}</div></aside>;}
export type ReferenceTarget = 'case' | 'industry' | number;
export const ReferenceContext=createContext<(target:ReferenceTarget)=>void>(()=>{});
const industrySection=caseSections.findIndex(section=>section.title===industryTitle);
const referenceLabel=(target:ReferenceTarget)=>target==='industry'?industryTitle:target==='case'?'Case & exhibits':`Exhibit ${target+1}`;
export function ReferenceLink({target}:{target:ReferenceTarget}){
 const open=useContext(ReferenceContext);
 return <button type="button" className="exhibit-link" onClick={()=>open(target)} aria-haspopup="dialog">{referenceLabel(target)}</button>;
}
const casePhotos={
 competitor:{file:'essilorluxottica-display.png',width:1080,height:1920,alt:'Illuminated EssilorLuxottica sign above Ray-Ban Meta and Nuance Audio eyewear displays.',caption:'EssilorLuxottica display. Photo undated.'},
 founders:{file:'warby-founders.png',width:636,height:481,alt:'The four Warby Parker co-founders seated together in an office.',caption:'Warby Parker’s four co-founders, all Wharton MBA classmates.'},
 storefront:{file:'warby-storefront.png',width:1200,height:600,alt:'A Warby Parker store entrance with a blue frame and eyewear displays inside.',caption:'A Warby Parker storefront.'},
 interior:{file:'warby-store-interior.png',width:1680,height:1120,alt:'A Warby Parker store interior with eyewear displays, fitting tables, and a blue ceiling.',caption:'Inside a Warby Parker store: frames, fitting tables, and service space.'},
 digital:{file:'warby-online-shopping.png',width:1200,height:802,alt:'Three Warby Parker shopping screens showing a frame, frame-width choices, and prescription options.',caption:'An example of online frame and lens selection. Image date unspecified; displayed prices are not evidence for the case.'},
} as const;
export function CasePhoto({kind,eager=false}:{kind:keyof typeof casePhotos;eager?:boolean}){
 const photo=casePhotos[kind],src=`${import.meta.env.BASE_URL}images/${photo.file}`;
 return <figure className={`case-photo case-photo-${kind}`}><a className="photo-frame" href={src} target="_blank" rel="noreferrer" aria-label={`View larger image: ${photo.alt}`}><img src={src} alt={photo.alt} loading={eager?'eager':'lazy'} decoding="async" width={photo.width} height={photo.height}/></a><figcaption>{photo.caption} <a href={src} target="_blank" rel="noreferrer">View larger</a></figcaption></figure>;
}
export function Exhibits({only}:{only?:number}={}){return <div className="exhibits">{(only===undefined||only===0)&&<section><div className="exhibit-label">Exhibit 1</div><h3>A growing footprint, mixed financial signals</h3><p className="hint">Company-reported figures. Dollars in millions; year ended December 31.</p><div className="table-wrap"><table><caption className="sr-only">Warby Parker financial and store data for 2022 and 2023</caption><thead><tr><th scope="col">Measure</th><th scope="col">2022</th><th scope="col">2023</th></tr></thead><tbody>{[['Net revenue','$598.1','$669.8'],['Gross profit','$341.1','$365.2'],['Gross margin','57.0%','54.5%'],['Net loss','($110.4)','($63.2)'],['Stores at year end','200','237']].map(row=><tr key={row[0]}><th scope="row">{row[0]}</th><td>{row[1]}</td><td>{row[2]}</td></tr>)}</tbody></table></div><p className="hint">Management attributed the margin decline mainly to lower-margin contact lenses, higher doctor salaries, and store occupancy costs. These explanations do not provide comparable returns for the next store and the next digital project.</p><p className="source">Source: 2023 Form 10-K, financial highlights, operating results, and key business metrics. Figures rounded as shown. Parentheses indicate a loss.</p></section>}{(only===undefined||only===1)&&<section><div className="exhibit-label">Exhibit 2</div><h3>One customer, more than one channel</h3><div className="journey"><div><span>Discover</span><strong>Research online</strong></div><span aria-hidden="true">↔</span><div><span>Evaluate</span><strong>Visit and try frames</strong></div><span aria-hidden="true">↔</span><div><span>Purchase</span><strong>Choose either channel</strong></div></div><p className="hint">One possible shopping trip. The company reports that customers use both channels. The diagram gives no estimate of how often shoppers take each step.</p><p><strong>194 of 237 stores</strong> offered in-person eye exams at the end of 2023. Management saw stores as a way to build awareness and attract customers.</p><p>Warby Parker reported that most of its customers had historically obtained prescriptions from other doctors. What does that tell you about existing customers? What remains unknown about people who shop elsewhere?</p><p className="source">Source: Warby Parker's 2023 Form 10-K, Items 1 and 7. The diagram illustrates the case.</p></section>}{(only===undefined||only===2)&&<section><div className="exhibit-label">Exhibit 3</div><h3>Proposals for the investment review</h3><div className="table-wrap"><table><thead><tr><th>Priority</th><th>First commitment</th><th>Benefit and trade-off</th></tr></thead><tbody><tr><th>Stores</th><td>Add selected locations with fitting and exam services.</td><td>Compete with local practices for exams and orders. Rent and staffing costs continue even if few patients switch.</td></tr><tr><th>Digital</th><td>Simplify prescription uploads, booking, and sharing frame choices with staff.</td><td>Win orders through existing stores and the website. Eyeconic may still cost less for some insured buyers.</td></tr><tr><th>Staged investment</th><td>Test a new store and better booking in comparable markets.</td><td>See which option wins profitable new business. A rival could secure a promising site while the test runs.</td></tr></tbody></table></div><p className="source">Instructional proposals for this case. They are not company plans or forecasts. All three options keep existing operations running. The choice concerns new investment.</p></section>}<p className="source"><a href={sourceUrl} target="_blank" rel="noreferrer">Warby Parker’s 2023 Form 10-K</a>, filed with the SEC on February 29, 2024. This optional source opens in a new tab.</p></div>;}
export function CaseText({section,paragraph,exhibits=true}:{section?:number;paragraph?:number;exhibits?:boolean}={}){
 return <article className="case-prose">
  <div className="eyebrow">{section===undefined?'Original teaching case':'Case date'} · March 1, 2024</div>
  {section===undefined&&<><h2>Warby Parker<br/><em>{caseTitle}</em></h2><p className="case-deck">Dave Gilboa faces a choice about where to invest next.</p></>}
  {caseSections.map((s,i)=>(section===undefined||section===i)&&<section key={s.title}>
   {section===undefined&&<h3><span className="paragraph-number">{String(i+1).padStart(2,'0')}</span>{s.title}</h3>}
   {paragraph===undefined&&s.photo&&<CasePhoto kind={s.photo} eager={section!==undefined}/>}
   {s.paragraphs.map((p,j)=>(paragraph===undefined||paragraph===j)&&<p key={p.slice(0,30)}>{p.split(/(Exhibit [1-3])/g).map((part,k)=>/^Exhibit [1-3]$/.test(part)?<ReferenceLink key={k} target={Number(part.slice(-1))-1}/>:part)}</p>)}
   {s.paragraphs.some((p,j)=>(paragraph===undefined||paragraph===j)&&p.includes('Exhibit 1'))&&<p className="exhibit-footnote">In a traditional case, exhibits usually appear at the end of the case. Here, select an exhibit reference to view it without leaving your place.</p>}
  </section>)}
  {exhibits&&<><p className="source">{caseNote}</p><Exhibits/></>}
 </article>;
}
export function CaseDialog({target,onChange,onClose}:{
 target:ReferenceTarget|null;onChange:(next:ReferenceTarget)=>void;onClose:()=>void
}){
 const ref=useRef<HTMLDialogElement>(null);
 const open=target!==null;
 useLayoutEffect(()=>{
  const dialog=ref.current;
  if(!dialog)return;
  if(open&&!dialog.open)dialog.showModal();
  if(!open&&dialog.open)dialog.close();
 },[open]);
 useLayoutEffect(()=>{if(ref.current)ref.current.scrollTop=0;},[target]);
 const title=referenceLabel(target??'case');
 return <dialog ref={ref} onClose={onClose} aria-label={target==='case'?'Case and exhibits':title} className="case-dialog">
  <div className="reference-header">
   <div className="dialog-top">
    <strong>{title}</strong>
    <button type="button" onClick={()=>ref.current?.close()} className="button secondary reference-close">Close <span aria-hidden="true">×</span></button>
   </div>
   <nav className="reference-tabs" aria-label="Case reference sections">
    {(['case','industry',0,1,2] as const).map(item=><button key={item} type="button" aria-pressed={target===item} onClick={()=>onChange(item)}>
     {item==='case'?'Case text':item==='industry'?'Competitors':referenceLabel(item)}
    </button>)}
   </nav>
  </div>
  <ReferenceContext.Provider value={onChange}>
   {target==='case'&&<CaseText exhibits={false}/>}
   {target==='industry'&&<CaseText section={industrySection} exhibits={false}/>}
   {typeof target==='number'&&<div className="reference-exhibit"><Exhibits only={target}/></div>}
  </ReferenceContext.Provider>
 </dialog>;
}
