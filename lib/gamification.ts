import { restoreTheory } from './theory/progress';
import type { TheoryProgress } from './theory/types';
import { restoreEducation, type EducationProgress } from './education';
import { restoreGarden, gardenMatureCount } from './gardenData';
import type { GardenPlant } from './gardenData';
import type { Profile } from './types';

export const ACTIVITIES = {
  scan: { points: 10, limit: 3, type: 'recycle' },
  audit: { points: 30, limit: 1, type: 'reduce' },
  purchase: { points: 10, limit: 2, type: 'reduce' },
  reuse: { points: 25, limit: 1, type: 'reuse' },
  diy: { points: 15, limit: 1, type: 'reuse' },
  quiz: { points: 20, limit: 1, type: 'game' },
  sorting: { points: 20, limit: 1, type: 'game' },
} as const;
export type Activity = keyof typeof ACTIVITIES;
export interface GameProgress {
  day: string;
  week: string;
  daily: Partial<Record<Activity, number>>;
  weekly: Partial<Record<Activity, number>>;
  dailyClaimed: string[];
  weeklyClaimed: string[];
  completed: number;
  coins: number;
  rewards: string[];
  title: string;
  garden: GardenPlant[];
  education: EducationProgress;
  theory?: TheoryProgress;
}
export function localDay(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
}
export function weekStart(date: Date) {
  const monday = new Date(date); monday.setDate(monday.getDate() - (monday.getDay()+6)%7); return localDay(monday);
}
export function freshGame(now = new Date()): GameProgress {
  return {day: localDay(now), week: weekStart(now), daily: {}, weekly: {}, dailyClaimed: [], weeklyClaimed: [], completed: 0, coins: 0, rewards: [], title: '', garden: [], education: {}};
}
export function rollGame(game: GameProgress, now: Date): GameProgress {
  const day = localDay(now), week = weekStart(now);
  if (day === game.day && week === game.week) return game;
  return {...game, day, week, ...(day !== game.day ? {daily: {}, dailyClaimed: []} : {}), ...(week !== game.week ? {weekly: {}, weeklyClaimed: []} : {})};
}
export const QUESTS = [
  {id:'daily_scan', period:'daily', name:'Чистый старт', description:'Определи материал двух предметов', activity:'scan', target:2, xp:20, coins:10, href:'/recycle'},
  {id:'daily_quiz', period:'daily', name:'Эко-разминка', description:'Заверши экологический квиз', activity:'quiz', target:1, xp:15, coins:8, href:'/games'},
  {id:'daily_reuse', period:'daily', name:'Вторая жизнь', description:'Получи DIY-идею', activity:'diy', target:1, xp:15, coins:8, href:'/reuse'},
  {id:'weekly_scan', period:'weekly', name:'Неделя сортировки', description:'Определи материал десяти предметов', activity:'scan', target:10, xp:80, coins:40, href:'/recycle'},
  {id:'weekly_audit', period:'weekly', name:'Осознанные привычки', description:'Пройди три эко-аудита', activity:'audit', target:3, xp:60, coins:30, href:'/reduce'},
  {id:'weekly_game', period:'weekly', name:'Тренировка сортировки', description:'Заверши три мини-игры', activity:'sorting', target:3, xp:60, coins:30, href:'/games'},
] as const;
export const REWARDS = [
  {id:'guardian', name:'Хранитель природы', cost:30},
  {id:'forest', name:'Друг леса', cost:60},
  {id:'planet', name:'Посол планеты', cost:100},
] as const;
export function questStatus(game: GameProgress, q: typeof QUESTS[number]) {
  const daily = q.period === 'daily';
  return {progress: Math.min(q.target, (daily ? game.daily : game.weekly)[q.activity] || 0), claimed: (daily ? game.dailyClaimed : game.weeklyClaimed).includes(q.id)};
}
export function recordActivity(p: Profile, activity: Activity, now: Date): Profile {
  const g = rollGame(p.game || freshGame(now), now), rule = ACTIVITIES[activity];
  const count = g.daily[activity] || 0;
  if (count >= rule.limit) return p;
  return {...p, points:p.points+rule.points, reduceCount:p.reduceCount+Number(rule.type==='reduce'), reuseCount:p.reuseCount+Number(rule.type==='reuse'), recycleCount:p.recycleCount+Number(rule.type==='recycle'), game:{...g, coins:g.coins+Math.floor(rule.points/5), daily:{...g.daily,[activity]:count+1}, weekly:{...g.weekly,[activity]:(g.weekly[activity]||0)+1}}};
}
export function claimQuest(p: Profile, id: string, now: Date): Profile {
  const q = QUESTS.find(q=>q.id===id); if (!q) return p;
  const g = rollGame(p.game || freshGame(now),now), status=questStatus(g,q);
  if(status.claimed || status.progress<q.target) return p;
  const key = q.period==='daily'?'dailyClaimed':'weeklyClaimed';
  return {...p,points:p.points+q.xp,game:{...g,[key]:[...g[key],id],coins:g.coins+q.coins,completed:g.completed+1}};
}
export function buyReward(p: Profile,id:string): Profile {
  const g=p.game; const r=REWARDS.find(r=>r.id===id);
  if(!g || !r || g.rewards.includes(id) || g.coins<r.cost) return p;
  return {...p,game:{...g,coins:g.coins-r.cost,rewards:[...g.rewards,id],title:id}};
}
export function equipReward(p:Profile,id:string):Profile {
  if(!p.game || (id!=='' && !p.game.rewards.includes(id))) return p;
  return {...p,game:{...p.game,title:id}};
}
export function updateBadges(p:Profile, activity?:Activity, perfect=false, gifted=false):Profile {
  const badges=new Set(p.badges), g=p.game;
  const check=(id:string, condition:boolean)=>{if(condition) badges.add(id);};
  check('first_scan',p.recycleCount>=1); check('ten_scans',p.recycleCount>=10);
  check('quiz_passed',activity==='quiz'&&perfect); check('audit_done',activity==='audit');
  check('diy_creator',activity==='diy'); check('gifted_item',activity==='reuse'&&gifted);
  check('thousand_points',p.points>=1000); check('streak_week',p.streakDays>=7);
  check('three_principles',p.reduceCount>0&&p.reuseCount>0&&p.recycleCount>0);
  check('five_quests',(g?.completed||0)>=5); check('twenty_quests',(g?.completed||0)>=20);
  check('first_reward',(g?.rewards.length||0)>0); check('streak_month',p.streakDays>=30);
  const garden=g?.garden||[];
  check('garden_first',garden.length>=1); check('garden_grown',gardenMatureCount(garden)>=1); check('garden_diverse',new Set(garden.map(v=>v.kind)).size>=6); check('garden_full',garden.length>=12);
  return {...p,badges:[...badges]};
}
export function restoreGame(value: unknown, now = new Date()):GameProgress {
  const base=freshGame(now); if(!value || typeof value!=='object') return base;
  const v=value as Record<string,unknown>;
  const integer=(x:unknown)=>typeof x==='number'&&Number.isSafeInteger(x)&&x>=0?x:0;
  const counts=(x:unknown)=>Object.fromEntries(Object.keys(ACTIVITIES).map(k=>[k,integer(x && typeof x==='object'?(x as Record<string,unknown>)[k]:0)]));
  const ids=(x:unknown,allowed:readonly string[])=>Array.isArray(x)?[...new Set(x.filter((id):id is string=>typeof id==='string'&&allowed.includes(id)))]:[];
  const rewards=ids(v.rewards,REWARDS.map(r=>r.id));
  return rollGame({...base,day:typeof v.day==='string'?v.day:'',week:typeof v.week==='string'?v.week:'',daily:counts(v.daily),weekly:counts(v.weekly),dailyClaimed:ids(v.dailyClaimed,QUESTS.filter(q=>q.period==='daily').map(q=>q.id)),weeklyClaimed:ids(v.weeklyClaimed,QUESTS.filter(q=>q.period==='weekly').map(q=>q.id)),coins:integer(v.coins),completed:integer(v.completed),education:restoreEducation(v.education),theory:restoreTheory(v.theory),garden:restoreGarden(v.garden),rewards,title:typeof v.title==='string'&&rewards.includes(v.title)?v.title:''},now);
}
