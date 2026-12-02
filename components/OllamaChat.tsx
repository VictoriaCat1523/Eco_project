'use client';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Bot, X, Send, Trash2, Square } from 'lucide-react';
import { useProfile } from './TrioProfileProvider';
import { cleanMessages, SECTIONS, type ChatMessage } from '@/lib/ollamaChat';
import { describeProgress } from '@/lib/chatProgress';
const KEY = 'trio-ollama-chat-v1';
export function OllamaChat() {
  const path = usePathname() || '/'; const section = SECTIONS[path] || SECTIONS['/'];
  const {profile, ready} = useProfile();
  const [open,setOpen] = useState(false), [loaded,setLoaded] = useState(false), [messages,setMessages] = useState<ChatMessage[]>([]);
  const [draft,setDraft] = useState(''), [busy,setBusy] = useState(false), [error,setError] = useState(''), [personal,setPersonal] = useState(true);
  const active = useRef<AbortController|null>(null), bottom = useRef<HTMLDivElement>(null), input = useRef<HTMLTextAreaElement>(null);
  useEffect(()=>{try {setMessages(cleanMessages(JSON.parse(localStorage.getItem(KEY)||'[]')));} catch {} setLoaded(true); const show=()=>setOpen(true); const ask=(event:Event)=>{const text=(event as CustomEvent<string>).detail;if(typeof text==='string'){setDraft(text.slice(0,2000));setOpen(true);}}; window.addEventListener('trio:ask-ai',ask);window.addEventListener('trio:open-ai',show); return ()=>{window.removeEventListener('trio:ask-ai',ask);window.removeEventListener('trio:open-ai',show);active.current?.abort();};},[]);
  useEffect(()=>{if(loaded&&!busy)try{localStorage.setItem(KEY,JSON.stringify(cleanMessages(messages)));}catch{}},[loaded,busy,messages]);
  useEffect(()=>{if(open)bottom.current?.scrollIntoView({block:'nearest'});},[open,messages]);
  useEffect(()=>{if(open)input.current?.focus();},[open]);
  async function send(text: string) {
    const content=text.trim().slice(0,2000); if(!content||active.current||!loaded)return;
    const controller=new AbortController(); active.current=controller;
    const history=cleanMessages([...messages,{role:'user',content}]);
    setMessages([...history,{role:'assistant',content:''}]);setDraft('');setError('');setBusy(true);
    let answer='';
    try {
      const response=await fetch('/api/chat/ollama',{method:'POST',headers:{'Content-Type':'application/json'},signal:controller.signal,body:JSON.stringify({messages:history,section:path,progress:personal&&ready?describeProgress(profile):undefined})});
      if(!response.ok){const data=await response.json().catch(()=>({}));throw new Error(data.error||'Ошибка подключения к ИИ');}
      if(!response.body)throw new Error('Поток ответа недоступен');
      const reader=response.body.getReader(), decoder=new TextDecoder(); let buffer='', done=false;
      function consume(line:string){if(!line.trim())return; const packet=JSON.parse(line);if(packet.error)throw new Error(packet.error);if(packet.done)done=true;if(typeof packet.text==='string'){answer+=packet.text;setMessages([...history,{role:'assistant',content:answer}]);}}
      try {while(true){const chunk=await reader.read();if(chunk.done){buffer+=decoder.decode();if(buffer.trim())consume(buffer);break;}buffer+=decoder.decode(chunk.value,{stream:true});let i:number;while((i=buffer.indexOf('\n'))>=0){consume(buffer.slice(0,i));buffer=buffer.slice(i+1);}}}finally{await reader.cancel().catch(()=>{});reader.releaseLock();}
      if(!done||!answer.trim())throw new Error('Ответ не завершён или пуст. Попробуйте снова.');
    } catch(e) {setError(controller.signal.aborted?'Генерация остановлена.':e instanceof Error?e.message:'Не удалось получить ответ');}
    finally {setMessages(cleanMessages(answer.trim()?[...history,{role:'assistant',content:answer}]:history));active.current=null;setBusy(false);}
  }
  function clear(){if(active.current)return;setMessages([]);setError('');try{localStorage.removeItem(KEY);}catch{}}
  return <div className="fixed bottom-4 right-4 z-50 sm:bottom-6 sm:right-6">
    {!open?<button type="button" onClick={()=>setOpen(true)} className="flex items-center gap-2 rounded-full bg-primary px-5 py-3 font-bold text-primary-foreground shadow-xl" aria-label="Открыть Trio AI"><Bot size={24}/> Trio AI</button>:
    <section aria-label="Trio AI" onKeyDown={e=>{if(e.key==='Escape')setOpen(false);}} className="flex h-[min(640px,calc(100dvh-2rem))] w-[min(400px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border bg-background shadow-2xl">
      <header className="flex items-center gap-3 border-b bg-primary p-4 text-primary-foreground"><Bot size={28}/><div className="flex-1"><h2 className="font-extrabold">Trio AI</h2><p className="text-xs">Локальная нейросеть · Ollama</p></div><button type="button" disabled={busy} onClick={()=>{if(window.confirm('Удалить историю чата?'))clear();}} aria-label="Удалить историю" className="p-2 disabled:opacity-40"><Trash2 size={18}/></button><button type="button" onClick={()=>setOpen(false)} aria-label="Свернуть чат" className="p-2"><X size={22}/></button></header>
      <div className="flex flex-wrap items-center gap-2 border-b px-3 py-2 text-xs"><span>Раздел: {section.title}</span><label className="ml-auto flex items-center gap-1"><input type="checkbox" checked={personal} onChange={e=>setPersonal(e.target.checked)}/> Учитывать прогресс</label></div>
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3">
        <div className="rounded-xl bg-muted p-3 text-sm">Привет! Я помогу с экологией, обучением и экосадом. Ответы ИИ могут содержать ошибки; проверяйте местные правила утилизации.</div>
        {messages.map((m,i)=><div key={i} className={`max-w-[92%] whitespace-pre-wrap break-words rounded-xl p-3 text-sm ${m.role==='user'?'ml-auto bg-primary text-primary-foreground':'mr-auto bg-muted'}`}><span className="sr-only">{m.role==='user'?'Вы: ':'Trio AI: '}</span>{m.content||'Готовлю ответ…'}</div>)}
        {!messages.length&&section.prompts.map(q=><button type="button" key={q} disabled={!loaded||busy} onClick={()=>void send(q)} className="block w-full rounded-lg border p-2 text-left text-sm hover:bg-accent">{q}</button>)}
        {error&&<p role="alert" className="rounded-lg border border-destructive p-2 text-sm text-destructive">{error}</p>}
        <div ref={bottom}/>
      </div>
      <div className="flex flex-wrap gap-2 border-t px-3 pt-2 text-xs text-primary">{['/reduce','/reuse','/recycle','/learn','/garden','/games','/profile'].map(h=><Link key={h} href={h} className="underline underline-offset-2">{SECTIONS[h].title}</Link>)}</div>
      <form className="flex items-end gap-2 p-3" onSubmit={e=>{e.preventDefault();void send(draft);}}><textarea ref={input} rows={2} maxLength={2000} value={draft} onChange={e=>setDraft(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();void send(draft);}}} placeholder="Задайте вопрос…" aria-label="Вопрос Trio AI" className="min-w-0 flex-1 resize-none rounded-lg border bg-background p-2 text-sm"/>{busy?<button type="button" onClick={()=>active.current?.abort()} aria-label="Остановить генерацию" className="rounded-lg border p-3"><Square size={18}/></button>:<button type="submit" disabled={!draft.trim()||!loaded} aria-label="Отправить" className="rounded-lg bg-primary p-3 text-primary-foreground disabled:opacity-40"><Send size={18}/></button>}</form>
      <p role="status" className="px-3 pb-2 text-xs text-muted-foreground">{busy?'Генерация ответа…':'История хранится в этом браузере.'}</p>
    </section>}
  </div>;
}
