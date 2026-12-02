'use client';

import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

const FALLBACK_FACTS = [
  { text: 'Стекло можно перерабатывать бесконечно — его качество не падает.', source: 'FEVE' },
  { text: 'Переработка одной алюминиевой банки экономит энергию, которой хватит, чтобы телевизор работал 3 часа.', source: 'EPA' },
  { text: 'Из одной тонны макулатуры спасается около 17 деревьев.', source: 'Российский экологический союз' },
  { text: 'Многоразовая кружка окупает свой «углеродный след» уже через 20 использований.', source: 'UNEP' },
  { text: 'Одна пальчиковая батарейка загрязняет почву на площади 20 кв. м.', source: 'Росприроднадзор' },
  { text: 'Переработанный пластик требует на 88% меньше энергии, чем первичное производство.', source: 'OECD' },
  { text: 'Крышечки от бутылок делают из другого пластика, чем сами бутылки — их сортируют отдельно.', source: 'Система «Собирка»' },
];

export function FactOfTheDay() {
  const [fact, setFact] = useState<{ text: string; source: string } | null>(null);
  const [loading, setLoading] = useState(true);

  const loadFact = async (daily = false) => {
    setLoading(true);
    try {
      const res = await fetch('/api/fact-of-the-day' + (daily ? '?daily=1' : ''));
      if (!res.ok) throw new Error('fetch failed');
      const data = await res.json();
      if (data && typeof data.text === 'string' && typeof data.source === 'string') {
        setFact({ text: data.text, source: data.source });
      } else {
        throw new Error('bad shape');
      }
    } catch {
      const f = FALLBACK_FACTS[Math.floor(Math.random() * FALLBACK_FACTS.length)];
      setFact(f);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFact(true);
  }, []);

  return (
    <Card className="overflow-hidden border-eco-200 bg-gradient-to-br from-eco-50 to-white dark:border-eco-700/40 dark:from-eco-900/20 dark:to-card">
      <CardContent className="p-6 sm:p-8">
        <div className="flex items-center justify-between gap-4">
          <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-eco-700 dark:text-eco-300">
            <Sparkles className="h-4 w-4" />
            Факт дня
          </p>
          <button
            onClick={() => loadFact()}
            disabled={loading}
            className="rounded-full border border-eco-200 px-3 py-1 text-xs font-semibold text-eco-700 transition-colors hover:bg-eco-100 dark:border-eco-700/50 dark:text-eco-300 dark:hover:bg-eco-700/20"
          >
            Ещё факт
          </button>
        </div>
        {loading || !fact ? (
          <div className="mt-4 space-y-2">
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-5 w-1/2" />
          </div>
        ) : (
          <div className="mt-4" aria-live="polite">
            <p className="text-lg font-medium leading-relaxed">{fact.text}</p>
            <p className="mt-3 text-sm text-muted-foreground">Источник: {fact.source}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
