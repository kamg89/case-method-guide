export type PageInfo = {feedback?: unknown};
export type GuidePosition = {stage:number;page:number;feedback:boolean};

export function guideProgress(stages:PageInfo[][],position:GuidePosition,complete=false){
 const size=(pages:PageInfo[])=>pages.reduce((n,p)=>n+1+(p.feedback?1:0),0);
 const total=stages.reduce((n,pages)=>n+size(pages),0);
 const before=stages.slice(0,position.stage).reduce((n,pages)=>n+size(pages),0)+size(stages[position.stage].slice(0,position.page));
 const index=before+(position.feedback?1:0);
 return {total,value:complete?total:index,page:Math.min(total,index+1),remaining:complete?0:Math.max(0,total-index-1)};
}

export function previousPage(stages:PageInfo[][],position:GuidePosition):GuidePosition|null{
 if(position.feedback)return {...position,feedback:false};
 if(position.page>0){const page=position.page-1;return {...position,page,feedback:!!stages[position.stage][page].feedback};}
 if(position.stage>0){const stage=position.stage-1,page=stages[stage].length-1;return {stage,page,feedback:!!stages[stage][page].feedback};}
 return null;
}
