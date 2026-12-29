import {safeUrl} from '../utils/products';
import {useState} from 'react';import type {Item} from '../types';import {categories} from '../utils/catalog';import {resize,cut} from '../utils/photos';
export function Editor({item,save,close,remove}:{item:Item;save:(i:Item)=>Promise<void>;close:()=>void;remove?:()=>Promise<void>}){
const [draft,setDraft]=useState(item),[busy,setBusy]=useState(false),[status,setStatus]=useState('');
const task=async(fn:()=>Promise<void>)=>{setBusy(true);setStatus('');try{await fn()}catch(e){setStatus(e instanceof Error?e.message:'Operazione non riuscita.')}finally{setBusy(false)}};
return <div className="overlay"><section className="sheet" role="dialog" aria-modal="true" aria-label="Scheda capo">
<header className="row"><h2>{item.name?'Modifica capo':'Un nuovo capo'}</h2><button disabled={busy} onClick={close} aria-label="Chiudi scheda">✕</button></header>
{draft.src?<img className="preview" src={draft.src} alt="Anteprima capo"/>:<div className="empty-photo">Una foto, tante combinazioni</div>}
<div className="row wrap"><label className="button">Carica foto<input aria-label="Carica foto" disabled={busy} type="file" accept="image/*" onChange={e=>{const f=e.target.files?.[0];if(f)void task(async()=>setDraft({...draft,src:await resize(f)}))}}/></label><label className="button secondary">Scatta foto<input aria-label="Scatta foto" disabled={busy} type="file" accept="image/*" capture="environment" onChange={e=>{const f=e.target.files?.[0];if(f)void task(async()=>setDraft({...draft,src:await resize(f)}))}}/></label></div>
<button className="button secondary full" disabled={!draft.src||busy} onClick={()=>void task(async()=>{setStatus('Primo utilizzo: download del modello. Le foto restano qui.');const src=await cut(draft.src,setStatus);setDraft({...draft,src});setStatus('Sfondo rimosso sul dispositivo.');})}>Rimuovi sfondo</button>
<p className="hint">Il primo utilizzo richiede internet e può durare alcuni minuti. Puoi salvare anche la foto originale.</p>
<form onSubmit={e=>{e.preventDefault();void task(async()=>{if(draft.sourceUrl)safeUrl(draft.sourceUrl);await save(draft);close()})}}>
<label>Nome<input required maxLength={120} value={draft.name||''} onChange={e=>setDraft({...draft,name:e.target.value})}/></label>
<div className="fields"><label>Categoria<select aria-label="Categoria" value={draft.category||'Top'} onChange={e=>setDraft({...draft,category:e.target.value})}>{Object.entries(categories).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label><label>Colore<input type="color" value={draft.color||'#c4b8a8'} onChange={e=>setDraft({...draft,color:e.target.value})}/></label></div>
<label>Codice prodotto<input inputMode="numeric" maxLength={80} value={draft.barcode||''} onChange={e=>setDraft({...draft,barcode:e.target.value})}/></label>
<label>Link sorgente<input type="url" maxLength={2048} value={draft.sourceUrl||''} onChange={e=>setDraft({...draft,sourceUrl:e.target.value})}/></label>
{draft.sourceUrl?.includes('openproductsfacts.org')&&<p className="hint">Dati da <a href={draft.sourceUrl} target="_blank" rel="noreferrer">Open Products Facts</a> · <a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noreferrer">ODbL</a></p>}
<p role="status">{status}</p><button className="button full" disabled={busy}>Salva capo</button>
{remove&&<button type="button" className="danger full" disabled={busy} onClick={()=>{if(confirm('Eliminare questo capo? Sarà rimosso anche dagli outfit.'))void task(async()=>{await remove();close()})}}>Elimina capo</button>}
</form></section></div>
}
