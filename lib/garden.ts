import type { Profile } from './types';
import { freshGame, localDay, updateBadges } from './gamification';

import { PLANTS, GARDEN_SIZE } from './gardenData';
export * from './gardenData';
export function plantInGarden(p:Profile,kind:string,slot:number,now=new Date()):Profile {
  const game=p.game||freshGame(now), plant=PLANTS.find(p=>p.id===kind), garden=game.garden||[];
  if(!plant || !Number.isInteger(slot)||slot<0||slot>=GARDEN_SIZE||garden.some(p=>p.slot===slot)||game.coins<plant.cost) return p;
  return updateBadges({...p,game:{...game,coins:game.coins-plant.cost,garden:[...garden,{slot,kind,waters:0,lastWater:''}]}});
}
export function waterPlant(p:Profile,slot:number,now=new Date()):Profile {
  const game=p.game, garden=game?.garden||[], item=garden.find(p=>p.slot===slot), plant=PLANTS.find(p=>p.id===item?.kind), today=localDay(now);
  if(!game||!item||!plant||item.waters>=plant.waters||item.lastWater>=today) return p;
  return updateBadges({...p,game:{...game,garden:garden.map(v=>v.slot===slot?{...v,waters:v.waters+1,lastWater:today}:v)}});
}
export function movePlant(p:Profile,from:number,to:number):Profile {
  const game=p.game,garden=game?.garden||[];
  if(!game||!Number.isInteger(to)||to<0||to>=GARDEN_SIZE||!garden.some(v=>v.slot===from)||garden.some(v=>v.slot===to)) return p;
  return {...p,game:{...game,garden:garden.map(v=>v.slot===from?{...v,slot:to}:v)}};
}

/** Water every eligible plant once, preserving the daily limit. */
export function waterAllPlants(p:Profile,now=new Date()):Profile {
  return (p.game?.garden||[]).reduce((state,item)=>waterPlant(state,item.slot,now),p);
}
/** Remove a plant without refund; previously earned achievements stay unlocked. */
export function removePlant(p:Profile,slot:number):Profile {
  const game=p.game;
  if(!game || !game.garden.some(item=>item.slot===slot)) return p;
  return {...p,game:{...game,garden:game.garden.filter(item=>item.slot!==slot)}};
}
