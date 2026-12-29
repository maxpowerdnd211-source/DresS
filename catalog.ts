import type {Item} from '../types.ts';
export const categories:Record<string,string>={Top:'Maglie e camicie',Bottom:'Pantaloni e gonne','One Piece':'Abiti',Shoe:'Scarpe',Headwear:'Cappelli',Accessory:'Accessori',Bag:'Borse',Other:'Altro'};
export function searchItems(items:Item[],query:string,category=''){const q=query.trim().toLocaleLowerCase('it');return items.filter(i=>(!category||i.category===category)&&[i.name,i.barcode,i.category].some(v=>v?.toLocaleLowerCase('it').includes(q)||!q))}

