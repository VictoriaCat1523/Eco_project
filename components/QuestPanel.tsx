'use client';
import Link from 'next/link';
import { useProfile } from './TrioProfileProvider';
import { QUESTS, REWARDS, questStatus } from '@/lib/gamification';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
export function QuestPanel(){
  const {profile,claim,purchase,equip}=useProfile(); const g=profile.game; if(!g)return null;
  const title=REWARDS.find(r=>r.id===g.title);
  return <section className="space-y-6" aria-label="Задания и награды">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-2xl font-bold">Эко-задания</h2><p className="text-sm text-muted-foreground">Выполнено заданий: {g.completed}. Баллы определяют уровень, эко-монеты открывают титулы.</p></div><span className="rounded-full bg-primary/10 px-4 py-2 font-bold text-primary">{g.coins} эко-монет</span></div>
    {(['daily','weekly'] as const).map(period=><div key={period} className="space-y-3"><h3 className="text-lg font-semibold">{period==='daily'?'Ежедневные задания':'Еженедельные задания'}</h3><p className="text-xs text-muted-foreground">{period==='daily'?'Обновляются в полночь':'Обновляются по понедельникам'} по местному времени. Заберите награду до обновления.</p><div className="grid gap-3 md:grid-cols-3">{QUESTS.filter(q=>q.period===period).map(q=>{const {progress,claimed}=questStatus(g,q);return <Card key={q.id}><CardContent className="space-y-3 p-5"><h4 className="font-bold">{q.name}</h4><p className="text-sm text-muted-foreground">{q.description}</p><div className="flex justify-between text-sm"><span>{progress}/{q.target}</span><span>+{q.xp} баллов · +{q.coins} монет</span></div><Progress value={progress/q.target*100} aria-label={`Прогресс: ${q.name}`}/>{claimed?<Button disabled className="w-full" variant="outline">Получено ✓</Button>:progress>=q.target?<Button className="w-full" onClick={()=>claim(q.id)}>Забрать награду</Button>:<Button asChild className="w-full" variant="outline"><Link href={q.href}>Выполнить</Link></Button>}</CardContent></Card>;})}</div></div>)}
    <div className="space-y-3"><h2 className="text-2xl font-bold">Магазин титулов</h2><p className="text-sm text-muted-foreground">Активный титул: {title?.name||'Не выбран'}. Покупки не уменьшают уровень.</p><div className="grid gap-3 md:grid-cols-3">{REWARDS.map(r=>{const owned=g.rewards.includes(r.id);return <Card key={r.id}><CardContent className="space-y-3 p-5"><h3 className="font-bold">{r.name}</h3><p className="text-sm text-muted-foreground">{owned?'Титул открыт':`${r.cost} эко-монет`}</p><Button className="w-full" disabled={!owned&&g.coins<r.cost} onClick={()=>owned?equip(g.title===r.id?'':r.id):purchase(r.id)}>{owned?(g.title===r.id?'Снять титул':'Выбрать титул'):'Открыть'}</Button></CardContent></Card>;})}</div></div>
  </section>;
}
