import type { Mode, HistoryEntry } from './types';
const key=(mode:Mode)=>`trio_ai_history_v1_${mode}`;
export function loadHistory(mode:Mode):HistoryEntry[]{try{const data=JSON.parse(localStorage.getItem(key(mode))||'[]');return Array.isArray(data)?data.filter(x=>x&&typeof x.subject==='string'&&Array.isArray(x.titles)&&x.titles.every((t:unknown)=>typeof t==='string')).slice(-3).map(x=>({subject:x.subject.slice(0,300),titles:x.titles.slice(0,5).map((t:string)=>t.slice(0,200))})):[];}catch{return [];}}
export function saveHistory(mode:Mode,entry:HistoryEntry){try{localStorage.setItem(key(mode),JSON.stringify([...loadHistory(mode),entry].slice(-3)));}catch{}}
