import type { Mode, Result } from './types';
export function safeParseJSON(text: string): unknown | null {
  if (typeof text !== 'string' || text.length > 100000) return null;
  try { return JSON.parse(text); } catch {}
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced) { try { return JSON.parse(fenced[1]); } catch {} }
  // Find a balanced object, respecting quoted braces and escaped quotes.
  for (let start=text.indexOf('{'); start>=0; start=text.indexOf('{',start+1)) {
    let depth=0, quoted=false, escaped=false;
    for(let i=start;i<text.length;i++) { const c=text[i];
      if(quoted){if(escaped)escaped=false;else if(c==='\\')escaped=true;else if(c==='"')quoted=false;continue;}
      if(c==='"')quoted=true;else if(c==='{')depth++;else if(c==='}' && --depth===0){try{return JSON.parse(text.slice(start,i+1));}catch{break;}}
    }
    // Don't repeatedly scan arbitrarily long malformed model output.
    if(start>1000)break;
  }
  return null;
}
const obj=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const str=(v:unknown):v is string=>typeof v==='string'&&v.trim().length>0&&v.length<=800;
const fields=(v:Record<string,unknown>,keys:string[])=>keys.every(k=>str(v[k]));
const list=(v:unknown,min=0,max=8):v is string[]=>Array.isArray(v)&&v.length>=min&&v.length<=max&&v.every(str);
const difficulty=(v:unknown)=>['легко','средне','сложно'].includes(v as string);
const norm=(s:string)=>s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
export function titles(result:Result):string[]{return 'options'in result?result.options.map(x=>x.title):'ideas'in result?result.ideas.map(x=>x.idea):[];}
export function repeats(result:Result, history:string[]):boolean {const old=new Set(history.map(norm));return titles(result).some(t=>old.has(norm(t)));}
export function validateResult(mode:Mode,v:unknown):Result|null {
  if(!obj(v)||!str(v.object)||typeof v.recognized!=='boolean'||typeof v.confidence!=='number'||!Number.isFinite(v.confidence)||v.confidence<0||v.confidence>1||!(v.warning===null||str(v.warning)))return null;
  if(!v.recognized && !str(v.warning))return null;
  if(mode==='sort')return ['пластик','стекло','бумага','картон','металл','органика','текстиль','опасные отходы','несортируемое','не определено'].includes(v.material as string)&&fields(v,['material','bin','preparation','secondLife','ecoFact'])&&list(v.alternatives)&& (v.confidence>=0.6 || !v.recognized || v.alternatives.length>0) ? v as unknown as Result:null;
  const arr=mode==='evaluate'?v.options:v.ideas;
  if(!Array.isArray(arr)||arr.length>5||(!v.recognized&&arr.length!==0)|| (v.recognized&&arr.length<3&&!str(v.warning)))return null;
  if(mode==='evaluate'){
    if(!['новое','хорошее','требует ремонта','не подлежит восстановлению','неизвестно'].includes(v.condition as string)||!fields(v,['condition','ecoSummary'])||!arr.every(x=>obj(x)&&fields(x,['title','description','where','condition','price','time','ecoEffect'])&&difficulty(x.difficulty)&&['подарить','починить','продать','переделать','сдать'].includes(x.type as string)))return null;
    if(new Set(arr.map(x=>x.type)).size!==arr.length)return null;
  }else{
    if(!arr.every(x=>obj(x)&&fields(x,['idea','time','ecoEffect'])&&typeof x.imagePrompt==='string'&&x.imagePrompt.length<=800&&difficulty(x.difficulty)&&list(x.instruction,2,4)&&list(x.materials,0,8)&&['декор','быт','подарок','детская','одежда'].includes(x.category as string)))return null;
    if(new Set(arr.map(x=>x.category)).size!==arr.length)return null;
  }
  const result=v as unknown as Result; const names=titles(result).map(norm);return new Set(names).size===names.length?result:null;
}
