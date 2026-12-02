'use client';

import { useState } from 'react';
import { Info, Heart, ShieldCheck, Users, Handshake, Mail } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { SuccessState } from '@/components/StatusStates';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';

type TeamMember = {
  name: string;
  role: string;
  status: string;
  bio: string;
  initials: string;
  avatar: string | null;
  socials?: Record<string, string>;
};

// A — основной вариант: «Дизайн и разработка» / «Идея, контент и документация».
// B — «Сооснователь проекта» / «Сооснователь проекта».
// C — «AI-инструменты и интерфейс» / «Теория, обучение и документация».
// Для смены варианта измените role и при необходимости bio у обеих участниц.
const TEAM: TeamMember[] = [
  {
    name: 'Конькова Виктория',
    role: 'Дизайн и разработка',
    // role: 'Сооснователь проекта', // B
    // role: 'AI-инструменты и интерфейс', // C
    status: 'Студентка 1 курса',
    bio: 'Отвечала за дизайн, интерфейс и AI-функции Trio.',
    initials: 'КВ',
    avatar: null, // Позже можно указать путь к реальному фото из /public/team/.
    socials: {},
  },
  {
    name: 'Толоконникова Юлия',
    role: 'Идея, контент и документация',
    // role: 'Сооснователь проекта', // B
    // role: 'Теория, обучение и документация', // C
    status: 'Студентка 1 курса',
    bio: 'Отвечала за идею проекта, структуру обучения, тексты и подготовку проектной документации.',
    initials: 'ТЮ',
    avatar: null, // Позже можно указать путь к реальному фото из /public/team/.
    socials: {},
  },
];

function TeamCard({ member }: { member: TeamMember }) {
  const socials = Object.entries(member.socials ?? {}).filter(([, url]) => url.trim() !== '');

  return (
    <Card className="card-hover h-full">
      <CardContent className="space-y-4 p-6 sm:p-7">
        <Avatar className="h-20 w-20">
          {member.avatar && <AvatarImage src={member.avatar} alt={member.name} className="object-cover" />}
          <AvatarFallback className="bg-eco-700 text-2xl font-bold text-white" aria-hidden="true">
            {member.initials}
          </AvatarFallback>
        </Avatar>
        <div className="space-y-1">
          <h3 className="text-xl font-bold">{member.name}</h3>
          <p className="text-sm text-muted-foreground">{member.status}</p>
          <p className="text-sm font-medium text-primary">{member.role}</p>
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">{member.bio}</p>
        {socials.length > 0 && (
          <div className="flex flex-wrap gap-3 text-sm">
            {socials.map(([label, url]) => (
              <a key={label} href={url} target="_blank" rel="noopener noreferrer" className="text-primary underline-offset-4 hover:underline">
                {label}
              </a>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

const SOURCES = [
  { name: 'ООН по окружающей среде (UNEP)', url: 'https://www.unep.org' },
  { name: 'Фонд Эллен Макартур', url: 'https://www.ellenmacarthurfoundation.org' },
  { name: 'Greenpeace Россия', url: 'https://greenpeace.ru' },
  { name: 'Росприроднадзор', url: 'https://rpn.gov.ru' },
  { name: 'EPA (Агентство по охране среды США)', url: 'https://www.epa.gov' },
  { name: 'Всемирный фонд дикой природы (WWF)', url: 'https://wwf.ru' },
  { name: 'МГЭИК (IPCC)', url: 'https://www.ipcc.ch' },
];

const PARTNERS = [
  'Движение «РазДельный Сбор»',
  'Сеть «Собирка»',
  'Школьный эко-проект «Зелёный класс»',
  'Пункты приёма «ЭкоДвор»',
];

const FAQ = [
  { q: 'Это бесплатно?', a: 'Да, полностью. Все функции сайта — аудит, сортировщик, игры и факты — доступны без оплаты и без регистрации.' },
  { q: 'Откуда вы берёте данные и цифры?', a: 'Каждый факт сопровождается источником: UNEP, EPA, WWF, Росприроднадзор и другие. Мы не публикуем цифры без проверки.' },
  { q: 'Можно ли использовать сайт в школе?', a: 'Да! Trio отлично подходит для классных часов и эко-уроков. Есть рейтинг классов и совместные задания.' },
  { q: 'Нейросеть правда работает?', a: 'Сейчас сайт использует встроенный умный движок с базой проверенных знаний. Он отвечает мгновенно и не требует ключей. Подключение внешних нейросетей — в планах.' },
  { q: 'Мои данные сохраняются?', a: 'Ваш прогресс хранится в браузере на вашем устройстве — мы не собираем персональные данные и не требуем регистрации.' },
  { q: 'Как найти пункт приёма рядом со мной?', a: 'Загляните в раздел Recycle → «Карта». Мы помечаем, что принимают в каждой точке, и добавляем краткое резюме по отзывам.' },
  { q: 'Как помочь проекту?', a: 'Расскажите о нас классу или друзьям, проведите эко-урок с Trio или напишите нам — будем рады волонтёрам и партнёрам.' },
];

export function AboutClient() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSent(true);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-12 px-4 py-10">
      <header className="animate-fade-up space-y-3">
        <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-primary">
          <Info className="h-4 w-4" />
          О проекте
        </p>
        <h1 className="text-4xl font-extrabold">Trio — Сокращай. Используй. Перерабатывай.</h1>
        <p className="text-lg text-muted-foreground">Мы делаем экологию понятной, простой и немного игровой.</p>
      </header>

      <section className="space-y-4" aria-label="Миссия проекта">
        <h2 className="flex items-center gap-2 text-2xl font-bold">
          <Heart className="h-6 w-6 text-primary" />
          Наша миссия
        </h2>
        <div className="space-y-3 text-base leading-relaxed text-muted-foreground">
          <p>
            Каждый человек производит около 400 кг мусора в год — и почти половину из этого можно было бы переработать или не создавать вовсе.
            Проблема не в лени, а в том, что сортировка кажется сложной, а информация противоречивой.
          </p>
          <p>
            Trio решает это: справочник подсказывает, куда девать конкретную вещь, аудит показывает, где именно ты теряешь деньги и ресурс,
            а баллы и бейджи превращают пользу в привычку. Мы верим, что экология — это не про запреты, а про осознанный выбор.
          </p>
        </div>
      </section>

      <section className="space-y-4" aria-label="Как это работает">
        <h2 className="text-2xl font-bold">Как это работает</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { emoji: '🟢', title: 'Reduce', text: 'Эко-аудит находит главный источник твоих отходов и предлагает 3 шага с расчётом экономии. Помощник покупок заменяет одноразовые товары на многоразовые.' },
            { emoji: '🔵', title: 'Reuse', text: 'Оценщик решает: подарить, починить или продать вещь. DIY-генератор придумывает до 5 идей второй жизни с инструкциями.' },
            { emoji: '🟡', title: 'Recycle', text: 'Сортировщик определяет материал и подсказывает бак. Эко-справочник отвечает на любые вопросы, а карта помогает найти пункт приёма.' },
          ].map((p) => (
            <Card key={p.title} className="card-hover">
              <CardContent className="p-5">
                <p className="text-3xl" aria-hidden>{p.emoji}</p>
                <p className="mt-2 font-bold">{p.title}</p>
                <p className="mt-1 text-sm text-muted-foreground">{p.text}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="space-y-4" aria-label="Команда">
        <h2 className="flex items-center gap-2 text-2xl font-bold">
          <Users className="h-6 w-6 text-primary" />
          Команда
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {TEAM.map((member) => (
            <TeamCard key={member.name} member={member} />
          ))}
        </div>
      </section>

      <section className="space-y-4" aria-label="Достоверность">
        <h2 className="flex items-center gap-2 text-2xl font-bold">
          <ShieldCheck className="h-6 w-6 text-primary" />
          Достоверность
        </h2>
        <p className="text-sm text-muted-foreground">
          Каждая цифра на сайте — из авторитетного источника. Мы используем данные международных организаций
          и российских экологических ведомств, а эксперт-эколог проверяет факты перед публикацией.
        </p>
        <ul className="grid gap-2 sm:grid-cols-2">
          {SOURCES.map((s) => (
            <li key={s.name}>
              <a
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-xl border p-3 text-sm transition-colors hover:bg-accent"
              >
                {s.name}
                <span aria-hidden>↗</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-4" aria-label="Партнёры">
        <h2 className="flex items-center gap-2 text-2xl font-bold">
          <Handshake className="h-6 w-6 text-primary" />
          Партнёры
        </h2>
        <div className="flex flex-wrap gap-2">
          {PARTNERS.map((p) => (
            <span key={p} className="rounded-full border border-border px-4 py-2 text-sm">{p}</span>
          ))}
        </div>
      </section>

      <section className="space-y-4" aria-label="Частые вопросы">
        <h2 className="text-2xl font-bold">Частые вопросы</h2>
        <Accordion type="single" collapsible className="w-full">
          {FAQ.map((f, i) => (
            <AccordionItem key={i} value={`faq-${i}`}>
              <AccordionTrigger className="text-left">{f.q}</AccordionTrigger>
              <AccordionContent className="text-sm text-muted-foreground">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      <section className="space-y-4" aria-label="Контакты">
        <h2 className="flex items-center gap-2 text-2xl font-bold">
          <Mail className="h-6 w-6 text-primary" />
          Написать нам
        </h2>
        {sent ? (
          <SuccessState message="Спасибо! Мы прочитаем твоё сообщение и ответим на почту." />
        ) : (
          <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="contact-name">Как тебя зовут?</Label>
              <Input id="contact-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Имя" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact-email">Email для ответа</Label>
              <Input id="contact-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="contact-message">Сообщение</Label>
              <Textarea id="contact-message" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Идея, вопрос или предложение…" required />
            </div>
            <Button type="submit" className="sm:col-span-2 sm:w-fit">Отправить сообщение</Button>
          </form>
        )}
      </section>
    </div>
  );
}
