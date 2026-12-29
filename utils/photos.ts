// Conversion from Clueless utils/clean.ts, adapted for bounded images.
export const base=(blob:Blob):Promise<string>=>new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result));reader.onerror=()=>reject(reader.error);reader.readAsDataURL(blob)});
export async function resize(blob:Blob):Promise<string>{
 if(blob.size>20*1024*1024)throw Error('La foto supera 20 MB.');
 const url=URL.createObjectURL(blob);
 try{const img=await new Promise<HTMLImageElement>((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(Error('Formato non leggibile. Usa JPEG, PNG o WebP.'));i.src=url});
 const scale=Math.min(1,1200/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*scale);c.height=Math.round(img.height*scale);c.getContext('2d')!.drawImage(img,0,0,c.width,c.height);return c.toDataURL('image/png');}finally{URL.revokeObjectURL(url)}
}
export async function cut(src:string,onProgress:(s:string)=>void){
 const {removeBackground}=await import('@imgly/background-removal');
 const blob=await removeBackground(await (await fetch(src)).blob(),{model:'isnet_quint8',device:'cpu',progress:(key,n,total)=>onProgress(total?'Preparazione risorse '+Math.round(100*n/total)+'%':'Elaborazione locale…')});
 return base(blob);
}
