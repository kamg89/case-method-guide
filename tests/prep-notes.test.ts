import {describe,it,expect} from 'vitest';
import {prepNotesHtml,prepNotesText} from '../src/PrepNotes';
import {lessonFor} from '../shared/versions';
import {required,stages} from '../shared/lesson';
import {learningPages} from '../src/LearningPages';
import {legacyLearningPages} from '../src/LearningPagesV3';
const props={a:{},field:()=>null,options:()=>null,set:()=>()=>{},initialLocked:false,invalid:[]};
describe('short guide and preparation notes',()=>{
 it('budgets 24 minutes and retains all eight stages in 29 screens',()=>{expect(stages.reduce((n,s)=>n+Number(s[2]),0)).toBe(24);const pages=stages.flatMap((_,s)=>learningPages({...props,s}));expect(pages.length+pages.filter(p=>p.feedback).length).toBe(29);});
 it('keeps the original version usable without reinterpreting existing responses',()=>{const old=lessonFor('warby-2024-v3');expect(old.required[1]).toHaveProperty('firstRead');expect(old.required[4]).toHaveProperty('storesCase');for(let s=0;s<8;s++){const fields=legacyLearningPages({...props,s}).flatMap(p=>p.fields);for(const key of Object.keys(old.required[s]))expect(fields).toContain(key);}expect(required[4]).toHaveProperty('comparison');expect(()=>lessonFor('unknown')).toThrow();});
 it('collects the student analysis and escapes it for printing',()=>{const a={decision:'Who should invest?',comparison:'Stores versus digital',limits:'Exhibit 1 does not show channel returns.',objection:'Demand may be transferred.',opening:'Select stores.',reflection:'Check opportunity cost.',finalChoice:'stores',notesReady:'yes',secret:'DO NOT EXPORT'};const text=prepNotesText(a,'Student');for(const key of ['decision','comparison','limits','objection','opening','reflection'] as const)expect(text).toContain(a[key]);expect(text).not.toContain(a.secret);expect(prepNotesHtml({...a,decision:'<script>alert(1)</script>'},'A & B')).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');expect(prepNotesHtml(a,'<img src=x onerror=alert(1)>')).not.toContain('<img');});
});
