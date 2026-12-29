import {useRegisterSW} from 'virtual:pwa-register/react';
import {useEffect,useState} from 'react';
import {Shirt,Layers,Settings,Plus,Search} from 'lucide-react';
import type {Item,Outfit} from './types';
import {read,getOutfits,write,del,saveOutfit,deleteOutfit} from './store';
import {Editor} from './components/Editor';
import {categories,searchItems} from './utils/catalog';
import {Saved} from './pages/saved';
import {Products} from './components/Products';
import {Data} from './components/Data';
export default function App(){
const {needRefresh:[updateReady],updateServiceWorker}=useRegisterSW();
const [tab,setTab]=useState('catalog'),[items,setItems]=useState<Item[]>([]),[outfits,setOutfits]=useState<Outfit[]>([]),[draft,setDraft]=useState<Item|null>(null),[query,setQuery]=useState(''),[category,setCategory]=useState(''),[status,setStatus]=useState('');
const load=async()=>{setItems(await read());setOutfits(await getOutfits())};
useEffect(()=>{load().catch(()=>setStatus('Archivio non disponibile. Controlla lo spazio del dispositivo.'))},[]);
const add=()=>setDraft({id:crypto.randomUUID(),src:'',at:Date.now(),category:'Top',color:'#c4b8a8'});
return <><main className="app"><header className="row"><span className="brand">DresS<span style={{color:'#a08b61'}}>.</span></span><span className="eyebrow">IL TUO SPAZIO PERSONALE</span></header>
{updateReady&&<div className="status">È disponibile un aggiornamento. Salva le modifiche aperte.<button className="button full" onClick={()=>{if(confirm('Hai salvato tutte le modifiche?'))void updateServiceWorker(true)}}>Aggiorna app</button></div>}
{status&&<p role="status" className="status">{status}</p>}
{tab==='catalog'&&<><section className="hero"><p className="eyebrow">MENO CAOS, PIÙ POSSIBILITÀ</p><h1>Il tuo guardaroba.<br/><em>Ogni giorno, una nuova idea.</em></h1><p>{items.length} capi · Tutto salvato sul tuo dispositivo</p><div className="row wrap"><button className="button" onClick={add}><Plus size={18}/>Aggiungi capo</button><button className="button secondary" onClick={()=>setTab('products')}><Search size={18}/>Cerca prodotti</button></div></section>
<div className="toolbar"><input aria-label="Cerca nel guardaroba" placeholder="Cerca un capo o un codice…" value={query} onChange={e=>setQuery(e.target.value)}/><select aria-label="Filtra categoria" value={category} onChange={e=>setCategory(e.target.value)}><option value="">Tutte le categorie</option>{Object.entries(categories).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></div>
{searchItems(items,query,category).length?<div className="catalog">{searchItems(items,query,category).map(i=><button className="card" key={i.id} onClick={()=>setDraft(i)}><div className="photo" style={{background:i.color?i.color+'22':undefined}}>{i.src?<img src={i.src} alt={i.name||'Capo'}/>:<Shirt size={48} strokeWidth={1}/>}</div><h3>{i.name||'Senza nome'}</h3><small>{categories[i.category||'Other']}</small></button>)}</div>:<section className="empty"><Shirt size={44} strokeWidth={1} style={{margin:'0 auto 18px'}}/><h2>{items.length?'Nessun capo trovato':'Comincia da ciò che ami'}</h2><p className="hint">Una foto al tuo primo capo e il guardaroba prende forma.</p><button className="button secondary" onClick={add}>Aggiungi il primo capo</button></section>}</>}
{tab==='outfits'&&<Saved data={items} outfits={outfits} onSaveOutfit={async o=>{await saveOutfit(o);await load()}} onDeleteOutfit={id=>{deleteOutfit(id).then(load).catch(()=>setStatus('Eliminazione non riuscita.'))}}/>}
{tab==='products'&&<Products choose={setDraft}/>}
{tab==='settings'&&<Data reload={load}/>}
</main><nav className="nav" aria-label="Navigazione principale">{[['catalog','Guardaroba',Shirt],['outfits','Outfit',Layers],['settings','Dati',Settings]].map(([id,label,Icon]:any)=><button key={id} aria-current={tab===id?'page':undefined} onClick={()=>setTab(id)}><Icon size={18}/>{label}</button>)}</nav>
{draft&&<Editor key={draft.id} item={draft} close={()=>setDraft(null)} save={async i=>{await write(i);await load()}} remove={items.some(i=>i.id===draft.id)?async()=>{await del(draft.id);await load()}:undefined}/>}</>
}
