'use client';

import { useState, useRef, useEffect } from 'react';
import { Recycle as RecycleIcon, Camera, MessageCircle, MapPin, Quote, Send } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useProfile } from '@/components/TrioProfileProvider';
import { AIAnalysisTool } from '@/components/ai/AIAnalysisTool';

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

const DROP_POINTS = [
  { name: 'Пункт приёма «ЭкоДвор»', address: 'ул. Ленина, 42', types: 'Пластик, стекло, бумага', summary: 'Принимают ПЭТ-бутылки, стекло и картон. Работают ежедневно 9:00–20:00, есть удобный въезд для машин.' },
  { name: 'Сдай батарейку', address: 'пр. Мира, 15 (ТЦ «Радуга»)', types: 'Батарейки, электроника', summary: 'Специализированный пункт для батареек и мелкой электроники. Первый этаж, рядом с эскалатором.' },
  { name: 'Добрые вещи', address: 'ул. Садовая, 7', types: 'Одежда, текстиль', summary: 'Принимают одежду в хорошем состоянии, работают по субботам, есть примерочная.' },
  { name: 'СтеклоСбор', address: 'Заводская ул., 3', types: 'Стекло', summary: 'Принимают стеклобой любого цвета. Платят 3₽ за кг. Будни 8:00–17:00.' },
  { name: 'Школа №12 — эко-точка', address: 'ул. Школьная, 12', types: 'Бумага, крышечки', summary: 'Школьный пункт сбора макулатуры и пластиковых крышечек. Открыт для всех по будням после уроков.' },
];

const QUOTES = [
  '«Мусор — это ресурс на неправильном месте» — слоган движения раздельного сбора',
  '«Одна твоя отсортированная бутылка — минус 450 лет на свалке» — Trio',
  '«Переработка — это не подвиг, а привычка» — Гретта Тунберг (по мотивам выступлений)',
];

const SCAN_EXAMPLES = [
  'Пластиковая бутылка из-под воды → Пластик → жёлтый бак → сполоснуть, смять → флис для одежды',
  'Стеклянная банка → Стекло → зелёный бак → сполоснуть, снять крышку → новая банка за 30 дней',
  'Газета → Бумага → синий бак → снять плёнку при наличии → новая бумага и упаковка',
  'Батарейка → Опасные отходы → спецпункт → не выбрасывать в бак → извлекают ценные металлы',
  'Картонная коробка → Бумага → синий бак → снять скотч, сплющить → новая упаковка',
  'Алюминиевая банка → Металл → жёлтый бак → сполоснуть, смять → новая банка с экономией 95% энергии',
  'Кофейный стакан → Смешанный материал → общий бак (плёнка внутри) → не перерабатывается',
  'Пакет из-под сока → Композит → пункты «дой-пак» → сполоснуть, сжать → блокноты и сувениры',
  'Лампочка накаливания → Стекло → общий бак осторожно → не перерабатывается',
  'Просроченные лекарства → Опасные отходы → аптечка-пункт приёма → нейтрализация токсинов',
];

export function RecycleClient() {
  const { profile } = useProfile();

  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'assistant', text: 'Привет! Я Эко-справочник Trio. Спроси меня про сортировку — например, «куда девать батарейки?» или «можно ли сдать втулку?»' },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendChat = async () => {
    const q = chatInput.trim();
    if (!q || chatLoading) return;
    setMessages((m) => [...m, { role: 'user', text: q }]);
    setChatInput('');
    setChatLoading(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Ошибка сервера');
      if (typeof data.answer !== 'string') throw new Error('Неверный формат ответа');
      setMessages((m) => [...m, { role: 'assistant', text: data.answer }]);
    } catch (e) {
      setMessages((m) => [
        ...m,
        { role: 'assistant', text: e instanceof Error ? `Ошибка: ${e.message}` : 'Что-то пошло не так, попробуй ещё раз.' },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-10 px-4 py-10">
      <header className="animate-fade-up space-y-3">
        <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-amber-600 dark:text-amber-400">
          <RecycleIcon className="h-4 w-4" />
          Принцип третий
        </p>
        <h1 className="text-4xl font-extrabold">Recycle — Перерабатывай</h1>
        <p className="max-w-3xl text-lg text-muted-foreground">
          Раздельный сбор помогает направлять пригодные материалы на переработку. Правила приёма зависят от региона и оператора. Начни с одного предмета сегодня.
        </p>
      </header>

      <Tabs defaultValue="scanner" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="scanner" className="gap-2">
            <Camera className="h-4 w-4" />
            Сортировщик
          </TabsTrigger>
          <TabsTrigger value="chat" className="gap-2">
            <MessageCircle className="h-4 w-4" />
            Эко-справочник
          </TabsTrigger>
          <TabsTrigger value="map" className="gap-2">
            <MapPin className="h-4 w-4" />
            Пункты
          </TabsTrigger>
        </TabsList>

        <TabsContent value="scanner">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Сортировщик отходов</CardTitle>
              <p className="text-sm text-muted-foreground">
                Загрузи фото или опиши предмет. Ollama предложит возможный способ сдачи. Цвета баков различаются по регионам.
              </p>
            </CardHeader>
            <CardContent><AIAnalysisTool mode="sort" /></CardContent>
          </Card>

          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="text-lg">Шпаргалка: как сортировать самое популярное</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="grid gap-2 text-sm sm:grid-cols-2">
                {SCAN_EXAMPLES.map((ex, i) => (
                  <li key={i} className="rounded-lg bg-muted/50 p-3">{ex}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="chat">
          <Card className="flex flex-col">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-2xl">
                <MessageCircle className="h-6 w-6 text-primary" />
                Эко-справочник (офлайн)
              </CardTitle>
              <p className="text-sm text-muted-foreground">Справочник по ключевым словам без нейросети. Для свободного диалога используйте Trio AI.</p>
            </CardHeader>
            <CardContent><Button variant="outline" onClick={()=>window.dispatchEvent(new Event('trio:open-ai'))}>Открыть Trio AI (Ollama)</Button></CardContent>
            <CardContent className="flex max-h-[28rem] flex-col gap-3 overflow-y-auto" aria-live="polite">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${
                    m.role === 'user'
                      ? 'self-end bg-primary text-primary-foreground'
                      : 'self-start bg-muted'
                  }`}
                >
                  {m.text}
                </div>
              ))}
              {chatLoading && (
                <div className="self-start rounded-2xl bg-muted px-4 py-2.5 text-sm text-muted-foreground">
                  Эко-справочник печатает…
                </div>
              )}
              <div ref={chatEndRef} />
            </CardContent>
            <CardContent className="flex gap-2 border-t pt-4">
              <Input
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendChat()}
                placeholder="Спроси про любой отход…"
                aria-label="Вопрос Эко-справочнику"
              />
              <Button onClick={sendChat} disabled={chatLoading || !chatInput.trim()} aria-label="Отправить">
                <Send className="h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="map">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-2xl">
                <MapPin className="h-6 w-6 text-primary" />
                Примеры пунктов приёма
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Вымышленные примеры пунктов приёма. Адреса и часы работы не проверены; не используйте их для поездки.
              </p>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3" aria-label="Список пунктов приёма">
                {DROP_POINTS.map((p, i) => (
                  <li key={i} className="rounded-xl border p-4 transition-colors hover:bg-accent/50">
                    <p className="font-bold">{p.name}</p>
                    <p className="text-sm text-muted-foreground">{p.address}</p>
                    <p className="mt-1 text-xs text-muted-foreground">Принимают: {p.types}</p>
                    <p className="mt-2 rounded-lg bg-eco-50 p-2.5 text-sm text-eco-700 dark:bg-eco-900/20 dark:text-eco-300">
                      🤖 AI-резюме: {p.summary}
                    </p>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {profile.recycleCount > 0 && (
        <Card className="border-eco-200 bg-eco-50 dark:bg-eco-900/20">
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground">Твой счётчик сортировки</p>
            <p className="text-2xl font-extrabold text-eco-700 dark:text-eco-300">
              {profile.recycleCount} предметов ≈ {(profile.recycleCount * 0.12).toFixed(1)} кг вторсырья
            </p>
          </CardContent>
        </Card>
      )}

      <section aria-label="Вдохновляющие цитаты" className="grid gap-4 sm:grid-cols-3">
        {QUOTES.map((q, i) => (
          <Card key={i} className="card-hover">
            <CardContent className="flex flex-col gap-3 p-5">
              <Quote className="h-5 w-5 text-amber-500" />
              <p className="text-sm leading-relaxed">{q}</p>
            </CardContent>
          </Card>
        ))}
      </section>
    </div>
  );
}
