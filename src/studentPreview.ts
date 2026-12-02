import {INITIAL_POSITION_STAGE,validateStage,readyToSubmit,type Attempt,type Answers} from '../shared/lesson';

export function saveStudentPreview(attempt:Attempt,answers:Answers,stage:number,checkpoint=false,submit=false):Attempt{
 if(attempt.completed_at)throw new Error('This test is complete.');
 if(!Number.isInteger(stage)||stage<0||stage>7||stage>Math.max(-1,...attempt.checkpoints)+1)throw new Error('Complete the preceding stage first.');
 if(attempt.checkpoints.includes(INITIAL_POSITION_STAGE))for(const key of ['initial','initialReason','initialConfidence'])if(answers[key]!==attempt.responses[key])throw new Error('Your first judgment is preserved.');
 if(checkpoint&&validateStage(stage,answers).length)throw new Error('Complete the required responses before continuing.');
 const checkpoints=checkpoint?[...new Set([...attempt.checkpoints,stage])]:attempt.checkpoints;
 if(submit&&!readyToSubmit(answers,checkpoints))throw new Error('Complete every stage and your AI disclosure before submitting.');
 return {...attempt,stage,checkpoints,responses:submit?{}:{...answers},revision:attempt.revision+1,updated_at:new Date().toISOString(),completed_at:submit?new Date().toISOString():null};
}
