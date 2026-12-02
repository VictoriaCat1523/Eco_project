'use client';

import { useState } from 'react';
import { Sparkles, Share2, X } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useProfile } from './TrioProfileProvider';
import { BADGES } from '@/lib/types';
import { siteUrl } from '@/lib/site';

export function ShareResultCard() {
  const { profile } = useProfile();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const shareText = `Я на Trio набрал(а) ${profile.points} баллов! Сокращай. Используй. Перерабатывай.`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${shareText} ${siteUrl}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <>
      <Button onClick={() => setOpen(true)} className="gap-2">
        <Share2 className="h-4 w-4" />
        Поделиться результатом
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              Твоя эко-карточка
            </DialogTitle>
            <DialogDescription>Покажи друзьям, как ты помогаешь планете</DialogDescription>
          </DialogHeader>
          <div
            className="rounded-2xl bg-gradient-to-br from-[#2E7D32] via-[#43A047] to-[#66BB6A] p-6 text-white shadow-lg"
            role="img"
            aria-label={`Эко-карточка: ${profile.points} баллов`}
          >
            <p className="text-sm font-semibold uppercase tracking-wider text-white/80">Мой эко-путь</p>
            <p className="mt-3 text-4xl font-extrabold">{profile.points} баллов</p>
            <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl bg-white/15 p-3">
                <p className="font-bold">{profile.badges.length}</p>
                <p className="text-white/80">достижений</p>
              </div>
              <div className="rounded-xl bg-white/15 p-3">
                <p className="font-bold">{profile.recycleCount + profile.reduceCount + profile.reuseCount}</p>
                <p className="text-white/80">действий</p>
              </div>
            </div>
            <p className="mt-4 text-xs text-white/80">Trio — Сокращай. Используй. Перерабатывай.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={copy} variant="secondary" className="flex-1">
              {copied ? 'Скопировано!' : 'Скопировать текст'}
            </Button>
            <Button onClick={() => setOpen(false)} variant="ghost" className="gap-1">
              <X className="h-4 w-4" />
              Закрыть
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Бейджей получено: {profile.badges.length} из {BADGES.length}
          </p>
        </DialogContent>
      </Dialog>
    </>
  );
}
