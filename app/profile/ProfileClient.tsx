'use client';

import { useEffect, useState } from 'react';
import { Flame, Trophy, Sprout, Leaf, TreeDeciduous, Share2, Sparkles } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useProfile } from '@/components/TrioProfileProvider';
import { ShareResultCard } from '@/components/ShareResultCard';
import { levelFor, nextLevelFor, LEVELS, BADGES } from '@/lib/types';
import type { Profile } from '@/lib/types';
import Link from 'next/link';
import { QuestPanel } from '@/components/QuestPanel';
import { REWARDS } from '@/lib/gamification';

const GREETINGS: Record<string, string> = {
  'Новичок': 'Привет! Всё начинается с первого шага — и он уже за тобой.',
  'Сортировщик': 'Ты уже сортируешь как профи — планета это заметила!',
  'Эко-активист': 'Ты настоящий эко-активист! Делись энергией с друзьями.',
  'Эко-герой': 'Эко-герой на связи! Ты вдохновляешь весь город.',
};

const EMPTY_PHRASES = [
  'Каждый эко-герой начинал с первого скана. Твоя очередь!',
  'Планета не ждёт — начни с маленького шага прямо сейчас.',
  'Один скан — и ты уже в игре. Дальше будет только интереснее.',
];

function actionTitleFor(profile: Profile): string {
  const count = profile.recycleCount + profile.reduceCount + profile.reuseCount;
  if (count === 0) return EMPTY_PHRASES[0];
  return `Ты сделал ${count} добрых дел(о) — так держать!`;
}

export default function ProfileClient() {
  const { profile, actions, ready } = useProfile();
  const level = levelFor(profile.points);
  const nextLevel = nextLevelFor(profile.points);
  const greeting = GREETINGS[level.name] || GREETINGS['Новичок'];
  const progressToNext = nextLevel
    ? ((profile.points - level.minPoints) / (nextLevel.minPoints - level.minPoints)) * 100
    : 100;

  if (!ready) return null;

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10">
      <header className="animate-fade-up space-y-2">
        <h1 className="text-4xl font-extrabold">Эко-профиль</h1>
        <p className="text-lg text-muted-foreground">{greeting}</p>
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Badge className="bg-primary px-4 py-1.5 text-sm">{level.name}</Badge>
          {profile.game?.title && <Badge variant="outline">{REWARDS.find(r=>r.id===profile.game?.title)?.name}</Badge>}
          <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Flame className="h-4 w-4 text-orange-500" />
            Стрик: {profile.streakDays} {profile.streakDays === 1 ? 'день' : 'дней'}
          </span>
          <span className="flex items-center gap-1.5 text-sm font-semibold text-primary">
            <Sparkles className="h-4 w-4" />
            {profile.points} баллов
          </span>
        </div>
        {nextLevel && (
          <div className="max-w-md pt-2">
            <div className="mb-1 flex justify-between text-xs text-muted-foreground">
              <span>{level.name}</span>
              <span>{nextLevel.name} — {nextLevel.minPoints} баллов</span>
            </div>
            <Progress value={progressToNext} aria-label={`Прогресс до уровня ${nextLevel.name}`} />
          </div>
        )}
      </header>

      <section className="grid gap-5 md:grid-cols-3" aria-label="Статистика по трём принципам">
        <Card className="card-hover border-t-4 border-t-eco-700">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Leaf className="h-5 w-5 text-eco-700" />
              Твой Reduce
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-extrabold">{profile.reduceCount}</p>
            <p className="text-sm text-muted-foreground">действий по сокращению</p>
            <p className="mt-2 text-xs text-muted-foreground">Активность в разделе Reduce</p>
          </CardContent>
        </Card>
        <Card className="card-hover border-t-4 border-t-sky-500">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Sprout className="h-5 w-5 text-sky-500" />
              Твой Reuse
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-extrabold">{profile.reuseCount}</p>
            <p className="text-sm text-muted-foreground">действий по повторному использованию</p>
            <p className="mt-2 text-xs text-muted-foreground">Активность в разделе Reuse</p>
          </CardContent>
        </Card>
        <Card className="card-hover border-t-4 border-t-amber-500">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Trophy className="h-5 w-5 text-amber-500" />
              Твой Recycle
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-extrabold">{profile.recycleCount}</p>
            <p className="text-sm text-muted-foreground">предметов определено</p>
            <p className="mt-2 text-xs text-muted-foreground">Активность в разделе Recycle</p>
          </CardContent>
        </Card>
      </section>

      <Card className="border-eco-200 bg-gradient-to-r from-eco-50 to-white dark:border-eco-700/40 dark:from-eco-900/20 dark:to-card">
        <CardContent className="flex flex-col items-center gap-2 p-6 text-center sm:flex-row sm:justify-between sm:text-left">
          <div className="flex items-center gap-3">
            <TreeDeciduous className="h-8 w-8 text-primary" />
            <div>
              <p className="font-bold">
                Твой вклад: {profile.reduceCount + profile.reuseCount + profile.recycleCount} действий
              </p>
              <p className="text-sm text-muted-foreground">
                Это счётчик активности, а не измерение экологического эффекта.
              </p>
            </div>
          </div>
          <ShareResultCard />
        </CardContent>
      </Card>

      <Card><CardContent className="flex flex-wrap items-center justify-between gap-4 p-6"><div><h2 className="text-xl font-bold">Эко-академия</h2><p className="text-muted-foreground">Пройдено уровней: {['basics','resources','systems'].filter(id=>(profile.game?.education?.[id]??0)>=4).length}/3</p></div><Button asChild><Link href="/learn">Продолжить обучение</Link></Button></CardContent></Card>
      <Card><CardContent className="flex flex-wrap items-center justify-between gap-4 p-6"><div><h2 className="text-xl font-bold">🌱 Мой экосад</h2><p className="text-muted-foreground">Растений: {profile.game?.garden?.length || 0}/12 · Монет: {profile.game?.coins || 0}</p></div><Button asChild><Link href="/garden">Открыть сад</Link></Button></CardContent></Card>
      <QuestPanel />

      <section aria-label="Достижения">
        <h2 className="mb-4 text-2xl font-bold">Достижения ({BADGES.filter(b=>profile.badges.includes(b.id)).length}/{BADGES.length})</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {BADGES.map((b) => {
            const earned = profile.badges.includes(b.id);
            return (
              <Card key={b.id} className={`text-center transition-all ${earned ? 'border-amber-300 bg-amber-50/50 dark:bg-amber-900/10' : 'opacity-50'}`}>
                <CardContent className="p-4">
                  <Trophy className={`mx-auto h-8 w-8 ${earned ? 'text-amber-500' : 'text-muted-foreground'}`} />
                  <p className="mt-2 text-sm font-bold">{b.name}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{b.description}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2" aria-label="История и уровни">
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">История действий</CardTitle>
          </CardHeader>
          <CardContent>
            {actions.length === 0 ? (
              <div className="space-y-3 py-4 text-center">
                <p className="text-sm text-muted-foreground">{actionTitleFor(profile)}</p>
                <div className="flex flex-wrap justify-center gap-2">
                  <Button asChild size="sm" className="gap-1">
                    <Link href="/recycle">Сканировать предмет</Link>
                  </Button>
                  <Button asChild size="sm" variant="outline">
                    <Link href="/games">Пройти квиз</Link>
                  </Button>
                </div>
              </div>
            ) : (
              <ul className="divide-y divide-border/60" aria-label="Список последних действий">
                {actions.slice(0, 8).map((a) => (
                  <li key={a.id} className="flex items-center justify-between py-2.5 text-sm">
                    <span>{a.title}</span>
                    <span className="flex items-center gap-2 text-muted-foreground">
                      <Badge variant="secondary">+{a.points}</Badge>
                      <time dateTime={a.date}>
                        {new Date(a.date).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })}
                      </time>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Уровни</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {LEVELS.map((l) => {
              const reached = profile.points >= l.minPoints;
              return (
                <div key={l.name} className={`flex items-center justify-between rounded-xl border p-3 ${reached ? 'border-primary/40 bg-primary/5' : ''}`}>
                  <span className="font-semibold">{l.name}</span>
                  <span className="text-sm text-muted-foreground">
                    {l.minPoints === 0 ? 'старт' : `${l.minPoints}+ баллов`} {reached && '✓'}
                  </span>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
