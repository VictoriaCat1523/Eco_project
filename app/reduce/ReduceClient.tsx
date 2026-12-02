'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Leaf, ShoppingBasket, BarChart3, Quote } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useProfile } from '@/components/TrioProfileProvider';
import { LoadingState, ErrorState } from '@/components/StatusStates';
import { AUDIT_QUESTIONS } from '@/lib/audit';
import type { EcoAuditResult, PurchaseAlternative } from '@/lib/types';

const QUOTES = [
  '«Лучший отход — тот, которого не было» — принцип zero waste движения',
  '«Самое экологичное покупка — та, которую ты не совершил» — анонимный эко-активист',
  '«Мы не наследуем землю у наших родителей, мы берём её взаймы у наших детей» — Антуан де Сент-Экзюпери',
];

export function ReduceClient() {
  const params = useSearchParams();
  const isOnboarding = params.get('onboarding') === '1';
  const { profile, addPoints } = useProfile();

  const [auditStep, setAuditStep] = useState(0);
  const [auditAnswers, setAuditAnswers] = useState<Record<string, string>>({});
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditError, setAuditError] = useState('');
  const [auditResult, setAuditResult] = useState<EcoAuditResult | null>(null);

  const [itemsInput, setItemsInput] = useState('');
  const [purchaseLoading, setPurchaseLoading] = useState(false);
  const [purchaseError, setPurchaseError] = useState('');
  const [purchaseResult, setPurchaseResult] = useState<PurchaseAlternative[]>([]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [auditStep]);

  const currentQ = AUDIT_QUESTIONS[auditStep];

  const submitAudit = async () => {
    if (auditLoading) return;
    setAuditLoading(true);
    setAuditError('');
    try {
      const answers = Object.entries(auditAnswers).map(([id, value]) => ({
        question: id,
        value: value,
      }));
      const res = await fetch('/api/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Ошибка сервера');
      if (typeof data.mainSource !== 'string' || !Array.isArray(data.steps)) {
        throw new Error('Неверный формат ответа');
      }
      setAuditResult(data as EcoAuditResult);
      addPoints('audit', 'Прошёл эко-аудит привычек');
    } catch (e) {
      setAuditError(e instanceof Error ? e.message : 'Попробуйте ещё раз');
    } finally {
      setAuditLoading(false);
    }
  };

  const submitPurchase = async () => {
    if (purchaseLoading) return;
    setPurchaseLoading(true);
    setPurchaseError('');
    setPurchaseResult([]);
    try {
      const items = itemsInput.split('\n').map((s) => s.trim()).filter(Boolean);
      if (items.length === 0) throw new Error('Добавьте хотя бы один товар');
      const res = await fetch('/api/purchase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Ошибка сервера');
      if (!Array.isArray(data.alternatives)) throw new Error('Неверный формат ответа');
      setPurchaseResult(data.alternatives);
      addPoints('purchase', 'Получил zero-waste альтернативы покупок');
    } catch (e) {
      setPurchaseError(e instanceof Error ? e.message : 'Попробуйте ещё раз');
    } finally {
      setPurchaseLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-10 px-4 py-10">
      <header className="animate-fade-up space-y-3">
        <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-eco-700 dark:text-eco-300">
          <Leaf className="h-4 w-4" />
          Принцип первый
        </p>
        <h1 className="text-4xl font-extrabold">Reduce — Сокращай</h1>
        <p className="max-w-3xl text-lg text-muted-foreground">
          Самый чистый мусор — тот, который вообще не появился. Каждый год в мире производится более 300 млн тонн пластика,
          и значительная часть используется минуты, а разлагается века. Сокращение — первый и самый мощный шаг.
        </p>
      </header>

      {isOnboarding && !auditResult && (
        <Card className="border-primary/40 bg-primary/5">
          <CardContent className="p-4 text-sm">
            Добро пожаловать! Ответы из приветственного опроса учтутся в аудите ниже — продолжай, осталось совсем немного.
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="audit" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="audit" className="gap-2">
            <BarChart3 className="h-4 w-4" />
            Эко-аудит
          </TabsTrigger>
          <TabsTrigger value="shopping" className="gap-2">
            <ShoppingBasket className="h-4 w-4" />
            Помощник покупок
          </TabsTrigger>
        </TabsList>

        <TabsContent value="audit">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Эко-аудит привычек</CardTitle>
              <p className="text-sm text-muted-foreground">
                7 коротких вопросов — и вы получите персональный отчёт: главный источник ваших отходов, 3 конкретных шага и расчёт экономии в кг CO₂ и рублях.
              </p>
            </CardHeader>
            <CardContent className="space-y-5">
              {!auditResult && !auditLoading && (
                <>
                  <div className="h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={auditStep + 1} aria-valuemin={1} aria-valuemax={AUDIT_QUESTIONS.length}>
                    <div className="h-full bg-primary transition-all duration-300" style={{ width: `${((auditStep + 1) / AUDIT_QUESTIONS.length) * 100}%` }} />
                  </div>
                  <div>
                    <Label className="text-base font-semibold">
                      {auditStep + 1}. {currentQ.label}
                    </Label>
                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      {currentQ.options.map((opt) => (
                        <button
                          key={opt}
                          onClick={() => {
                            setAuditAnswers((a) => ({ ...a, [currentQ.id]: opt }));
                            if (auditStep < AUDIT_QUESTIONS.length - 1) {
                              setTimeout(() => setAuditStep(auditStep + 1), 200);
                            }
                          }}
                          className={`rounded-xl border p-3 text-left text-sm transition-all hover:bg-accent ${
                            auditAnswers[currentQ.id] === opt ? 'border-primary bg-primary/5 font-semibold' : 'border-border'
                          }`}
                          aria-pressed={auditAnswers[currentQ.id] === opt}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex justify-between">
                    <Button variant="ghost" onClick={() => setAuditStep(Math.max(0, auditStep - 1))} disabled={auditStep === 0}>
                      Назад
                    </Button>
                    <Button
                      onClick={submitAudit}
                      disabled={auditStep !== AUDIT_QUESTIONS.length - 1 || !AUDIT_QUESTIONS.every(q => auditAnswers[q.id])}
                    >
                      Получить отчёт (+30 баллов)
                    </Button>
                  </div>
                </>
              )}

              {auditLoading && <LoadingState text="Обрабатываем ответы…" />}
              {auditError && <ErrorState message={auditError} />}

              {auditResult && !auditLoading && (
                <div className="space-y-4" aria-live="polite">
                  <div className="rounded-2xl border border-eco-200 bg-eco-50 p-5 dark:border-eco-700/40 dark:bg-eco-900/20">
                    <p className="text-sm font-semibold text-eco-700 dark:text-eco-300">Главный источник отходов</p>
                    <p className="mt-1 text-2xl font-extrabold">{auditResult.mainSource}</p>
                    <p className="mt-2 text-sm">{auditResult.reason}</p>
                  </div>
                  <div>
                    <p className="mb-2 font-semibold">3 конкретных шага:</p>
                    <p className="mb-2 text-xs text-muted-foreground">{auditResult.source === 'ollama' ? 'Рекомендации Ollama' : 'Офлайн-расчёт: рекомендации по вашим ответам, без ИИ'}</p>
                    <ol className="list-inside list-decimal space-y-2 text-sm">
                      {auditResult.steps.map((s, i) => (
                        <li key={i} className="rounded-lg bg-muted/60 p-3">{s}</li>
                      ))}
                    </ol>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl bg-sky-50 p-4 text-center dark:bg-sky-900/20">
                      <p className="text-2xl font-extrabold text-sky-600 dark:text-sky-400">−{auditResult.co2} кг</p>
                      <p className="text-sm text-muted-foreground">CO₂-экв. в год (сценарий)</p>
                    </div>
                    <div className="rounded-xl bg-amber-50 p-4 text-center dark:bg-amber-900/20">
                      <p className="text-2xl font-extrabold text-amber-600 dark:text-amber-400">{auditResult.money.toLocaleString('ru-RU')} ₽</p>
                      <p className="text-sm text-muted-foreground">экономии в год (сценарий)</p>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">{auditResult.assumptions}</p>
                  <p className="text-sm">{auditResult.personalNote}</p>
                  <Button variant="outline" onClick={() => { setAuditResult(null); setAuditStep(0); setAuditAnswers({}); }}>
                    Пройти аудит заново
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="shopping">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Помощник покупок</CardTitle>
              <p className="text-sm text-muted-foreground">
                Вставь свой список покупок — по строке на товар. Справочник предложит до 3 zero-waste альтернативы для каждой позиции.
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                value={itemsInput}
                onChange={(e) => setItemsInput(e.target.value)}
                placeholder={'Например:\nпакеты для овощей\nбутылка воды\nпищевая плёнка\nгубки для посуды'}
                rows={5}
                aria-label="Список покупок"
              />
              <Button onClick={submitPurchase} disabled={purchaseLoading} className="gap-2">
                <ShoppingBasket className="h-4 w-4" />
                Подобрать альтернативы
              </Button>
              {purchaseLoading && <LoadingState text="Ищем эко-альтернативы…" />}
              {purchaseError && <ErrorState message={purchaseError} />}
              {purchaseResult.length > 0 && (
                <ul className="space-y-3" aria-live="polite">
                  {purchaseResult.map((alt, i) => (
                    <li key={i} className="rounded-xl border p-4">
                      <p className="font-semibold">🛒 {alt.original}</p>
                      <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                        {alt.alternatives.map((a, j) => (
                          <li key={j} className="flex items-center gap-2">
                            <Badge variant="secondary" className="bg-eco-100 text-eco-700 dark:bg-eco-800/50 dark:text-eco-200">
                              {j + 1}
                            </Badge>
                            {a}
                          </li>
                        ))}
                      </ul>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {profile.reduceCount > 0 && (
        <Card className="border-eco-200 bg-eco-50 dark:bg-eco-900/20">
          <CardContent className="flex items-center justify-between gap-4 p-6">
            <div>
              <p className="text-sm text-muted-foreground">Счётчик сэкономленного</p>
              <p className="text-2xl font-extrabold text-eco-700 dark:text-eco-300">
                {profile.reduceCount} покупок сокращено ≈ {(profile.reduceCount * 0.015).toFixed(2)} кг пластика
              </p>
            </div>
            <Leaf className="h-10 w-10 text-eco-600" />
          </CardContent>
        </Card>
      )}

      <section aria-label="Вдохновляющие цитаты" className="grid gap-4 sm:grid-cols-3">
        {QUOTES.map((q, i) => (
          <Card key={i} className="card-hover">
            <CardContent className="flex flex-col gap-3 p-5">
              <Quote className="h-5 w-5 text-eco-500" />
              <p className="text-sm leading-relaxed">{q}</p>
            </CardContent>
          </Card>
        ))}
      </section>
    </div>
  );
}
