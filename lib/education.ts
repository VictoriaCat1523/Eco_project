import { LESSONS, MINI_GAMES } from './educationData';
import type { Profile } from './types';
export type EducationProgress=Record<string,number>;
export const COURSES=[...LESSONS,...MINI_GAMES];
export function restoreEducation(value:unknown):EducationProgress {
 const result:EducationProgress={}; if(!value||typeof value!=='object')return result;
 for(const course of COURSES){const score=(value as Record<string,unknown>)[course.id];if(typeof score==='number'&&Number.isInteger(score)&&score>=0&&score<=course.questions.length)result[course.id]=score;}
 return result;
}
export function unlocked(id:string,progress:EducationProgress){const i=LESSONS.findIndex(l=>l.id===id);return i<=0|| LESSONS.slice(0,i).every(l=>(progress[l.id]??0)>=4);}
export function completeEducation(p:Profile,id:string,answers:number[]):Profile {
 const course=COURSES.find(c=>c.id===id);if(!course||!p.game||!unlocked(id,p.game.education)||!Array.isArray(answers)||answers.length!==course.questions.length||!course.questions.every((q,i)=>Number.isInteger(answers[i])&&answers[i]>=0&&answers[i]<q.options.length))return p;
 const score=course.questions.filter((q,i)=>q.correct===answers[i]).length, old=p.game.education[id]??-1;
 if(score<=old)return p;
 const first=score>=4&&old<4, xp=first?('level' in course?course.level*20:20):0;
 const education={...p.game.education,[id]:score};const badges=new Set(p.badges);
 if(LESSONS.some(l=>(education[l.id]??0)>=4))badges.add('edu_first');
 if(LESSONS.every(l=>(education[l.id]??0)>=4))badges.add('edu_master');
 if(MINI_GAMES.every(l=>(education[l.id]??0)>=4))badges.add('edu_games');
 return {...p,points:p.points+xp,badges:[...badges],game:{...p.game,education,coins:p.game.coins+xp/5}};
}
