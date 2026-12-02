'use client';

import { Sprout, Wand2, Quote } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AIAnalysisTool } from '@/components/ai/AIAnalysisTool';

const DIY_EXAMPLES = [
  { item: 'Старые джинсы', ideas: 'Сумка-шоппер, органайзер для инструментов, фартук' },
  { item: 'Стеклянная банка', ideas: 'Светильник, ваза, банка для сыпучих' },
  { item: 'Пластиковая бутылка', ideas: 'Горшок для рассады, кормушка для птиц, лейка' },
  { item: 'Картонная коробка', ideas: 'Домик для кошки, ящик для хранения, органайзер для стола' },
  { item: 'Старая футболка', ideas: 'Многоразовые пакетики, тряпочки, плетёный коврик' },
  { item: 'Сломанный зонт', ideas: 'Дождевик-накидка, сумка-переноска, декор для сада' },
  { item: 'Втулки от бумаги', ideas: 'Кормушка, кабельный органайзер, семена-стартеры' },
  { item: 'Крышки от бутылок', ideas: 'Магнитики, мозаика, ёлочные игрушки' },
  { item: 'Старая кружка', ideas: 'Горшок для суккулента, подставка для ручек, подсвечник' },
  { item: 'Паллета (поддон)', ideas: 'Садовый стол, полка для цветов, вешалка' },
];

const QUOTES = [
  '«Самая тёплая куртка — та, что уже висит у тебя в шкафу» — принцип медленной моды',
  '«Вещь не израсходована, пока не исчерпаны все её жизни» — Эллен Макартур Фаундейшн',
  '«Худшее место для хорошей вещи — свалка» — народная эко-мудрость',
];

export function ReuseClient() {
  return (
    <div className="mx-auto max-w-5xl space-y-10 px-4 py-10">
      <header className="animate-fade-up space-y-3">
        <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-sky-600 dark:text-sky-400">
          <Sprout className="h-4 w-4" />
          Принцип второй
        </p>
        <h1 className="text-4xl font-extrabold">Reuse — Используй повторно</h1>
        <p className="max-w-3xl text-lg text-muted-foreground">
          Продлить жизнь вещи даже лучше, чем переработать: переработка требует энергии, а повторное использование — нет.
          По данным Фонда Эллен Макартур, использование вещи вдвое дольше снижает её углеродный след почти наполовину.
        </p>
      </header>

      <Tabs defaultValue="decide" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="decide">Выбросить или подарить?</TabsTrigger>
          <TabsTrigger value="diy" className="gap-2">
            <Wand2 className="h-4 w-4" />
            DIY-генератор
          </TabsTrigger>
        </TabsList>

        <TabsContent value="decide">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Оценщик: выбросить или подарить?</CardTitle>
              <p className="text-sm text-muted-foreground">
                Загрузи фото или опиши вещь и её состояние — получи несколько вариантов с условиями и эко-эффектом.
              </p>
            </CardHeader>
            <CardContent><AIAnalysisTool mode="evaluate" /></CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="diy">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Генератор идей второй жизни</CardTitle>
              <p className="text-sm text-muted-foreground">
                Загрузи фото или опиши вещь — получи разные идеи с инструкциями и эко-эффектом.
              </p>
            </CardHeader>
            <CardContent><AIAnalysisTool mode="diy" /></CardContent>
          </Card>

          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="text-lg">Примеры идей</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="grid gap-2 text-sm sm:grid-cols-2">
                {DIY_EXAMPLES.map((ex, i) => (
                  <li key={i} className="rounded-lg bg-muted/50 p-3">
                    <span className="font-semibold">{ex.item}</span> → {ex.ideas}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <section aria-label="Вдохновляющие цитаты" className="grid gap-4 sm:grid-cols-3">
        {QUOTES.map((q, i) => (
          <Card key={i} className="card-hover">
            <CardContent className="flex flex-col gap-3 p-5">
              <Quote className="h-5 w-5 text-sky-500" />
              <p className="text-sm leading-relaxed">{q}</p>
            </CardContent>
          </Card>
        ))}
      </section>
    </div>
  );
}
