import {it,expect} from 'vitest';
import {initialAttempt} from '../shared/lesson';
import {saveStudentPreview} from '../src/studentPreview';
import {fullAnswers} from './fixtures';

it('student view enforces required checkpoints instead of preview shortcuts',()=>{
 const a=initialAttempt();
 expect(()=>saveStudentPreview(a,{},0,true)).toThrow('required responses');
 expect(()=>saveStudentPreview(a,fullAnswers(),3,true)).toThrow('preceding stage');
 expect(()=>saveStudentPreview(a,fullAnswers(),0,false,true)).toThrow('every stage');
});
it('student view completes all stages and hides submitted test answers',()=>{
 let a=initialAttempt();const answers=fullAnswers();
 for(let stage=0;stage<8;stage++)a=saveStudentPreview(a,answers,stage,true);
 expect(()=>saveStudentPreview(a,{...answers,initial:'digital'},7)).toThrow('first judgment');
 expect(()=>saveStudentPreview(a,{...answers,aiUse:''},7,false,true)).toThrow('disclosure');
 a=saveStudentPreview(a,answers,7,false,true);
 expect(a.completed_at).toBeTruthy();expect(a.responses).toEqual({});
 expect(()=>saveStudentPreview(a,answers,7)).toThrow('complete');
});
