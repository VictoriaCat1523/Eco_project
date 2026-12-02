'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { Gamepad2, Trophy, Target, RotateCcw } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useProfile } from '@/components/TrioProfileProvider';
import { QuestPanel } from '@/components/QuestPanel';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import TheoryQuizzes from '@/app/learn/quiz/TheoryQuizzes';
import LearnClient from '@/app/learn/LearnClient';
import { BADGES } from '@/lib/types';
import type { Principle } from '@/lib/types';
import { LoadingState, ErrorState } from '@/components/StatusStates';
import { BINS, SORT_ITEMS } from '@/lib/gameData';
import { shuffle } from '@/lib/shuffle';
import type { SortItem } from '@/lib/gameData';
import type { QuizQuestion, LeaderboardEntry } from '@/lib/types';

const DEMO_LEADERBOARD: LeaderboardEntry[] = [
  { name: 'Класс 7«Б», школа №12', kind: 'class', points: 1840 },
  { name: 'Эко-команда «Зелёные»', kind: 'class', points: 1620 },
  { name: 'Мария П.', kind: 'user', points: 940 },
  { name: 'Артём К.', kind: 'user', points: 875 },
  { name: 'Софья В.', kind: 'user', points: 810 },
];

export function GamesClient({initialPrinciple}:{initialPrinciple?:Principle} = {}) {
  const { profile, addPoints } = useProfile();

  // Квиз
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizLoading, setQuizLoading] = useState(false);
  const [quizError, setQuizError] = useState('');
  const [quizDone, setQuizDone] = useState(false);

  // Мини-игра
  const [gameItems, setGameItems] = useState<SortItem[]>(() => SORT_ITEMS.slice(0, 8));
  const [currentItemIdx, setCurrentItemIdx] = useState(0);
  const [gameScore, setGameScore] = useState(0);
  const [gameFeedback, setGameFeedback] = useState<{ correct: boolean; message: string } | null>(null);
  const [gameFinished, setGameFinished] = useState(false);
  const [dragOverBin, setDragOverBin] = useState<string | null>(null);

  const locked = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const startQuiz = async () => {
    if (quizLoading) return;
    setQuizQuestions([]);
    setQuizLoading(true);
    setQuizError('');
    setQuizDone(false);
    setQuizIndex(0);
    setQuizScore(0);
    setSelected(null);
    try {
      const res = await fetch('/api/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ level: Math.floor(profile.points / 200) + 1 }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Ошибка сервера');
      if (!Array.isArray(data.questions) || data.questions.length === 0) throw new Error('Не пришли вопросы');
      setQuizQuestions(data.questions);
    } catch (e) {
      setQuizError(e instanceof Error ? e.message : 'Попробуйте ещё раз');
    } finally {
      setQuizLoading(false);
    }
  };

  const answerQuiz = (idx: number) => {
    if (selected !== null) return;
    setSelected(idx);
    const correct = idx === quizQuestions[quizIndex].correctIndex;
    if (correct) setQuizScore((s) => s + 1);
  };

  const nextQuestion = () => {
    if (quizIndex < quizQuestions.length - 1) {
      setQuizIndex(quizIndex + 1);
      setSelected(null);
    } else {
      setQuizDone(true);
      const perfect = quizScore === quizQuestions.length;
      if (perfect) {
        addPoints('quiz', 'Прошёл эко-квиз без ошибок', {perfect:true});
      } else {
        addPoints('quiz', `Прошёл эко-квиз (${quizScore}/${quizQuestions.length})`);
      }
    }
  };

  const handleDrop = useCallback(
    (binId: string) => {
      if (locked.current || gameFinished || currentItemIdx >= gameItems.length) return;
      locked.current = true;
      const item = gameItems[currentItemIdx];
      const correct = item.bin === binId;
      const binName = BINS.find((b) => b.id === binId)?.name || '';
      if (correct) {
        setGameScore((s) => s + 1);
        setGameFeedback({ correct: true, message: `Верно! ${item.name} — в бак «${binName}».` });
      } else {
        setGameFeedback({
          correct: false,
          message: `Ой! ${item.name} нельзя в «${binName}». Правильный бак — «${BINS.find((b) => b.id === item.bin)?.name}».`,
        });
      }
      timer.current = setTimeout(() => {
        locked.current = false;
        setGameFeedback(null);
        if (currentItemIdx + 1 >= gameItems.length) {
          setGameFinished(true);
          addPoints('sorting', `Мини-игра «Сортировка»: ${gameScore + (correct ? 1 : 0)}/${gameItems.length}`);
        } else {
          setCurrentItemIdx((i) => i + 1);
        }
      }, 1200);
    },
    [currentItemIdx, gameItems, gameFinished, gameScore, addPoints],
  );

  const restartGame = () => {
    locked.current = false;
    if (timer.current) clearTimeout(timer.current);
    setGameItems(shuffle(SORT_ITEMS).slice(0, 8));
    setCurrentItemIdx(0);
    setGameScore(0);
    setGameFinished(false);
    setGameFeedback(null);
  };

  const currentItem = gameItems[currentItemIdx];

  return (
    <div className="mx-auto max-w-5xl space-y-10 px-4 py-10">
      <Breadcrumbs items={[{label:"Обучение",href:"/learn"},{label:"Тесты"}]}/><header className="animate-fade-up space-y-3">
        <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-primary">
          <Gamepad2 className="h-4 w-4" />
          Геймификация
        </p>
        <h1 className="text-4xl font-extrabold">Проверь себя</h1>
        <p className="max-w-3xl text-lg text-muted-foreground">
          Учиться помогать планете можно и нужно в игровой форме: квиз тренирует знания, мини-игра — привычку сортировать,
          а стрики и баллы не дают остановиться.
        </p>
      </header>

      <Tabs defaultValue="quiz" className="space-y-6">
        <TabsList className="grid h-auto w-full grid-cols-2 sm:grid-cols-4">
          <TabsTrigger value="quiz">Эко-квиз</TabsTrigger>
          <TabsTrigger value="sort">Сортировка</TabsTrigger>
          <TabsTrigger value="quests">Задания</TabsTrigger>
          <TabsTrigger value="rating">Рейтинг</TabsTrigger>
        </TabsList>

        <TabsContent value="quiz" forceMount className="space-y-6 data-[state=inactive]:hidden"><TheoryQuizzes initialPrinciple={initialPrinciple}/>
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Эко-квиз</CardTitle>
              <p className="text-sm text-muted-foreground">
                Вопросы подстраиваются под твой уровень. За каждый ответ — объяснение. Пройти квиз = +20 баллов.
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              {quizLoading && <LoadingState text="Подбираем вопросы из банка…" />}
              {quizError && <ErrorState message={quizError} />}

              {quizQuestions.length === 0 && !quizLoading && !quizError && (
                <Button onClick={startQuiz}>Начать квиз</Button>
              )}

              {quizQuestions.length > 0 && !quizDone && (
                <>
                  <Progress value={((quizIndex + 1) / quizQuestions.length) * 100} aria-label="Прогресс квиза" />
                  <p className="text-lg font-semibold">
                    {quizIndex + 1}. {quizQuestions[quizIndex].question}
                  </p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {quizQuestions[quizIndex].options.map((opt, i) => {
                      const isCorrect = i === quizQuestions[quizIndex].correctIndex;
                      const showState = selected !== null;
                      return (
                        <button
                          key={i}
                          onClick={() => answerQuiz(i)}
                          disabled={showState}
                          className={`rounded-xl border p-3 text-left text-sm transition-all ${
                            showState && isCorrect
                              ? 'border-eco-500 bg-eco-50 font-semibold dark:bg-eco-900/30'
                              : showState && selected === i
                                ? 'border-red-400 bg-red-50 dark:bg-red-900/20'
                                : 'border-border hover:bg-accent'
                          }`}
                          aria-pressed={selected === i}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {selected !== null && (
                    <div className="space-y-3" aria-live="polite">
                      <p className="rounded-lg bg-muted/60 p-3 text-sm">
                        {selected === quizQuestions[quizIndex].correctIndex ? '✅ Верно! ' : '❌ Не совсем. '}
                        {quizQuestions[quizIndex].explanation}
                      </p>
                      <Button onClick={nextQuestion}>
                        {quizIndex < quizQuestions.length - 1 ? 'Следующий вопрос' : 'Завершить квиз'}
                      </Button>
                    </div>
                  )}
                </>
              )}

              {quizDone && (
                <div className="space-y-3 rounded-2xl border border-eco-200 bg-eco-50 p-6 text-center dark:border-eco-700/40 dark:bg-eco-900/20" aria-live="polite">
                  <Trophy className="mx-auto h-10 w-10 text-amber-500" />
                  <p className="text-2xl font-extrabold">
                    {quizScore} из {quizQuestions.length} правильных!
                  </p>
                  <p className="text-sm text-muted-foreground">+20 баллов зачислено. Приходи завтра — вопросы будут новые!</p>
                  <Button onClick={startQuiz} variant="outline" className="gap-2">
                    <RotateCcw className="h-4 w-4" />
                    Играть ещё раз
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
          <LearnClient/>
        </TabsContent>

        <TabsContent value="sort">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-2xl">
                <Target className="h-6 w-6 text-primary" />
                Мини-игра «Сортировка»
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Перетаскивай предметы в правильные баки. За ошибку — объяснение. Пройти игру = +20 баллов.
              </p>
            </CardHeader>
            <CardContent className="space-y-6">
              {gameFinished ? (
                <div className="space-y-3 rounded-2xl border border-eco-200 bg-eco-50 p-6 text-center dark:border-eco-700/40 dark:bg-eco-900/20" aria-live="polite">
                  <p className="text-2xl font-extrabold">Результат: {gameScore} из {gameItems.length}</p>
                  <p className="text-sm text-muted-foreground">+20 баллов зачислено. Сортировка — твоё!</p>
                  <Button onClick={restartGame} variant="outline" className="gap-2">
                    <RotateCcw className="h-4 w-4" />
                    Играть ещё раз
                  </Button>
                </div>
              ) : (
                <>
                  <Progress value={(currentItemIdx / gameItems.length) * 100} aria-label="Прогресс игры" />
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">Предмет {currentItemIdx + 1} из {gameItems.length}</p>
                    <p className="mt-2 text-5xl cursor-grab" draggable={!gameFeedback} onDragStart={(e) => e.dataTransfer.setData("text/plain", currentItem.name)} aria-hidden>{currentItem.emoji}</p>
                    <p className="mt-2 text-xl font-bold">{currentItem.name}</p>
                  </div>
                  <div
                    className="grid grid-cols-2 gap-3 sm:grid-cols-5"
                    role="group"
                    aria-label="Баки для сортировки"
                  >
                    {BINS.map((bin) => (
                      <button
                        key={bin.id}
                        disabled={!!gameFeedback}
                        onClick={() => handleDrop(bin.id)}
                        onDragOver={(e) => { e.preventDefault(); setDragOverBin(bin.id); }}
                        onDragLeave={() => setDragOverBin(null)}
                        onDrop={(e) => { e.preventDefault(); setDragOverBin(null); handleDrop(bin.id); }}
                        className={`rounded-2xl border-2 p-4 text-center transition-all ${
                          dragOverBin === bin.id ? 'scale-105 border-primary' : 'border-border'
                        } hover:scale-105`}
                        style={{ backgroundColor: `${bin.color}18` }}
                        aria-label={`Бак ${bin.name}`}
                      >
                        <span className="mx-auto block h-8 w-8 rounded-lg" style={{ backgroundColor: bin.color }} aria-hidden />
                        <span className="mt-2 block text-sm font-semibold">{bin.name}</span>
                      </button>
                    ))}
                  </div>
                  {gameFeedback && (
                    <p
                      className={`rounded-lg p-3 text-center text-sm ${
                        gameFeedback.correct
                          ? 'bg-eco-100 text-eco-700 dark:bg-eco-900/40 dark:text-eco-200'
                          : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'
                      }`}
                      aria-live="assertive"
                    >
                      {gameFeedback.message}
                    </p>
                  )}
                  <p className="text-center text-xs text-muted-foreground">Нажми на бак или перетащи предмет мышью</p>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="quests" className="space-y-6"><p className="rounded-xl border p-4 font-semibold">Серия посещений: {profile.streakDays} дн.</p><QuestPanel/><section className="rounded-xl border p-4"><h2 className="text-xl font-bold">Достижения</h2><ul className="mt-3 grid gap-2 sm:grid-cols-2">{BADGES.filter(b=>profile.badges.includes(b.id)).map(b=><li key={b.id} className="rounded-lg bg-muted p-2">✓ {b.name}</li>)}</ul>{profile.badges.length===0&&<p>Пока нет достижений.</p>}</section></TabsContent>
        <TabsContent value="rating" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Рейтинг</CardTitle>
              <p className="text-sm text-muted-foreground">Демонстрационные данные, не реальный онлайн-рейтинг. Твой счёт: {profile.points} баллов.</p>
            </CardHeader>
            <CardContent>
              <ol className="space-y-2" aria-label="Таблица рейтинга">
                {DEMO_LEADERBOARD.map((entry, i) => (
                  <li key={i} className="flex items-center justify-between rounded-xl border p-3">
                    <span className="flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 font-bold text-primary">
                        {i + 1}
                      </span>
                      <span>
                        {entry.name}
                        <Badge variant="secondary" className="ml-2">{entry.kind === 'class' ? 'класс' : 'игрок'}</Badge>
                      </span>
                    </span>
                    <span className="font-bold text-primary">{entry.points}</span>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>


        </TabsContent>
      </Tabs>
    </div>
  );
}
