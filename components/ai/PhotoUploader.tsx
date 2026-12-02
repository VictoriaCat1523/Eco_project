'use client';
import { useRef, useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { compressImage } from '@/lib/ai/photo';
import type { Mode } from '@/lib/ai/types';
export function PhotoUploader({onAnalyze,mode,loading,error,resetKey=0,onSelectionChange}:{onAnalyze:(base64:string)=>void;mode:Mode;loading:boolean;error?:string;resetKey?:number;onSelectionChange?:()=>void}){
  const [image,setImage]=useState(''),[preparing,setPreparing]=useState(false),[localError,setLocalError]=useState(''),[drag,setDrag]=useState(false);
  const fileRef=useRef<HTMLInputElement>(null),cameraRef=useRef<HTMLInputElement>(null),version=useRef(0);
  useEffect(()=>{version.current++;setImage('');setLocalError('');setPreparing(false);if(fileRef.current)fileRef.current.value='';if(cameraRef.current)cameraRef.current.value='';return()=>{version.current++;};},[resetKey]);
  async function select(file?:File){if(!file||loading||preparing)return;onSelectionChange?.();const id=++version.current;setPreparing(true);setLocalError('');setImage('');try{const data=await compressImage(file);if(id===version.current)setImage(data);}catch(e){if(id===version.current)setLocalError(e instanceof Error?e.message:'Не удалось прочитать фото');}finally{if(id===version.current)setPreparing(false);}}
  function clear(){onSelectionChange?.();version.current++;setImage('');setPreparing(false);setLocalError('');if(fileRef.current)fileRef.current.value='';if(cameraRef.current)cameraRef.current.value='';}
  return <div className="space-y-3">
    <div className={`rounded-xl border-2 border-dashed p-4 text-center ${drag?'border-primary bg-primary/10':'border-border'}`} onDragOver={e=>{e.preventDefault();if(!loading)setDrag(true);}} onDragLeave={()=>setDrag(false)} onDrop={e=>{e.preventDefault();setDrag(false);void select(e.dataTransfer.files[0]);}}>
      {image?<img src={image} alt="Предпросмотр выбранного предмета" className="mx-auto max-h-72 max-w-full rounded-lg object-contain"/>:<p className="text-sm text-muted-foreground">Перетащи фото сюда или выбери файл. До 10 МБ; фото сжимается до 1024 px.</p>}
      <div className="mt-3 flex flex-wrap justify-center gap-2">
        <input ref={fileRef} type="file" accept="image/*" aria-label="Выбрать фото" className="sr-only" tabIndex={-1} disabled={loading||preparing} onChange={e=>{void select(e.target.files?.[0]);e.target.value='';}}/>
        <input ref={cameraRef} type="file" accept="image/*" capture="environment" aria-label="Снять фото" className="sr-only" tabIndex={-1} disabled={loading||preparing} onChange={e=>{void select(e.target.files?.[0]);e.target.value='';}}/>
        <Button type="button" variant="outline" disabled={loading||preparing} onClick={()=>fileRef.current?.click()}>{image?'Выбрать другое':'Выбрать файл'}</Button>
        <Button type="button" variant="outline" disabled={loading||preparing} onClick={()=>cameraRef.current?.click()}>{image?'Переснять':'Камера'}</Button>
        {image&&<Button type="button" variant="ghost" disabled={loading} onClick={clear}>Удалить</Button>}
      </div>
    </div>
    {preparing&&<p role="status">Подготавливаем фотографию…</p>}
    {(localError||error)&&<p role="alert" className="text-sm text-destructive">{localError||error}</p>}
    <Button type="button" disabled={!image||preparing||loading} onClick={()=>onAnalyze(image)}>{mode==='diy'?'Придумать идеи':mode==='evaluate'?'Оценить вещь':'Анализировать фото'}</Button>
  </div>;
}
