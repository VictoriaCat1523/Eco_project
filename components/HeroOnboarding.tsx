'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

const QUESTIONS = [
  {
    id: 'bags',
    label: 'Сколько пластиковых пакетов ты используешь в неделю?',
    options: ['Почти не использую', '1–3', '4–10', 'Больше 10'],
  },
  {
    id: 'bottles',
    label: 'Как часто покупаешь воду в пластиковых бутылках?',
    options: ['Никогда', 'Редко', 'Несколько раз в неделю', 'Каждый день'],
  },
  {
    id: 'food',
    label: 'Сколько еды выбрасываешь?',
    options: ['Почти ничего', 'Немного', 'Средне', 'Много — часто не успеваю съесть'],
  },
  {
    id: 'sort',
    label: 'Сортируешь ли ты мусор?',
    options: ['Да, всегда', 'Иногда', 'Почти нет', 'Нет'],
  },
  {
    id: 'clothes',
    label: 'Как часто покупаешь новую одежду?',
    options: ['Очень редко', 'Раз в пару месяцев', 'Раз в месяц', 'Часто'],
  },
  {
    id: 'cups',
    label: 'Покупаешь напитки в одноразовых стаканчиках?',
    options: ['Нет, у меня своя кружка', 'Иногда', 'Часто', 'Каждый день'],
  },
  {
    id: 'repair',
    label: 'Что делаешь со сломанными вещами?',
    options: ['Ремонтирую', 'Отдаю на переработку', 'Выбрасываю', 'Храню дома — жалко выбросить'],
  },
];

export function HeroOnboarding() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const router = useRouter();

  const current = QUESTIONS[step];
  const total = QUESTIONS.length;
  const canNext = current ? Boolean(answers[current.id]) : false;

  const next = () => {
    if (step < total - 1) {
      setStep(step + 1);
    } else {
      setOpen(false);
      router.push('/reduce?onboarding=1');
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) setStep(0); }}>
      <DialogTrigger asChild>
        <Button size="lg" className="gap-2">
          Начать эко-путь
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Короткий эко-опрос</DialogTitle>
          <DialogDescription>
            7 вопросов — и вы получите персональные советы по сокращению отходов. Это шаг {step + 1} из {total}.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={step + 1} aria-valuemin={1} aria-valuemax={total}>
            <div
              className="h-full rounded-full bg-primary transition-all duration-300"
              style={{ width: `${((step + 1) / total) * 100}%` }}
            />
          </div>
          <Label className="text-base font-semibold">{current.label}</Label>
          <RadioGroup
            value={answers[current.id] || ''}
            onValueChange={(v) => setAnswers((a) => ({ ...a, [current.id]: v }))}
            className="gap-2"
          >
            {current.options.map((opt) => (
              <Label
                key={opt}
                className="flex cursor-pointer items-center gap-3 rounded-xl border border-border p-3 text-sm font-normal transition-colors hover:bg-accent has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary/5"
              >
                <RadioGroupItem value={opt} />
                {opt}
              </Label>
            ))}
          </RadioGroup>
          <div className="flex justify-between gap-2">
            <Button variant="ghost" onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0}>
              Назад
            </Button>
            <Button onClick={next} disabled={!canNext}>
              {step === total - 1 ? 'Завершить' : 'Далее'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
