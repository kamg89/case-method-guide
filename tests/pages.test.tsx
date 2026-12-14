import {describe,it,expect} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import {learningPages} from '../src/LearningPages';
import {version4LearningPages} from '../src/LearningPagesV4';
import {Debrief} from '../src/Debrief';
import {caseSections} from '../src/case';
import {CaseText} from '../src/components';
import {LessonView} from '../src/Lesson';
import {initialAttempt,required} from '../shared/lesson';
function finalLesson(){
 return {
  attempt:initialAttempt(),answers:{},stage:7,name:'Student',cohort:null,status:'',error:'',conflict:null,busy:false,
  update:()=>{},save:async()=>true,navigate:async()=>true,resolve:async()=>{},reload:async()=>{},event:()=>{},
 };
}
it('shows a single completion confirmation after all the preparation materials',()=>{
 const lesson=finalLesson();
 const before=renderToStaticMarkup(<LessonView l={lesson}/>);
 expect(before).toContain('Guide progress');
 expect(before).not.toContain('Exercise complete');
 lesson.attempt.completed_at=new Date().toISOString();
 lesson.status='Completion recorded';
 const after=renderToStaticMarkup(<LessonView l={lesson}/>);
 expect(after).not.toContain('Guide progress');
 expect(after).not.toContain('Completion recorded');
 expect(after.match(/Exercise complete/g)).toHaveLength(1);
 const title=after.indexOf('<h2 id="completion-title">Exercise complete</h2>');
 for(const item of ['Download the checklist','Download sample preparation notes','Listen to the episode','Read the debrief again','Use the sample notes as an example.']){
  expect(after).toContain(item);
  expect(after.indexOf(item)).toBeLessThan(title);
 }
 expect(after.indexOf('Your completion has been recorded.')).toBeGreaterThan(title);
});
it('offers the optional podcast only after completion',()=>{
 const lesson=finalLesson();
 const url='https://freakonomics.com/podcast/why-do-your-eyeglasses-cost-1000/';
 expect(renderToStaticMarkup(<LessonView l={lesson}/>)).not.toContain(url);
 lesson.attempt.completed_at=new Date().toISOString();
 const completed=renderToStaticMarkup(<LessonView l={lesson}/>);
 expect(completed).toContain('Optional listening');
 expect(completed).toContain('Curious to know more?');
 expect(completed).toContain('images/freakonomics-radio.jpg');
 expect(completed).toContain('Listen to the episode');
 expect(completed).toContain(`href="${url}" target="_blank" rel="noopener noreferrer"`);
 expect(completed).toContain('Why Do Your Eyeglasses Cost $1,000?');
});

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
 const pages=(s:number,a:Record<string,string>={})=>learningPages({s,a,field:(id)=><textarea id={id}/>,options:(id)=><fieldset id={id}/>,set:()=>()=>{},initialLocked:false,invalid:[]});
 it('introduces the business model before an independent industry page in the reading and reference',()=>{
  const read=pages(1);
  const background=read.findIndex(p=>p.title==='How Warby Parker began');
  expect(background).toBe(1);
  expect(read[background+1].title).toBe('Industry and competitors');
  expect(read[background+2].title).toBe('The financial position');
  const history=renderToStaticMarkup(<>{read[background].body}</>);
  const industry=renderToStaticMarkup(<>{read[background+1].body}</>);
  const reference=renderToStaticMarkup(<CaseText exhibits={false}/>);
  expect(reference.indexOf(read[background].title)).toBeLessThan(reference.indexOf('Industry and competitors'));
  for(const text of ['$700','Wharton','Andrew Hunt','Jeffrey Raider','markup','February 2010','$95','Home Try-On','Philadelphia','2013']){
   expect(history).toContain(text);
   expect(reference).toContain(text);
  }
  expect(industry).not.toContain('Home Try-On');
  expect(history).toContain('dining table');
  expect(renderToStaticMarkup(<>{pages(3)[0].feedback}</>)).toContain('dining table');
  for(const text of ['Ray-Ban','Oakley','Persol','LensCrafters','Sunglass Hut','EssilorLuxottica','VSP','Eyeconic','Form 10-K','February 29, 2024','Vision Council']){
   expect(industry).toContain(text);
   expect(reference).toContain(text);
  }
  expect(history).not.toContain('LensCrafters');
 });
 it('keeps each illustration and exhibit link with its own section after the page split',()=>{
  const read=pages(1);
  const photos=['warby-storefront','warby-founders','essilorluxottica-display',null,'warby-store-interior','warby-online-shopping',null,null];
  expect(caseSections).toHaveLength(photos.length);
  photos.forEach((file,i)=>{
   const markup=renderToStaticMarkup(<>{read[i].body}</>);
   expect(markup).toContain('Case date · March 1, 2024');
   if(file)expect(markup).toContain(`${file}.png`);
   else expect(markup).not.toContain('<img');
   expect(markup.includes('class="exhibit-footnote"')).toBe(read[i].title==='The financial position');
   if(i===3||i===7)expect(markup).toContain(`aria-haspopup="dialog">Exhibit ${i===3?1:3}</button>`);
  });
 });
 it('connects each recommendation to a specific competitive challenge and a possible response',()=>{
  for(const [recommendation,threat,test] of [['stores','local practice','profit'],['digital','Eyeconic','orders'],['staged','LensCrafters','site']]){
   const page=pages(5,{recommendation})[0];
   expect(renderToStaticMarkup(<>{page.body}</>)).toContain(threat);
   expect(renderToStaticMarkup(<>{page.feedback}</>)).toContain(test);
  }
  const debate=renderToStaticMarkup(<>{pages(6)[0].body}</>);
  const evidence=renderToStaticMarkup(<>{pages(1)[caseSections.length+1].body}</>);
  for(const part of [evidence,debate])expect(part).toContain('prescriptions from other doctors');
  expect(debate).toContain('aria-haspopup="dialog">Exhibit 2</button>');
  for(const phrase of ['Morgan','appointment','Riley','Eyeconic'])expect(debate).toContain(phrase);
  const debrief=renderToStaticMarkup(<>{pages(7)[0].body}</>);
  for(const phrase of ['local practices','Eyeconic','rival'])expect(debrief).toContain(phrase);
 });
 it('uses competitor evidence in the existing comparison and self-review',()=>{
  const [comparison]=learningPages({s:4,a:{},field:(_id,label,hint)=><>{label} {hint}</>,options:()=>null,set:()=>()=>{},initialLocked:false,invalid:[]});
  expect(comparison.fields).toEqual(['comparison']);
  const prompt=renderToStaticMarkup(<>{comparison.body}</>);
  expect(prompt).toContain('aria-haspopup="dialog">Industry and competitors</button>');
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
