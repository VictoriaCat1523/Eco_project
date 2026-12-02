'use client';
import { useEffect, useState } from 'react';
export function AILoading(){
  const [progress,setProgress]=useState(0);
  useEffect(()=>{const ids=[setTimeout(()=>setProgress(30),800),setTimeout(()=>setProgress(60),4000),setTimeout(()=>setProgress(90),15000)];return()=>ids.forEach(clearTimeout);},[]);
  return <div role="status" className="rounded-xl bg-muted/50 p-4 space-y-2"><p className="font-medium">Ollama анализирует запрос…</p><div className="h-2 overflow-hidden rounded-full bg-muted"><div className="h-full bg-primary transition-all motion-reduce:transition-none" style={{width:`${progress}%`}}/></div><p className="text-xs text-muted-foreground">Условный индикатор ожидания, не фактический процент работы модели. При необходимости выполняется повтор запроса.</p></div>;
}
