import type {Item,Outfit} from '../types.ts';
export type Backup={format:'dress';version:1;items:Item[];outfits:Outfit[]};
const plain=(v:unknown):v is Record<string,any>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const str=(v:unknown,max:number)=>typeof v==='string'&&v.length<=max;
const pic=(v:unknown)=>v===''||(str(v,12000000)&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(v as string));
export function validateBackup(input:unknown):Backup{
if(!plain(input)||input.format!=='dress'||input.version!==1||!Array.isArray(input.items)||!Array.isArray(input.outfits)||input.items.length>5000||input.outfits.length>10000)throw Error('Formato o versione del backup non supportati.');
const ids=new Set<string>(),outIds=new Set<string>();
for(const i of input.items){if(!plain(i)||!str(i.id,100)||!i.id||ids.has(i.id)||!pic(i.src)||!Number.isFinite(i.at))throw Error('Capo o immagine non validi nel backup.');for(const key of ['name','barcode','category','sourceUrl','color'])if(i[key]!==undefined&&!str(i[key],key==='sourceUrl'?2048:200))throw Error('Metadati non validi.');if(i.color&&!/^#[a-fA-F0-9]{6}$/.test(i.color))throw Error('Colore non valido.');if(i.sourceUrl){const u=new URL(i.sourceUrl);if(u.protocol!=='https:'||u.username||u.password)throw Error('Link non valido.')}ids.add(i.id)}
for(const o of input.outfits){if(!plain(o)||!str(o.id,100)||!o.id||outIds.has(o.id)||!Number.isFinite(o.at)||!Array.isArray(o.items)||o.items.length>20||new Set(o.items).size!==o.items.length||o.items.some((id:unknown)=>typeof id!=='string'||!ids.has(id))||(o.thumbnail!==undefined&&!pic(o.thumbnail)))throw Error('Outfit o riferimenti non validi.');outIds.add(o.id)}
return {format:'dress',version:1,items:input.items.map(i=>({id:i.id,src:i.src,at:i.at,name:i.name,category:i.category,color:i.color,barcode:i.barcode,sourceUrl:i.sourceUrl})),outfits:input.outfits.map(o=>({id:o.id,items:o.items,at:o.at,thumbnail:o.thumbnail}))}
}
export function parseBackup(text:string){if(text.length>100*1024*1024)throw Error('Backup troppo grande. Limite 100 MB.');return validateBackup(JSON.parse(text))}
export function encodeBackup(data:{items:Item[];outfits:Outfit[]}){return JSON.stringify(validateBackup({format:'dress',version:1,...data}))}

