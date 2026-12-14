import sampleNotes from './sample-notes.json';
import {choiceLabel,type Answers} from '../shared/lesson';
export function prepNoteSections(a:Answers):[string,string][]{return [
 ['Main question',a.decision||''],
 ['Constraint and uncertainty',a.constraint||''],
 ['Evidence and calculations',`${a.revenueGrowth?`Revenue growth: ${a.revenueGrowth}%. `:''}${a.marginChange?`Gross margin change: ${a.marginChange} percentage points.`:a.storeGrowth?`Store-count growth: ${a.storeGrowth}%.`:''}\n${a.limits||''}${a.evidenceRef?`\nReference: ${a.evidenceRef}`:''}`.trim()],
 ['Compare the options',a.comparison||[a.criteria,a.storesCase,a.digitalCase,a.stagedCase].filter(Boolean).join('\n')],
 ['Recommendation and trade-off',a.finalChoice&&a.recommendation&&a.finalChoice!==a.recommendation
  ? [`Before the challenge: ${choiceLabel(a.recommendation)}`,a.tradeoff,`Revised choice: ${choiceLabel(a.finalChoice)}`].filter(Boolean).join('\n')
  : [choiceLabel(a.finalChoice||a.recommendation||''),a.tradeoff].filter(Boolean).join('\n')],
 ['Objection and what could change my view',a.objection||''],
 ['What I would say in class',a.opening||''],
 ['Question for discussion',a.discussionReply||''],
 ...(a.reflection?[["Earlier lesson reflection",a.reflection] as [string,string]]:[]),
 ];}
export function PrepNotes({answers}:{answers:Answers}){return <section className="prep-notes" aria-label="My case preparation notes"><p className="hint">These are your own responses, collected as working notes. Check them against the case. The app has not graded the reasoning.</p>{prepNoteSections(answers).map(([title,text])=><div key={title}><h3>{title}</h3><p>{text||'No note yet.'}</p></div>)}</section>;}
export function prepNotesText(a:Answers,name=''){return `MY CASE PREPARATION NOTES\nWarby Parker: the next dollar of growth | March 1, 2024\n${name}\n\n${prepNoteSections(a).map(([title,text])=>`${title}\n${text||'No note yet.'}`).join('\n\n')}\n\nFor each assigned case, prepare fresh notes and bring them, handwritten or printed, with a printed copy of the case.\n`;}
export function escapeHtml(s:string){return s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));}
export function prepNotesHtml(a:Answers,name=''){return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>My case preparation notes</title><style>@page{size:letter;margin:16mm}body{font:12pt/1.45 Georgia,serif;color:#222;max-width:760px;margin:24px auto;padding:0 20px}h1{font-size:23pt}h2{font:600 12pt Arial,sans-serif;margin-bottom:5px;color:#722d36}section{break-inside:avoid;margin:18px 0}p{white-space:pre-wrap;margin:4px 0}.meta{font:10pt Arial,sans-serif;color:#555}@media print{body{margin:0;padding:0}}</style></head><body><h1>My case preparation notes</h1><p class="meta">Warby Parker: the next dollar of growth | March 1, 2024<br>${escapeHtml(name)}</p>${prepNoteSections(a).map(([title,text])=>`<section><h2>${escapeHtml(title)}</h2><p>${escapeHtml(text||'No note yet.')}</p></section>`).join('')}<p class="meta">Your own working notes, not an assessed answer. For each assigned case, prepare fresh notes and bring them with a printed copy of that case.</p></body></html>`;}
export function printPrepNotes(a:Answers,name=''){const w=window.open('','_blank','width=850,height=1000');if(!w){alert('Allow this print window, or download your practice notes and print that file.');return;}w.document.open();w.document.write(prepNotesHtml(a,name));w.document.close();w.focus();w.print();}

export function SamplePrepNotes(){return <section className="sample-notes" aria-label="Authored example of case preparation notes">{sampleNotes.sections.map(section=><div key={section.title}><h3>{section.title}</h3>{section.notes.map(note=><p key={note}>{note}</p>)}</div>)}</section>;}
