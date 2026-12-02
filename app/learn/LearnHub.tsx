'use client';
import Link from 'next/link';
import { Leaf, RefreshCw, Recycle, Gamepad2 } from 'lucide-react';
import { useProfile } from '@/components/TrioProfileProvider';
import { THEORY } from '@/lib/theory/content';
import { COURSES } from '@/lib/education';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
export default function LearnHub(){
 const {profile,ready}=useProfile(); const theory=profile.game?.theory||{}, education=profile.game?.education||{};
 const done=THEORY.reduce((n,t)=>n+(theory[t.id]?.blocks.length||0),0);
 const quizDone=THEORY.filter(t=>Object.keys(theory[t.id]?.answers||{}).length===t.questions.length).length+COURSES.filter(c=>(education[c.id]??0)>=4).length;
 const cards=[{id:'reduce',title:'Reduce — Сокращай',desc:'Предотвращай отходы и совершай осознанные покупки.',icon:Leaf,done:theory.reduce?.blocks.length||0,total:7},{id:'reuse',title:'Reuse — Используй повторно',desc:'Продлевай жизнь вещей и находи им новое применение.',icon:RefreshCw,done:theory.reuse?.blocks.length||0,total:7},{id:'recycle',title:'Recycle — Перерабатывай правильно',desc:'Разберись в материалах и правилах сортировки.',icon:Recycle,done:theory.recycle?.blocks.length||0,total:7},{id:'quiz',title:'Тесты — Проверь себя',desc:'Закрепи знания в квизах и мини-играх, выполняй задания.',icon:Gamepad2,done:quizDone,total:THEORY.length+COURSES.length}];
 return <div className="mx-auto max-w-5xl space-y-6 px-4 py-8"><Breadcrumbs items={[{label:'Обучение'}]}/><header className="rounded-3xl border bg-card p-6 sm:p-8 space-y-3"><h1 className="text-4xl font-extrabold">Обучение</h1><p>Изучи три экологических принципа в своём темпе. Закрепи знания в тестах, а затем применяй их на практике.</p><div className="flex justify-between text-sm"><span>Прогресс теории</span><span>{ready?Math.round(done/21*100)+'%':'Загрузка…'}</span></div><Progress value={ready?done/21*100:0} aria-label="Общий прогресс теории"/></header><div className="grid gap-4 sm:grid-cols-2">{cards.map(c=><article key={c.id} className="flex flex-col gap-3 rounded-2xl border bg-card p-5"><c.icon className="h-8 w-8 text-primary"/><h2 className="text-xl font-bold">{c.title}</h2><p className="flex-1 text-sm text-muted-foreground">{c.desc}</p><p className="text-sm">{ready?`${c.done}/${c.total} · ${Math.round(c.done/c.total*100)}%`:'Загрузка…'}</p><Progress value={ready?c.done/c.total*100:0} aria-label={`Прогресс ${c.title}`}/><Button asChild><Link href={`/learn/${c.id}`}>{c.done===c.total?'Повторить':c.done?'Продолжить':'Начать'}</Link></Button></article>)}</div><p className="text-center text-muted-foreground">{ready?`Ты изучил ${done} из 21 блока`:'Загрузка прогресса…'}. Тесты учитываются отдельно: три теста принципов и пять заданий академии.</p></div>;
}
