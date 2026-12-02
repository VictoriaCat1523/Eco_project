'use client';
import { createContext, useContext, useEffect, useState, useCallback, useRef, ReactNode } from 'react';
import type { Profile, ActionRecord } from '@/lib/types';
import { defaultProfile, loadProfile, saveProfile, loadActions, saveActions } from '@/lib/profileStore';
import { ACTIVITIES, Activity, localDay, freshGame, rollGame, recordActivity, claimQuest, buyReward, equipReward, updateBadges } from '@/lib/gamification';
import { plantInGarden, waterPlant, movePlant, waterAllPlants, removePlant } from '@/lib/garden';
import { completeEducation } from '@/lib/education';
import { applyTheory, type TheoryEvent } from '@/lib/theory/progress';
import type { Principle } from '@/lib/types';
import { toast } from '@/hooks/use-toast';
interface ProfileContextValue {
  profile: Profile; actions: ActionRecord[]; ready: boolean;
  addPoints: (activity: Activity, title: string, options?: {perfect?:boolean; gifted?:boolean}) => void;
  claim: (id:string)=>void; purchase: (id:string)=>void; equip: (id:string)=>void;
  plant: (kind:string,slot:number)=>boolean; water: (slot:number)=>boolean; move: (from:number,to:number)=>boolean;
  waterAll: ()=>boolean; remove: (slot:number)=>boolean;
  finishEducation: (id:string,answers:number[])=>number;
  theoryAction:(id:Principle,event:TheoryEvent)=>void;
  newBadges: string[]; clearNewBadges: ()=>void;
}
const ProfileContext=createContext<ProfileContextValue|null>(null);
export function useProfile(){const ctx=useContext(ProfileContext); if(!ctx) throw new Error('Missing ProfileProvider'); return ctx;}
function visit(p:Profile, now:Date):Profile {
  const today=localDay(now), yesterday=new Date(now); yesterday.setDate(yesterday.getDate()-1);
  const streakDays=p.lastVisit===today?Math.max(1,p.streakDays):p.lastVisit===localDay(yesterday)?p.streakDays+1:1;
  return updateBadges({...p,streakDays,lastVisit:today,game:rollGame(p.game||freshGame(now),now)});
}
export function ProfileProvider({children}:{children:ReactNode}){
  const [profile,setProfile]=useState(defaultProfile), [actions,setActions]=useState<ActionRecord[]>([]), [ready,setReady]=useState(false), [newBadges,setNewBadges]=useState<string[]>([]);
  const ref=useRef(defaultProfile);
  const commit=useCallback((next:Profile)=>{
    const earned=next.badges.filter(b=>!ref.current.badges.includes(b));
    ref.current=next; saveProfile(next); setProfile(next);
    if(earned.length){setNewBadges(old=>[...old,...earned]); toast({title:'Новое достижение!',description:`Получено: ${earned.length}`});}
  },[]);
  useEffect(()=>{
    const next=visit(loadProfile(),new Date()); ref.current=next; setProfile(next); saveProfile(next); setActions(loadActions()); setReady(true);
    const refresh=()=>{const now=new Date(); if(ref.current.lastVisit!==localDay(now)) commit(visit(ref.current,now));};
    const timer=setInterval(refresh,30000); window.addEventListener('focus',refresh);
    return()=>{clearInterval(timer);window.removeEventListener('focus',refresh);};
  },[commit]);
  const log=useCallback((type:ActionRecord['type'],title:string,points:number)=>{
    const rec:ActionRecord={id:`${Date.now()}-${Math.random().toString(36).slice(2)}`,type,title,points,date:new Date().toISOString()};
    setActions(old=>{const next=[rec,...old].slice(0,100);saveActions(next);return next;});
  },[]);
  const addPoints=useCallback((activity:Activity,title:string,options?:{perfect?:boolean;gifted?:boolean})=>{
    if(!ready)return; const now=new Date(), prev=visit(ref.current,now), next=recordActivity(prev,activity,now);
    commit(updateBadges(next,activity,options?.perfect,options?.gifted));
    if(next===prev){toast({title:'Дневной лимит баллов достигнут',description:'Можно продолжать пользоваться разделом без начисления баллов.'});return;}
    log(ACTIVITIES[activity].type,title,ACTIVITIES[activity].points);
    toast({title:`+${ACTIVITIES[activity].points} баллов`,description:'Прогресс заданий обновлён.'});
  },[ready,commit,log]);
  const claim=useCallback((id:string)=>{if(!ready)return;const now=new Date(),prev=visit(ref.current,now),next=claimQuest(prev,id,now);commit(updateBadges(next));if(next!==prev){log('other','Награда за задание',next.points-prev.points);toast({title:'Награда получена!'});}},[ready,commit,log]);
  const purchase=useCallback((id:string)=>{if(!ready)return;const prev=ref.current,next=buyReward(prev,id);if(next!==prev){commit(updateBadges(next));toast({title:'Новый титул открыт!'});}},[ready,commit]);
  const equip=useCallback((id:string)=>{if(ready)commit(equipReward(ref.current,id));},[ready,commit]);
  const gardenChange=useCallback((change:(p:Profile)=>Profile)=>{if(!ready)return false;const prev=ref.current,next=change(prev);if(next===prev)return false;commit(next);return true;},[ready,commit]);
  const plant=useCallback((kind:string,slot:number)=>gardenChange(p=>plantInGarden(p,kind,slot)),[gardenChange]);
  const water=useCallback((slot:number)=>gardenChange(p=>waterPlant(p,slot)),[gardenChange]);
  const move=useCallback((from:number,to:number)=>gardenChange(p=>movePlant(p,from,to)),[gardenChange]);
  const waterAll=useCallback(()=>gardenChange(p=>waterAllPlants(p)),[gardenChange]);
  const remove=useCallback((slot:number)=>gardenChange(p=>removePlant(p,slot)),[gardenChange]);
  const finishEducation=useCallback((id:string,answers:number[])=>{if(!ready)return 0;const prev=ref.current,next=completeEducation(prev,id,answers);if(next!==prev){commit(updateBadges(next));const xp=next.points-prev.points;if(xp)log('game','Награда за обучение',xp);return xp;}return 0;},[ready,commit,log]);
  const theoryAction=useCallback((id:Principle,event:TheoryEvent)=>{if(!ready)return;const prev=ref.current,next=applyTheory(prev,id,event);if(next!==prev){commit(next);const xp=next.points-prev.points;if(xp){log('game','Теория '+id,xp);toast({title:`+${xp} XP`,description:'Прогресс теории сохранён.'});}}},[ready,commit,log]);
  const clearNewBadges=useCallback(()=>setNewBadges([]),[]);
  return <ProfileContext.Provider value={{profile,actions,ready,addPoints,claim,purchase,equip,plant,water,move,waterAll,remove,finishEducation,theoryAction,newBadges,clearNewBadges}}>{children}</ProfileContext.Provider>;
}
