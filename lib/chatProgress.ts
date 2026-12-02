import { levelFor, type Profile } from './types';
import { QUESTS, questStatus, freshGame, rollGame } from './gamification';
import { COURSES } from './education';
import { PLANTS } from './gardenData';
export function describeProgress(p: Profile, now = new Date()) {
  const g = rollGame(p.game || freshGame(now), now);
  return JSON.stringify({ level:levelFor(p.points).name, xp:p.points, coins:g.coins, streak:p.streakDays,
    actions:{reduce:p.reduceCount,reuse:p.reuseCount,recycle:p.recycleCount},
    quests:QUESTS.map(q=>({name:q.name,target:q.target,...questStatus(g,q),xp:q.xp,coins:q.coins,section:q.href})),
    education:COURSES.map(c=>({name:c.title,best:g.education[c.id]??null,passed:(g.education[c.id]??0)>=4})),
    theory:g.theory||{}, garden:g.garden.map(v=>({name:PLANTS.find(p=>p.id===v.kind)?.name,slot:v.slot+1,waters:v.waters,wateredToday:v.lastWater===g.day})),
    plants:PLANTS.map(p=>({name:p.name,cost:p.cost,waters:p.waters})), badges:p.badges.length });
}
