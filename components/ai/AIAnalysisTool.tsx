'use client';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useProfile } from '@/components/TrioProfileProvider';
import { hashImage } from '@/lib/ai/photo';
import { loadHistory, saveHistory } from '@/lib/ai/history';
import { titles } from '@/lib/ai/parser';
import type { AnalysisResponse, Mode, OptionType } from '@/lib/ai/types';
import { PhotoUploader } from './PhotoUploader';
import { PhotoResultCard } from './PhotoResultCard';
import { AILoading } from './AILoading';
export function AIAnalysisTool({mode}:{mode:Mode}){
  const {addPoints,ready}=useProfile();
  const [input,setInput]=useState<'photo'|'text'>(mode==='sort'?'photo':'text'),[description,setDescription]=useState(''),[loading,setLoading]=useState(false),[error,setError]=useState(''),[response,setResponse]=useState<AnalysisResponse|null>(null),[resetKey,setResetKey]=useState(0),[resultKey,setResultKey]=useState(0);
  const busy=useRef(false),last=useRef(0),requestRef=useRef<AbortController|null>(null);
  useEffect(()=>()=>{requestRef.current?.abort();},[]);
  function clearResult(){setResponse(null);setError('');}
  function reset(){setResponse(null);setError('');setDescription('');setResetKey(k=>k+1);}
  async function analyze(image?:string){
    if(busy.current||(!image&&!description.trim()))return;
    if(Date.now()-last.current<2000){setError('Подождите две секунды между запросами.');return;}
    busy.current=true;last.current=Date.now();setLoading(true);setResponse(null);setError('');
    const controller=new AbortController();requestRef.current=controller;const timer=setTimeout(()=>controller.abort(),65000);
    try{
      const subject=image?`Фото #${await hashImage(image)}`:description.trim();
      const res=await fetch('/api/ai/analyze-photo',{method:'POST',headers:{'Content-Type':'application/json'},signal:controller.signal,body:JSON.stringify({mode,description:description.trim(),...(image?{image}:{}),history:loadHistory(mode)})});
      const data=await res.json();if(!res.ok)throw new Error(data.error||'Ошибка анализа');
      if(!data.result||typeof data.demo!=='boolean')throw new Error('Некорректный ответ сервера');
      const answer=data as AnalysisResponse;
      if(controller.signal.aborted)return;
      if(!answer.demo&&answer.result.recognized){saveHistory(mode,{subject:subject.slice(0,300),titles:titles(answer.result)});if(ready&&mode==='diy'&&answer.result.confidence>=0.6&&'ideas'in answer.result&&answer.result.ideas.length>0)addPoints('diy','Получил DIY-идеи для вещи');}
      setResultKey(k=>k+1);setResponse(answer);
    }catch(e){setError(e instanceof Error&&e.name==='AbortError'?'AI задумался. Попробуйте ещё раз.':e instanceof Error?e.message:'Не удалось выполнить анализ');}finally{clearTimeout(timer);if(requestRef.current===controller)requestRef.current=null;busy.current=false;setLoading(false);}
  }
  function reward(type?:OptionType){if(!response||response.demo)return;if(mode==='sort')addPoints('scan',`Отсортировал: ${response.result.object.slice(0,40)}`);if(mode==='evaluate'&&type)addPoints('reuse',`Выбор: ${type} — ${response.result.object.slice(0,40)}`,{gifted:type==='подарить'});}
  return <div className="space-y-4">
    <div role="group" aria-label="Способ анализа" className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      <Button variant={input==='photo'?'default':'outline'} disabled={loading} aria-pressed={input==='photo'} onClick={()=>{if(input!=='photo'){reset();setInput('photo');}}}>📷 По фотографии</Button>
      <Button variant={input==='text'?'default':'outline'} disabled={loading} aria-pressed={input==='text'} onClick={()=>{if(input!=='text'){reset();setInput('text');}}}>📝 По описанию</Button>
    </div>
    <Textarea value={description} onChange={e=>{setDescription(e.target.value);clearResult();}} disabled={loading} maxLength={2000} aria-label="Описание предмета" placeholder={input==='photo'?'Дополнительное описание (необязательно)':'Опиши предмет словами, его материал и состояние'}/>
    {input==='photo'?<PhotoUploader mode={mode} loading={loading} onAnalyze={image=>void analyze(image)} resetKey={resetKey} onSelectionChange={clearResult}/>:<Button disabled={loading||!description.trim()} onClick={()=>void analyze()}>{mode==='diy'?'Придумать идеи':mode==='evaluate'?'Оценить вещь':'Определить материал'}</Button>}
    {loading&&<AILoading/>}{error&&<p role="alert" className="text-sm text-destructive">{error}</p>}
    {response&&<><div className="h-1 rounded-full bg-primary" aria-label="Запрос завершён"/><PhotoResultCard key={resultKey} data={response} onReward={reward} onReset={reset} ready={ready}/></>}
  </div>;
}
