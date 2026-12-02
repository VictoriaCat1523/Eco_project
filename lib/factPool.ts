import type { EcoAuditResult, PurchaseAlternative, SortResult, DiyIdea, ReuseDecision, QuizQuestion } from './types';

const FACT_POOL: { text: string; source: string; category: string }[] = [
  { text: 'Пластиковая бутылка разлагается около 450 лет, но переработанная превращается в новую тару за считанные недели.', source: 'Greenpeace Russia', category: 'Пластик' },
  { text: 'Переработка одной алюминиевой банки экономит энергию, которой хватит, чтобы телевизор работал 3 часа.', source: 'EPA', category: 'Металл' },
  { text: 'Стекло можно перерабатывать бесконечно — его качество не падает.', source: 'FEVE', category: 'Стекло' },
  { text: 'Из одной тонны макулатуры спасается около 17 деревьев.', source: 'Российский экологический союз', category: 'Бумага' },
  { text: 'Банановая кожура в органике становится компостом за месяц, а на свалке выделяет метан годами.', source: 'FAO', category: 'Органика' },
  { text: 'Одна пальчиковая батарейка загрязняет почву на площади 20 кв. м.', source: 'Росприроднадзор', category: 'Опасные отходы' },
  { text: 'Крышечки от бутылок делают из другого пластика, чем сами бутылки — их сортируют отдельно.', source: 'Система «Собирка»', category: 'Пластик' },
  { text: 'Переработанный пластик требует на 88% меньше энергии, чем первичное производство.', source: 'OECD', category: 'Пластик' },
  { text: 'Чеки из кассы нельзя выбрасывать в макулатуру — там термобумага с токсинами.', source: 'Росэкология', category: 'Бумага' },
  { text: 'Пищевые отходы — крупнейший источник метана на свалках, а он в 28 раз сильнее углекислого газа.', source: 'IPCC', category: 'Органика' },
  { text: 'Ртутная лампа содержит до 30 мг ртути — сдавайте её только в специальные пункты.', source: 'Гринпис России', category: 'Опасные отходы' },
  { text: 'Многоразовая кружка окупает свой «углеродный след» уже через 20 использований.', source: 'UNEP', category: 'Пластик' },
  { text: 'Бумага выдерживает 5–7 циклов переработки, волокна укорачиваются с каждым разом.', source: 'CEPI', category: 'Бумага' },
  { text: 'Электроника содержит золото: в тонне старых телефонов его больше, чем в тонне руды.', source: 'UNEP', category: 'Металл' },
  { text: 'Стеклянная банка вернётся на полку уже через 30 дней после сдачи.', source: 'StekloSoyuz', category: 'Стекло' },
  { text: 'Окурки — самый частый мусор в мире, но их почти нигде не принимают: фильтр — это пластик.', source: 'Ocean Conservancy', category: 'Опасные отходы' },
  { text: 'Компост из 100 кг органики заменяет до 15 кг химических удобрений.', source: 'Российское движение школьников', category: 'Органика' },
  { text: 'На производство одной футболки уходит около 2700 литров воды.', source: 'WWF', category: 'Одежда' },
];

export function randomFact(category?: string): { text: string; source: string; category: string } {
  const pool = category && category !== 'all' ? FACT_POOL.filter((f) => f.category === category) : FACT_POOL;
  const list = pool.length > 0 ? pool : FACT_POOL;
  return list[Math.floor(Math.random() * list.length)];
}

export function factPoolSize(category?: string): number {
  const pool = category && category !== 'all' ? FACT_POOL.filter((f) => f.category === category) : FACT_POOL;
  return pool.length;
}

export function factCategories(): string[] {
  return Array.from(new Set(FACT_POOL.map((f) => f.category)));
}

export const ALL_FACTS = FACT_POOL;

// Re-export for API route fallback
export function FALLBACK_FACTS_FALLBACK(): { text: string; source: string } {
  const f = FACT_POOL[Math.floor(Math.random() * FACT_POOL.length)];
  return { text: f.text, source: f.source };
}

export type { EcoAuditResult, PurchaseAlternative, SortResult, DiyIdea, ReuseDecision, QuizQuestion };
