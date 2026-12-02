export function validateImage(file:File):boolean{return file.type.startsWith('image/')&&file.size>0&&file.size<=10*1024*1024;}
export async function compressImage(file:File):Promise<string>{
  if(!validateImage(file))throw new Error('Выберите изображение до 10 МБ');
  const url=URL.createObjectURL(file);
  try{
    const img=new Image();img.src=url;await img.decode();
    const ratio=Math.min(1,1024/Math.max(img.naturalWidth,img.naturalHeight));
    const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(img.naturalWidth*ratio));canvas.height=Math.max(1,Math.round(img.naturalHeight*ratio));
    const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Canvas недоступен');
    ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
    return canvas.toDataURL('image/jpeg',0.8);
  }finally{URL.revokeObjectURL(url);}
}
export async function hashImage(base64:string):Promise<string>{
  if(globalThis.crypto?.subtle){const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(base64));return Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('');}
  // Non-security fingerprint for HTTP development environments.
  let hash=2166136261;for(let i=0;i<base64.length;i++)hash=Math.imul(hash^base64.charCodeAt(i),16777619);return (hash>>>0).toString(16);
}
