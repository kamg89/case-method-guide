import {describe,it,expect} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import {learningPages} from '../src/LearningPages';
import {version4LearningPages} from '../src/LearningPagesV4';
import {Debrief} from '../src/Debrief';
import {caseSections} from '../src/case';
import {CaseText} from '../src/components';
import {required} from '../shared/lesson';
describe('investment decision and debrief',()=>{
 const props={a:{},field:(_id:string,label:string)=><label>{label}</label>,options:()=>null,set:()=>()=>{},initialLocked:false,invalid:[]};
 const titles=['A case for selective stores','A case for digital expansion','A case for staged investment'];
 it('keeps the choice and compromise together on the original page',()=>{
  for(const lesson of [learningPages,version4LearningPages]){
   const choice=lesson({...props,s:4}).find(p=>p.fields.includes('recommendation'))!;
   expect(choice.title).toBe('Choose and name the compromise');
   expect(choice.fields).toEqual(['recommendation','tradeoff']);
   expect(renderToStaticMarkup(<>{choice.body}</>)).toContain('What compromise are you making?');
  }
 });
 it('gives three equally prominent arguments and distinguishes hypothetical orders from evidence',()=>{
  for(const lesson of [learningPages,version4LearningPages]){
   const page=lesson({...props,s:7})[0];
   expect(page.title).toBe('Different conclusions, disciplined reasoning');
   expect(page.fields).toEqual([]);
   const body=renderToStaticMarkup(<>{page.body}</>);
   expect([...body.matchAll(/<h2[^>]*>([^<]+)<\/h2>/g)].map(m=>m[1])).toEqual(titles);
   expect(body).toContain((194*52).toLocaleString('en-US'));
   expect(body).toContain('extra order is an assumption');
  }
 });
 it('retains the reasoning for all three positions when the debrief is reopened',()=>{
  const full=renderToStaticMarkup(<Debrief/>);
  for(const title of titles)expect(full).toContain('<h3>'+title+'</h3>');
  for(const term of ['Evidence','Assumption','Compromise','What could change the choice']){
   expect(full.split('<dt>'+term+'</dt>')).toHaveLength(4);
  }
  expect(full).toContain('hypothetical');
  expect(full).toContain('software and training costs');
  for(const part of [0,1,2] as const){
   const previous=renderToStaticMarkup(<Debrief part={part}/>);
   expect(previous).toContain([titles[0],titles[2],titles[1]][part]);
  }
 });
});
describe('short page structure',()=>{
 it('renders every stage and retains every completion requirement',()=>{for(let s=0;s<8;s++){const pages=learningPages({s,a:{},field:(id)=><textarea id={id}/>,options:(id)=><fieldset id={id}/>,set:()=>()=>{},initialLocked:false,invalid:[]});expect(pages.length).toBeGreaterThan(0);const fields=pages.flatMap(p=>p.fields);for(const key of Object.keys(required[s]))expect(fields).toContain(key);for(const page of pages){expect(renderToStaticMarkup(<>{page.body}{page.feedback}</>)).toBeTruthy();expect(page.fields.length).toBeLessThanOrEqual(3);}}});
});

describe('teach before asking for analysis',()=>{
 const pages=(s:number)=>learningPages({s,a:{},field:(id)=><textarea id={id}/>,options:(id)=><fieldset id={id}/>,set:()=>()=>{},initialLocked:false,invalid:[]});
 it('shows the same dated competition evidence in the reading and the case reference',()=>{
  const history=pages(1).find(p=>p.title==='Warby Parker and its rivals')!;
  const reading=renderToStaticMarkup(<>{history.body}</>);
  const reference=renderToStaticMarkup(<CaseText exhibits={false}/>);
  expect(reading).toContain('<h2 class="case-subheading">How competitors reached customers</h2>');
  expect(reference).toContain('<h4 class="case-subheading">How competitors reached customers</h4>');
  for(const text of ['Ray-Ban','Oakley','Persol','LensCrafters','Sunglass Hut','EssilorLuxottica','VSP','Eyeconic','Form 10-K','February 29, 2024']){
   expect(reading).toContain(text);
   expect(reference).toContain(text);
  }
 });
 it('uses competitor evidence in the existing comparison and self-review',()=>{
  const [comparison]=learningPages({s:4,a:{},field:(_id,label,hint)=><>{label} {hint}</>,options:()=>null,set:()=>()=>{},initialLocked:false,invalid:[]});
  expect(comparison.fields).toEqual(['comparison']);
  const prompt=renderToStaticMarkup(<>{comparison.body}</>);
  expect(prompt).toContain('name a competitor');
  expect(prompt).toContain('switch to Warby Parker');
  const example=renderToStaticMarkup(<>{comparison.feedback}</>);
  expect(example).toContain('Eyeconic');
  expect(example).toContain('assume');
 });
 it('defines the case and method before any academic question',()=>{const intro=pages(0);expect(intro[0].title).toBe('What is a case?');expect(renderToStaticMarkup(<>{intro[0].body}</>)).toContain('frameworks');expect(intro.flatMap(p=>p.fields)).toEqual(['privacy']);});
 it('finishes the narrative and exhibits before the first response, then frames before choosing',()=>{const read=pages(1);expect(read.every(p=>p.fields.length===0)).toBe(true);expect(read.length).toBe(caseSections.length+3);const frame=pages(2);expect(frame.findIndex(p=>p.fields.includes('initial'))).toBeGreaterThan(frame.findIndex(p=>p.fields.includes('constraint')));expect(pages(7).some(p=>p.fields.includes('notesReady'))).toBe(true);});
 it('keeps the narrative self-contained and its reading pages short',()=>{const story=caseSections.flatMap(s=>s.paragraphs).join(' ');expect(story.split(/\s+/).length).toBeGreaterThanOrEqual(900);expect(story.split(/\s+/).length).toBeLessThanOrEqual(1100);expect(story).toContain('Dave Gilboa');expect(story).not.toMatch(/imagine|your task|your recommendation|you must/i);for(const section of caseSections)expect(section.paragraphs.join(' ').split(/\s+/).length).toBeLessThan(170);});
});
