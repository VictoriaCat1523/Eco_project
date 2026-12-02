'use client';
import {useState} from 'react';
import Link from 'next/link';
import {useProfile} from '@/components/TrioProfileProvider';
import MiniQuizBlock from '@/components/theory/MiniQuizBlock';
import {THEORY,getTheory} from '@/lib/theory/content';
import {emptyModule} from '@/lib/theory/progress';
import type {Principle} from '@/lib/types';
export default function TheoryQuizzes({initialPrinciple}:{initialPrinciple?:Principle}){
 const {profile,ready,theoryAction}=useProfile();const [id,setId]=useState<Principle>(initialPrinciple||'reduce');
 const data=getTheory(id),progress=profile.game?.theory?.[id]||emptyModule();
 if(!ready)return <p>Загрузка тестов…</p>;
 return <section className="space-y-4 rounded-2xl border bg-card p-5"><h2 className="text-2xl font-bold">Тесты по принципам 3R</h2><div className="grid gap-2 sm:grid-cols-3">{THEORY.map(t=><button type="button" key={t.id} onClick={()=>setId(t.id)} aria-pressed={id===t.id} className={`rounded-xl border p-3 text-left ${id===t.id?'bg-primary text-primary-foreground':'bg-background'}`}>{t.title}<span className="block text-sm">{Object.keys(profile.game?.theory?.[t.id]?.answers||{}).length}/{t.questions.length}</span></button>)}</div><MiniQuizBlock key={id} questions={data.questions} answers={progress.answers} onAnswer={(index,choice)=>theoryAction(id,{kind:'answer',index,choice})}/>{Object.keys(progress.answers).length===data.questions.length&&<p role="status" className="font-semibold text-primary">Все задания решены! Вернись к теории и отметь блок изученным.</p>}<Link className="underline text-primary" href={`/learn/${id}#theory-block-5`}>Вернуться к теории</Link></section>;
}
