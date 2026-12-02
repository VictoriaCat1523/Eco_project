import Link from 'next/link';
import { ArrowRight, Leaf, Recycle, RefreshCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AnimatedCounter } from '@/components/AnimatedCounter';
import { FactOfTheDay } from '@/components/FactOfTheDay';
import { HeroOnboarding } from '@/components/HeroOnboarding';

const PRINCIPLES = [
  {
    href: '/reduce',
    emoji: '🟢',
    title: 'REDUCE',
    subtitle: 'Сокращай',
    text: 'Узнайте, где прячутся лишние отходы, и сократите их с эко-аудитом привычек и умным помощником покупок.',
    accent: 'bg-eco-700 hover:bg-eco-700/90',
    ring: 'hover:ring-eco-200',
  },
  {
    href: '/reuse',
    emoji: '🔵',
    title: 'REUSE',
    subtitle: 'Используй повторно',
    text: 'Не спешите выбрасывать! помощник подскажет: подарить, починить или продать — и предложит идеи второй жизни.',
    accent: 'bg-sky-600 hover:bg-sky-600/90',
    ring: 'hover:ring-sky-200',
  },
  {
    href: '/recycle',
    emoji: '🟡',
    title: 'RECYCLE',
    subtitle: 'Перерабатывай',
    text: 'Загрузите фото или опишите вещь — помощник подскажет, как её подготовить и куда сдать.',
    accent: 'bg-amber-500 hover:bg-amber-500/90',
    ring: 'hover:ring-amber-200',
  },
];

export default function HomePage() {
  const baseSorted = 48217;

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16">
      <section className="animate-fade-up py-14 text-center sm:py-20">
        <p className="mx-auto mb-4 w-fit rounded-full border border-eco-200 bg-eco-50 px-4 py-1.5 text-sm font-semibold text-eco-700 dark:border-eco-700/40 dark:bg-eco-700/10 dark:text-eco-200">
          Интерактивный помощник по экологии
        </p>
        <h1 className="mx-auto max-w-3xl text-5xl font-extrabold sm:text-6xl">
          <span className="trio-hero-gradient">
            Trio
          </span>
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground sm:text-xl">
          Сокращай. Используй. Перерабатывай. Три принципа, одна планета — и помощник, который помогает на каждом шаге.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <HeroOnboarding />
          <Button asChild size="lg"><Link href="/#tools">Перейти к инструментам</Link></Button>
          <Button asChild variant="outline" size="lg"><Link href="/learn">Изучить теорию</Link></Button>
          <Button asChild variant="outline" size="lg" className="gap-2">
            <Link href="/facts">
              Лента фактов
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
        <p className="mt-8 text-sm text-muted-foreground">
          Демонстрационный счётчик:{' '}
          <span className="font-bold text-primary">
            <AnimatedCounter target={baseSorted} />
          </span>{' '}
          предметов
        </p>
      </section>

      <section id="tools" className="grid gap-6 md:grid-cols-3 scroll-mt-24" aria-labelledby="tools-heading">
        <div className="text-center md:col-span-3">
          <h2 id="tools-heading" className="text-3xl font-extrabold">Инструменты Trio</h2>
          <p className="mt-2 text-muted-foreground">Выбери один из трёх принципов и примени знания на практике.</p>
        </div>
        {PRINCIPLES.map((p) => (
          <Link key={p.href} href={p.href} className="group focus-visible:outline-none">
            <Card
              className={`card-hover h-full ring-2 ring-transparent ${p.ring}`}
            >
              <CardHeader>
                <span className="text-4xl transition-transform duration-300 group-hover:scale-110" aria-hidden>
                  {p.emoji}
                </span>
                <CardTitle className="mt-2 text-2xl">
                  {p.title}
                  <span className="block text-base font-semibold text-muted-foreground">{p.subtitle}</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed text-muted-foreground">{p.text}</p>
                <span
                  className={`mt-4 inline-flex items-center gap-1.5 rounded-full ${p.accent} px-4 py-2 text-sm font-semibold text-white transition-transform group-hover:scale-105`}
                >
                  Начать
                  <ArrowRight className="h-4 w-4" />
                </span>
              </CardContent>
            </Card>
          </Link>
        ))}
      </section>

      <section className="mt-14">
        <FactOfTheDay />
      </section>

      <section className="mt-14 grid gap-6 sm:grid-cols-3">
        {[
          { icon: Leaf, title: 'Экология на практике', text: 'Текстовый сортировщик, эко-аудит и умные идеи — всё на русском языке.' },
          { icon: RefreshCcw, title: 'Привычки, а не подвиги', text: 'Маленькие ежедневные шаги дают больше, чем редкие подвиги.' },
          { icon: Recycle, title: 'Игра + результат', text: 'Баллы, бейджи и стрики превращают пользу в удовольствие.' },
        ].map(({ icon: Icon, title, text }) => (
          <Card key={title} className="card-hover">
            <CardContent className="flex flex-col items-center gap-3 p-6 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-eco-100 text-eco-700 dark:bg-eco-700/20 dark:text-eco-300">
                <Icon className="h-6 w-6" />
              </span>
              <h3 className="font-bold">{title}</h3>
              <p className="text-sm text-muted-foreground">{text}</p>
            </CardContent>
          </Card>
        ))}
      </section>
    </div>
  );
}
