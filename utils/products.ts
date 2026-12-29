export type Product={code:string;product_name?:string;brands?:string};
export function safeUrl(text:string){const u=new URL(text);if(u.protocol!=='https:'||u.username||u.password)throw Error('Usa un link HTTPS senza credenziali.');return u}
export function productCode(link:string){const u=safeUrl(link);return /(^|\.)openproductsfacts\.org$/.test(u.hostname)?u.pathname.match(/\/(?:product|produit|prodotto)\/(\d{8,14})(?:\/|$)/)?.[1]:undefined}
export async function searchProducts(query:string,byCode:boolean,fetcher:typeof fetch=fetch):Promise<Product[]>{
const q=query.trim();if(!q)throw Error('Inserisci un nome o un codice.');if(byCode&&!/^\d{8,14}$/.test(q))throw Error('Il codice deve avere da 8 a 14 cifre.');
const url=byCode?'https://world.openproductsfacts.org/api/v2/product/'+encodeURIComponent(q)+'.json?fields=code,product_name,brands':'https://world.openproductsfacts.org/cgi/search.pl?search_simple=1&action=process&json=1&page_size=12&fields=code,product_name,brands&search_terms='+encodeURIComponent(q);
const r=await fetcher(url,{signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error(r.status===429?'Troppe richieste. Attendi prima di riprovare.':'Ricerca non disponibile. Riprova più tardi.');const j=await r.json();return (byCode?(j.status===1?[j.product]:[]):j.products||[]).filter((p:any)=>p&&typeof p.code==='string').map((p:any)=>({code:p.code,product_name:typeof p.product_name==='string'?p.product_name:'Prodotto senza nome',brands:typeof p.brands==='string'?p.brands:''}))
}
