// Slot model and color rules adapted from Clueless pages/saved.tsx.
import type {Item} from '../types.ts';import {isCompatible} from './colors.ts';
export const slotCategories:Record<string,string[]>={headwear:['Headwear','Eyewear','Hat','Sunglasses'],top:['Top','One Piece','Outerwear','Upper-clothes','Dress'],bottom:['Bottom','Pants','Skirt'],shoes:['Shoe','Left-shoe','Right-shoe'],accessory:['Bag','Belt','Scarf','Accessory','Other']};
export const isDress=(i?:Item)=>!!i&&['One Piece','Dress'].includes(i.category||'');
export function compose(data:Item[],fixed:Record<string,string>={},random= Math.random){const selected:Record<string,string>={};
for(const [slot,id] of Object.entries(fixed)){if(data.some(i=>i.id===id&&slotCategories[slot]?.includes(i.category||''))&&!Object.values(selected).includes(id))selected[slot]=id}
if(isDress(data.find(i=>i.id===selected.top)))delete selected.bottom;
for(const slot of ['top','bottom','shoes','headwear','accessory']){
if(selected[slot]||(slot==='bottom'&&isDress(data.find(i=>i.id===selected.top))))continue;
const candidates=data.filter(i=>slotCategories[slot].includes(i.category||'')&&!Object.values(selected).includes(i.id)&&!(slot==='top'&&selected.bottom&&isDress(i)));
const colors=Object.values(selected).map(id=>data.find(i=>i.id===id)?.color).filter(Boolean) as string[];
const compatible=candidates.filter(i=>!i.color||colors.every(c=>isCompatible(i.color!,c)));
const choices=compatible.length?compatible:candidates;if(choices.length)selected[slot]=choices[Math.min(choices.length-1,Math.floor(random()*choices.length))].id;
}return selected}

