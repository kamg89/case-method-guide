import {useRef,useState} from 'react';
import {initialAttempt,type Answers} from '../shared/lesson';
import {saveStudentPreview} from './studentPreview';
import type {useLearning} from './useLearning';

// Both admin views are memory-only and mounted after server authorization.
// Student view applies the same required responses without touching a roster.
export function usePreviewLearning(studentView=false):ReturnType<typeof useLearning>{
 const [attempt,setAttempt]=useState(initialAttempt);
 const [answers,setAnswers]=useState<Answers>(():Answers=>studentView?{}:{recommendation:'stores',finalChoice:'stores'});
 const [stage,setStage]=useState(0),[error,setError]=useState('');
 const ar=useRef(attempt),draft=useRef(answers),stageRef=useRef(stage);
 function accept(next:typeof attempt){ar.current=next;setAttempt(next);}
 return {
  attempt,answers,stage,name:studentView?'Student view':'Admin preview',cohort:null,
  status:studentView?'Test only · Saved in this view':'Preview only · No student records',error,conflict:null,busy:false,
  update:(key,value)=>{draft.current={...draft.current,[key]:value};setAnswers(draft.current);setError('');},
  save:async(checkpoint=false,submit=false)=>{
   try{
    const next=studentView?saveStudentPreview(ar.current,draft.current,stageRef.current,checkpoint,submit):{...ar.current,stage:stageRef.current,responses:{...draft.current},completed_at:submit?new Date().toISOString():null};
    accept(next);setError('');
    if(studentView&&submit){draft.current={};setAnswers({});}
    return true;
   }catch(e){setError((e as Error).message);return false;}
  },
  navigate:async(next)=>{
   if(studentView&&(ar.current.completed_at||next>Math.max(-1,...ar.current.checkpoints)+1))return false;
   stageRef.current=next;setStage(next);accept({...ar.current,stage:next,completed_at:null});setError('');return true;
  },
  resolve:async()=>{},event:()=>{},reload:async()=>{},
 };
}
