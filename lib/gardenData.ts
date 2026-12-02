export const GARDEN_SIZE = 12;
export const PLANTS = [
  {id:'daisy', name:'Ромашка', icon:'🌼', cost:8, waters:2, description:'Цветы привлекают насекомых-опылителей.'},
  {id:'lavender', name:'Лаванда', icon:'🪻', cost:15, waters:3, description:'Ароматные цветы привлекают пчёл.'},
  {id:'sunflower', name:'Подсолнечник', icon:'🌻', cost:20, waters:3, description:'Семена служат пищей птицам.'},
  {id:'fern', name:'Папоротник', icon:'🌿', cost:25, waters:4, description:'Папоротники предпочитают влажные тенистые места.'},
  {id:'apple', name:'Яблоня', icon:'🌳', cost:40, waters:5, description:'Плодовые деревья дают пищу и укрытие животным.'},
  {id:'pine', name:'Сосна', icon:'🌲', cost:55, waters:6, description:'Хвойные деревья создают укрытие для птиц.'},
] as const;
export interface GardenPlant { slot:number; kind:string; waters:number; lastWater:string }
export function restoreGarden(value:unknown):GardenPlant[] {
  if(!Array.isArray(value)) return [];
  const result:GardenPlant[]=[];
  for(const item of value){
    if(!item || typeof item!=='object') continue;
    const plant=PLANTS.find(p=>p.id===item.kind);
    if(!plant || !Number.isInteger(item.slot) || item.slot<0 || item.slot>=GARDEN_SIZE || result.some(p=>p.slot===item.slot)) continue;
    result.push({slot:item.slot,kind:plant.id,waters:Number.isInteger(item.waters)?Math.max(0,Math.min(plant.waters,item.waters)):0,lastWater:typeof item.lastWater==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(item.lastWater)?item.lastWater:''});
  }
  return result;
}
export function gardenMatureCount(garden:GardenPlant[]){return garden.filter(v=>v.waters>=(PLANTS.find(p=>p.id===v.kind)?.waters??Infinity)).length;}
