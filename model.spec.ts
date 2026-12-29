import {test,expect} from '@playwright/test';
test('scontorno reale e secondo utilizzo offline',async({page,context})=>{
test.skip(process.env.DRESS_MODEL_TEST!=='1','Abilitare DRESS_MODEL_TEST per scaricare il modello reale');test.setTimeout(240000);const requests:string[]=[];page.on('request',r=>{if(r.method()==='POST')requests.push(r.url())});
await page.goto('');await page.evaluate(()=>navigator.serviceWorker.ready);await page.reload();
await page.getByRole('button',{name:'Aggiungi capo',exact:true}).click();
await page.getByLabel('Carica foto',{exact:true}).setInputFiles('public/icon-192.png');await expect(page.getByAltText('Anteprima capo')).toBeVisible();
await page.getByRole('button',{name:'Rimuovi sfondo',exact:true}).click();await expect(page.getByText('Sfondo rimosso sul dispositivo.',{exact:true})).toBeVisible({timeout:180000});
const alpha=await page.getByAltText('Anteprima capo').evaluate((el:HTMLImageElement)=>{const c=document.createElement('canvas');c.width=el.naturalWidth;c.height=el.naturalHeight;const ctx=c.getContext('2d')!;ctx.drawImage(el,0,0);const a=ctx.getImageData(0,0,c.width,c.height).data;let transparent=0;for(let i=3;i<a.length;i+=4)if(a[i]<250)transparent++;return transparent});expect(alpha).toBeGreaterThan(0);expect(requests).toEqual([]);
await page.getByRole('button',{name:'Chiudi scheda'}).click();await context.setOffline(true);await page.reload();
await page.getByRole('button',{name:'Aggiungi capo',exact:true}).click();await page.getByLabel('Carica foto',{exact:true}).setInputFiles('public/icon-192.png');await page.getByRole('button',{name:'Rimuovi sfondo',exact:true}).click();await expect(page.getByText('Sfondo rimosso sul dispositivo.',{exact:true})).toBeVisible({timeout:120000});
});
