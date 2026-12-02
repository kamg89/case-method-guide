import {describe,it,expect} from 'vitest';
import {guideProgress,previousPage} from '../src/navigation';
import {learningPages} from '../src/LearningPages';
import {legacyLearningPages} from '../src/LearningPagesV3';

describe('guide navigation',()=>{
 const pages=[[{},{}],[{feedback:true},{}],[{feedback:true}]];
 it('goes back across stage boundaries to the preceding screen',()=>{
  expect(previousPage(pages,{stage:1,page:0,feedback:false})).toEqual({stage:0,page:1,feedback:false});
  expect(previousPage(pages,{stage:2,page:0,feedback:false})).toEqual({stage:1,page:1,feedback:false});
  expect(previousPage(pages,{stage:1,page:1,feedback:false})).toEqual({stage:1,page:0,feedback:true});
  expect(previousPage(pages,{stage:1,page:0,feedback:true})).toEqual({stage:1,page:0,feedback:false});
  expect(previousPage(pages,{stage:0,page:0,feedback:false})).toBeNull();
 });
 it('counts feedback screens and reserves full progress for acknowledged completion',()=>{
  expect(guideProgress(pages,{stage:1,page:0,feedback:true})).toEqual({total:7,value:3,page:4,remaining:3});
  expect(guideProgress(pages,{stage:2,page:0,feedback:true})).toEqual({total:7,value:6,page:7,remaining:0});
  expect(guideProgress(pages,{stage:2,page:0,feedback:true},true).value).toBe(7);
 });
 it('derives progress from each saved lesson version, including its feedback pages',()=>{
  const all=(factory:typeof learningPages)=>Array.from({length:8},(_,s)=>factory({s,a:{},field:()=>null,options:()=>null,set:()=>()=>{},initialLocked:false,invalid:[]}));
  expect(guideProgress(all(learningPages),{stage:0,page:0,feedback:false}).total).toBe(29);
  expect(guideProgress(all(legacyLearningPages),{stage:0,page:0,feedback:false}).total).toBe(75);
 });
});
