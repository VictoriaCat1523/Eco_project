import type { EcoAuditResult } from './types';

export const AUDIT_QUESTIONS = [
  {
    id: 'q1',
    label: 'Сколько раз в неделю покупаешь кофе навынос?',
    options: ['Никогда', '1–3 раза', '4–7 раз', 'Каждый день'],
  },
  {
    id: 'q2',
    label: 'Сколько пластиковых пакетов используешь в неделю?',
    options: ['Почти нет', '1–5', '6–15', 'Больше 15'],
  },
  {
    id: 'q3',
    label: 'Как часто покупаешь воду в пластиковых бутылках?',
    options: ['Никогда', 'Реже раза в месяц', 'Еженедельно', 'Ежедневно'],
  },
  {
    id: 'q4',
    label: 'Сколько еды обычно пропадает у тебя в холодильнике?',
    options: ['Почти ничего', 'Немного', 'Заметная часть', 'Много — выбрасываю регулярно'],
  },
  {
    id: 'q5',
    label: 'Как часто обновляешь гардероб?',
    options: ['Раз в полгода и реже', 'Раз в сезон', 'Раз в месяц', 'Несколько раз в месяц'],
  },
  {
    id: 'q6',
    label: 'Покупаешь ли готовую еду в пластиковой упаковке?',
    options: ['Почти никогда', 'Иногда', 'Часто', 'Каждый день'],
  },
  {
    id: 'q7',
    label: 'Заказываешь ли доставку еды?',
    options: ['Никогда', 'Раз в месяц', 'Раз в неделю', 'Несколько раз в неделю'],
  },
];

export type AuditAnswer = { question: string; value: string };

// Illustrative scenario coefficients, not measured emission factors or prices.
// Units are items/week except food (kg/week) and clothing (items/week).
const scenarios = [
  { name: 'Одноразовые стаканчики', units: [0, 2, 5.5, 7], co2: .03, money: 0, unit: 'шт.', steps: ['Возьмите термокружку в кафе.', 'Уточните, принимают ли свою кружку.', 'Когда удобно, пейте кофе из обычной чашки.'] },
  { name: 'Пластиковые пакеты', units: [0, 3, 10.5, 20], co2: .02, money: 7, unit: 'шт.', steps: ['Держите шоппер рядом с ключами.', 'Используйте имеющиеся пакеты повторно.', 'Отказывайтесь от пакета для небольших покупок.'] },
  { name: 'Пластиковые бутылки', units: [0, .1, 1, 7], co2: .08, money: 40, unit: 'шт.', steps: ['Возьмите имеющуюся многоразовую бутылку.', 'Наполняйте её безопасной питьевой водой.', 'Планируйте запас воды на прогулку.'] },
  { name: 'Пищевые отходы', units: [0, .25, .75, 1.5], co2: 2, money: 200, unit: 'кг', steps: ['Проверяйте холодильник перед покупками.', 'Планируйте порции и замораживайте пригодные остатки.', 'Сначала используйте продукты с ближайшим сроком годности.'] },
  { name: 'Частое обновление одежды', units: [0, 4/52, 12/52, 30/52], co2: 5, money: 1000, unit: 'шт.', steps: ['Составьте список действительно нужной одежды.', 'Попробуйте ремонт или обмен вместо новой покупки.', 'Отложите необязательную покупку на неделю.'] },
  { name: 'Упаковка готовой еды', units: [0, 1, 3, 7], co2: .06, money: 0, unit: 'шт.', steps: ['Берите готовую еду в свою тару, если разрешено.', 'Выбирайте варианты с меньшим количеством упаковки.', 'Готовьте удобные порции заранее, когда это возможно.'] },
  { name: 'Упаковка доставки', units: [0, 12/52, 1, 3], co2: .1, money: 0, unit: 'заказов', steps: ['Откажитесь от ненужных приборов в заказе.', 'Объединяйте заказы, если это удобно.', 'Уточняйте возможность возвратной упаковки.'] },
];

export function validateAuditAnswers(input: unknown): AuditAnswer[] | null {
  if (!Array.isArray(input) || input.length !== AUDIT_QUESTIONS.length) return null;
  const answers: AuditAnswer[] = [];
  for (const q of AUDIT_QUESTIONS) {
    const matches = input.filter(a => a && a.question === q.id);
    if (matches.length !== 1 || !q.options.includes(matches[0].value)) return null;
    answers.push({ question: q.id, value: matches[0].value });
  }
  return answers;
}

export function offlineAudit(answers: AuditAnswer[]): EcoAuditResult {
  const ordered = validateAuditAnswers(answers);
  if (!ordered) throw new Error('Ответьте на все семь вопросов');
  const rows = AUDIT_QUESTIONS.map((q, i) => {
    const level = q.options.indexOf(ordered[i].value);
    const scenario = scenarios[i];
    return { ...scenario, level, answer: ordered[i].value, count: scenario.units[level] };
  });
  const ranked = [...rows].sort((a,b) => b.level - a.level || b.count*b.co2 - a.count*a.co2);
  const main = ranked[0];
  const active = rows.filter(r => r.level > 0);
  const secondary = ranked.filter(r => r !== main && r.level > 0);
  // Assume a 25% reduction of the selected habit for a year.
  const annual = main.count * 52 * .25;
  const round = (n: number) => Math.round(n * 10) / 10;
  return {
    mainSource: active.length ? main.name : 'Явный приоритет не выявлен',
    reason: active.length ? `Ответ «${main.answer}» — один из наиболее частых/выраженных по шкале анкеты. Это приоритет привычки, не измеренная масса отходов.` : 'Все семь ответов относятся к минимальным категориям анкеты.',
    co2: active.length ? round(annual * main.co2) : 0,
    money: active.length ? Math.round(annual * main.money) : 0,
    steps: active.length ? main.steps : ['Сохраните текущие привычки.', 'В течение недели измерьте реальные отходы.', 'Выберите один следующий шаг по результатам наблюдения.'],
    assumptions: active.length ? `Условный сценарий: ${round(main.count)} ${main.unit}/нед., сокращение на 25%, 52 недели; условные коэффициенты ${main.co2} кг CO₂-экв. и ${main.money} ₽ на единицу. Это учебные допущения, не проверенные коэффициенты жизненного цикла или реальные цены; расходы на замену не учтены. 0 ₽ означает отсутствие заложенной денежной экономии.` : 'Для минимальных категорий дополнительная экономия не оценивалась; ноль не означает отсутствие отходов.',
    personalNote: secondary.length ? `Другие направления для внимания: ${secondary.map(r => `${r.name} (${r.answer})`).join('; ')}. Остальные ответы относятся к минимальным категориям.` : 'Другие ответы не выявили дополнительных приоритетов по шкале анкеты.',
    source: 'offline',
  };
}
