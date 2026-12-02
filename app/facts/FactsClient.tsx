'use client';

import { useState, useEffect } from 'react';
import { BookOpen, RefreshCcw, Share2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/StatusStates';

interface Fact {
  text: string;
  source: string;
  category: string;
}

const CATEGORIES = ['Все', 'Пластик', 'Стекло', 'Бумага', 'Органика', 'Опасные отходы', 'Металл', 'Одежда'];

const MORE_BUTTON_TEXTS = ['Ещё факт!', 'Дай ещё!', 'Удиви меня', 'Хочу ещё', 'Продолжай!'];

export function FactsClient() {
  const [category, setCategory] = useState('Все');
  const [facts, setFacts] = useState<Fact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const loadFact = async (cat: string, exclude: string[] = []) => {
    const res = await fetch(`/api/fact-of-the-day?category=${encodeURIComponent(cat === 'Все' ? 'all' : cat)}&exclude=${encodeURIComponent(JSON.stringify(exclude))}`);
    if (res.status === 404) throw new Error('Все факты в этой категории уже показаны. Выберите другую категорию.');
    if (!res.ok) throw new Error('Не удалось загрузить факт');
    const data = await res.json();
    if (typeof data.text !== 'string' || typeof data.source !== 'string') throw new Error('Неверный формат');
    return { text: data.text, source: data.source, category: data.category || cat } as Fact;
  };

  const addMore = async () => {
    setLoading(true);
    setError('');
    try {
      const fact = await loadFact(category, facts.map((f) => f.text));
      setFacts((prev) => [fact, ...prev].slice(0, 20));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Попробуйте ещё раз');
    } finally {
      setLoading(false);
    }
  };

  const changeCategory = (cat: string) => {
    if (cat === category || loading) return;
    setCategory(cat);
    setFacts([]);
  };

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    (async () => {
      try {
        const f = await loadFact(category);
        if (!cancelled) setFacts([f]);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Попробуйте ещё раз');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [category]);

  const shareFact = async (fact: Fact, idx: number) => {
    const text = `${fact.text} (${fact.source}) — узнал(а) на Trio 🌱`;
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Факт о переработке', text });
      } else {
        await navigator.clipboard.writeText(text);
        setCopiedIdx(idx);
        setTimeout(() => setCopiedIdx(null), 2000);
      }
    } catch {
      // пользователь отменил шаринг — ничего не делаем
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-10">
      <header className="animate-fade-up space-y-3 text-center">
        <p className="flex items-center justify-center gap-2 text-sm font-bold uppercase tracking-wide text-primary">
          <BookOpen className="h-4 w-4" />
          Копилка знаний
        </p>
        <h1 className="text-4xl font-extrabold">Факты о переработке</h1>
        <p className="text-lg text-muted-foreground">
          Здесь собраны сведения о переработке. Названия источников указаны для справки; отдельные цифры требуют проверки. Листай, фильтруй, делись с друзьями.
        </p>
      </header>

      <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Фильтр по категориям">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            disabled={loading}
            onClick={() => changeCategory(cat)}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
              category === cat ? 'border-primary bg-primary text-primary-foreground' : 'border-border hover:bg-accent'
            }`}
            aria-pressed={category === cat}
          >
            {cat}
          </button>
        ))}
      </div>

      {error && <ErrorState message={error} />}

      <div className="space-y-4" aria-live="polite">
        {facts.map((fact, i) => (
          <Card key={`${fact.text}-${i}`} className="card-hover animate-fade-up">
            <CardContent className="space-y-3 p-5">
              <Badge variant="secondary" className="bg-eco-100 text-eco-700 dark:bg-eco-800/50 dark:text-eco-200">
                {fact.category}
              </Badge>
              <p className="text-base leading-relaxed">{fact.text}</p>
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm text-muted-foreground">({fact.source})</p>
                <Button variant="ghost" size="sm" onClick={() => shareFact(fact, i)} className="gap-1.5">
                  <Share2 className="h-4 w-4" />
                  {copiedIdx === i ? 'Скопировано!' : 'Поделиться'}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {loading && (
        <div className="space-y-3">
          <Skeleton className="h-24 w-full rounded-2xl" />
        </div>
      )}

      <div className="flex justify-center">
        <Button onClick={addMore} disabled={loading} size="lg" className="gap-2">
          <RefreshCcw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          {MORE_BUTTON_TEXTS[facts.length % MORE_BUTTON_TEXTS.length]}
        </Button>
      </div>
    </div>
  );
}
