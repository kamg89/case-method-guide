import type {ReactNode} from 'react';
import {ReferenceLink} from './components';

type Field = (id:string,label:string,hint?:string,rows?:number)=>ReactNode;

export function discussionPage(field:Field){
 return {
  title:'Build on a different view',
  fields:['discussionReply'],
  body:<>
   <p>Two classmates read the same detail in <ReferenceLink target={1}/>. Most Warby Parker customers had historically obtained their prescriptions from other doctors. Listen for the assumption each classmate makes about shoppers who buy elsewhere.</p>
   <div className="discussion"><p className="eyebrow">Simulated discussion · authored contributions</p>
    <p><strong>Morgan:</strong> "Think of the patients we never see. They buy glasses from their doctor before they leave the office. I'd open stores with exams so we can compete for that first appointment."</p>
    <p><strong>Riley:</strong> "Our customers already buy from us without changing doctors. I'd make it easier to upload a prescription and reserve frames for a fitting. We could win the order before it goes to Eyeconic."</p>
   </div>
   {field('discussionReply','Reply to one speaker and end with a question.','Acknowledge a useful point. Use a case detail to challenge an assumption, then ask one question that helps compare the options. Aim for 25 to 35 words.',3)}
  </>,
  feedback:<>
   <p>"Morgan, an exam could lead to a sale. But with 194 stores offering exams already, would we win more patients by opening another store or by making existing appointments easier to book?"</p>
   <p>This reply uses a case fact to compare two ways to reach patients. Does your question help the group decide between competing explanations?</p>
  </>,
 };
}
