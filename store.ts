// Adapted from Clueless store.ts, with atomic transactions.
import type {Item,Outfit} from './types.ts';
let connection:Promise<IDBDatabase>|undefined;
function open(){return connection??=new Promise<IDBDatabase>((resolve,reject)=>{const req=indexedDB.open('dress',2);req.onupgradeneeded=()=>{for(const n of ['items','outfits'])if(!req.result.objectStoreNames.contains(n))req.result.createObjectStore(n,{keyPath:'id'})};req.onsuccess=()=>{const db=req.result;db.onversionchange=()=>{db.close();connection=undefined};resolve(db)};req.onerror=()=>{connection=undefined;reject(req.error)}})}
function done(tx:IDBTransaction){return new Promise<void>((ok,no)=>{tx.oncomplete=()=>ok();tx.onabort=tx.onerror=()=>no(tx.error||Error('Salvataggio annullato'))})}
const request=<T>(r:IDBRequest<T>)=>new Promise<T>((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
export async function read():Promise<Item[]>{const db=await open();return (await request<Item[]>(db.transaction('items').objectStore('items').getAll())).sort((a,b)=>b.at-a.at)}
export async function getOutfits():Promise<Outfit[]>{const db=await open();return (await request<Outfit[]>(db.transaction('outfits').objectStore('outfits').getAll())).sort((a,b)=>b.at-a.at)}
export async function write(item:Item){const db=await open(),tx=db.transaction('items','readwrite'),end=done(tx);tx.objectStore('items').put(item);await end}
export async function del(id:string){const db=await open(),tx=db.transaction(['items','outfits'],'readwrite'),end=done(tx);tx.objectStore('items').delete(id);const req=tx.objectStore('outfits').openCursor();req.onsuccess=()=>{const c=req.result;if(!c)return;const o=c.value as Outfit;if(o.items.includes(id)){o.items=o.items.filter(v=>v!==id);delete o.thumbnail;if(o.items.length)c.update(o);else c.delete()}c.continue()};await end}
export async function saveOutfit(outfit:Outfit){const db=await open(),tx=db.transaction(['items','outfits'],'readwrite'),end=done(tx);const req=tx.objectStore('items').getAllKeys();req.onsuccess=()=>{if(outfit.items.some(id=>!req.result.includes(id))){tx.abort();return}tx.objectStore('outfits').put(outfit)};await end}
export async function deleteOutfit(id:string){const db=await open(),tx=db.transaction('outfits','readwrite'),end=done(tx);tx.objectStore('outfits').delete(id);await end}
export async function snapshot(){const db=await open(),tx=db.transaction(['items','outfits']);const [items,outfits]=await Promise.all([request<Item[]>(tx.objectStore('items').getAll()),request<Outfit[]>(tx.objectStore('outfits').getAll())]);return {items,outfits}}
export async function replaceAll(items:Item[],outfits:Outfit[]){const db=await open(),tx=db.transaction(['items','outfits'],'readwrite'),end=done(tx);try{for(const [name,values] of [['items',items],['outfits',outfits]] as const){const s=tx.objectStore(name);s.clear();for(const v of values)s.add(v)}}catch(e){tx.abort();await end.catch(()=>{});throw e}await end}

