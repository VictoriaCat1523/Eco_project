import type { Profile, Principle } from '../types';
import { freshGame, updateBadges } from '../gamification';
import { THEORY, getTheory } from './content';
import type { ModuleProgress, TheoryProgress } from './types';
export const emptyModule=():ModuleProgress=>({blocks:[],poll:null,answers:{},mistakes:false,finished:false});
export function restoreTheory(raw:unknown):TheoryProgress {
 const result:TheoryProgress={}; if(!raw||typeof raw!=='object')return result;
 for(const t of THEORY){const x=(raw as Record<string,any>)[t.id];if(!x||typeof x!=='object')continue;
 const answers:Record<number,number>={};t.questions.forEach((q,i)=>{if(x.answers?.[i]===q.correct)answers[i]=q.correct;});
 const blocks:number[]=Array.isArray(x.blocks)?Array.from(new Set<number>(x.blocks.filter((n:unknown)=>Number.isInteger(n)&&Number(n)>=1&&Number(n)<=7))):[];
 result[t.id]={blocks,poll:Number.isInteger(x.poll)&&x.poll>=0&&x.poll<t.facts.length?x.poll:null,answers,mistakes:x.mistakes===true,finished:x.finished===true&&blocks.length===7&&Object.keys(answers).length===t.questions.length&&Number.isInteger(x.poll)&&x.poll>=0&&x.poll<t.facts.length};}
 return result;
}
export type TheoryEvent={kind:'block';index:number}|{kind:'poll';index:number}|{kind:'answer';index:number;choice:number}|{kind:'finish'};
export function applyTheory(p:Profile,id:Principle,event:TheoryEvent):Profile {
 const t=getTheory(id);if(!t)return p;const g=p.game||freshGame(),progress=g.theory||{},old=progress[id]||emptyModule();const n:ModuleProgress={...old,blocks:[...old.blocks],answers:{...old.answers}};let xp=0;
 if(event.kind==='block'){if(!Number.isInteger(event.index)||event.index<1||event.index>7||n.blocks.includes(event.index))return p;n.blocks.push(event.index);xp=10;}
 if(event.kind==='poll'){if(n.poll!==null||!Number.isInteger(event.index)||!t.facts[event.index])return p;n.poll=event.index;xp=5;}
 if(event.kind==='answer'){const q=t.questions[event.index];if(!q||!Number.isInteger(event.choice)||!q.options[event.choice]||n.answers[event.index]!==undefined)return p;if(event.choice===q.correct){n.answers[event.index]=event.choice;xp=20;}else n.mistakes=true;}
 if(event.kind==='finish'){if(n.finished||n.blocks.length!==7||Object.keys(n.answers).length!==t.questions.length||n.poll===null)return p;n.finished=true;xp=30;}
 const theory={...progress,[id]:n};const badges=new Set(p.badges);if(n.blocks.length)badges.add('theory_first');if(n.finished)badges.add('theory_'+id);if(THEORY.every(t=>theory[t.id]?.finished)){badges.add('theory_master');if(THEORY.every(t=>!theory[t.id]?.mistakes))badges.add('theory_perfect');}
 return updateBadges({...p,points:p.points+xp,badges:[...badges],game:{...g,theory,coins:g.coins+Math.floor(xp/5)}});
}
