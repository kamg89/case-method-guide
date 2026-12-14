import {describe,it,expect} from 'vitest';
import {prepNotesHtml,prepNotesText} from '../src/PrepNotes';
import {lessonFor} from '../shared/versions';
import {required,stages} from '../shared/lesson';
import {learningPages} from '../src/LearningPages';
import {version4LearningPages} from '../src/LearningPagesV4';
import {legacyLearningPages} from '../src/LearningPagesV3';
const props={a:{},field:()=>null,options:()=>null,set:()=>()=>{},initialLocked:false,invalid:[]};
describe('short guide and preparation notes',()=>{
 it('budgets 24 minutes and retains all eight stages in 31 screens',()=>{expect(stages.reduce((n,s)=>n+Number(s[2]),0)).toBe(24);const pages=stages.flatMap((_,s)=>learningPages({...props,s}));expect(pages.length+pages.filter(p=>p.feedback).length).toBe(31);});
 it('keeps the original version usable without reinterpreting existing responses',()=>{const old=lessonFor('warby-2024-v3');expect(old.required[1]).toHaveProperty('firstRead');expect(old.required[4]).toHaveProperty('storesCase');for(let s=0;s<8;s++){const fields=legacyLearningPages({...props,s}).flatMap(p=>p.fields);for(const key of Object.keys(old.required[s]))expect(fields).toContain(key);}expect(required[4]).toHaveProperty('comparison');expect(()=>lessonFor('unknown')).toThrow();});
 it('associates the original compromise with the right choice when a student revises a position',()=>{
  const original={recommendation:'digital',tradeoff:'Delay a store opening.'};
  const change=prepNotesText({...original,finalChoice:'stores'});
  expect(change).toContain('Before the challenge: Prioritize the digital experience\nDelay a store opening.\nRevised choice: Prioritize selective store expansion');
  const kept=prepNotesText({...original,finalChoice:'digital'});
  expect(kept).not.toContain('Revised choice');
  expect(kept).toContain('Prioritize the digital experience\nDelay a store opening.');
 });
 it('collects the student analysis and escapes it for printing',()=>{const a={decision:'Who should invest?',comparison:'Stores versus digital',limits:'Exhibit 1 does not show channel returns.',objection:'Demand may be transferred.',opening:'Select stores.',reflection:'Check opportunity cost.',finalChoice:'stores',notesReady:'yes',secret:'DO NOT EXPORT'};const text=prepNotesText(a,'Student');for(const key of ['decision','comparison','limits','objection','opening','reflection'] as const)expect(text).toContain(a[key]);expect(text).not.toContain(a.secret);expect(prepNotesHtml({...a,decision:'<script>alert(1)</script>'},'A & B')).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');expect(prepNotesHtml(a,'<img src=x onerror=alert(1)>')).not.toContain('<img');});
});

 it('preserves the version 4 calculations and reflection while new attempts use margin analysis',()=>{const old=lessonFor('warby-2024-v4');expect(old.required[3]).toHaveProperty('storeGrowth');expect(old.required[7]).toHaveProperty('reflection');for(let s=0;s<8;s++){const fields=version4LearningPages({...props,s}).flatMap(p=>p.fields);for(const key of Object.keys(old.required[s]))expect(fields).toContain(key);}expect(required[3]).toHaveProperty('marginChange');expect(required[7]).not.toHaveProperty('reflection');expect(prepNotesText({marginChange:'-2.5',revenueGrowth:'12'})).toContain('Gross margin change: -2.5 percentage points');});
