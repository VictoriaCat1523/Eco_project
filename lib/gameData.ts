export interface SortItem {
  id: string;
  name: string;
  emoji: string;
  bin: 'plastic' | 'glass' | 'paper' | 'organic' | 'hazard';
}

export const BINS = [
  { id: 'plastic', name: 'Пластик', color: '#FBC02D' },
  { id: 'glass', name: 'Стекло', color: '#2E7D32' },
  { id: 'paper', name: 'Бумага', color: '#1976D2' },
  { id: 'organic', name: 'Органика', color: '#795548' },
  { id: 'hazard', name: 'Опасные', color: '#E64A19' },
] as const;

export const SORT_ITEMS: SortItem[] = [
  { id: 'i1', name: 'ПЭТ-бутылка', emoji: '🧴', bin: 'plastic' },
  { id: 'i2', name: 'Стеклянная банка', emoji: '🫙', bin: 'glass' },
  { id: 'i3', name: 'Картонная коробка', emoji: '📦', bin: 'paper' },
  { id: 'i4', name: 'Огрызок яблока', emoji: '🍎', bin: 'organic' },
  { id: 'i5', name: 'Батарейка', emoji: '🔋', bin: 'hazard' },
  { id: 'i6', name: 'Алюминиевая банка', emoji: '🥫', bin: 'plastic' },
  { id: 'i7', name: 'Газета', emoji: '📰', bin: 'paper' },
  { id: 'i8', name: 'Банановая кожура', emoji: '🍌', bin: 'organic' },
  { id: 'i9', name: 'Стеклянная бутылка', emoji: '🍾', bin: 'glass' },
  { id: 'i10', name: 'Пакет из-под сока', emoji: '🧃', bin: 'paper' },
  { id: 'i11', name: 'Ртутный градусник', emoji: '🌡️', bin: 'hazard' },
  { id: 'i12', name: 'Пластиковый пакет', emoji: '🛍️', bin: 'plastic' },
  { id: 'i13', name: 'Остатки ужина', emoji: '🍲', bin: 'organic' },
  { id: 'i14', name: 'Разбитая кружка', emoji: '☕', bin: 'glass' },
  { id: 'i15', name: 'Старый телефон', emoji: '📱', bin: 'hazard' },
];

export const DAILY_TASKS = [
  { id: 'scan', text: 'Отсортируйте одну вещь через фото-сортировщик', points: 10 },
  { id: 'quiz', text: 'Пройдите эко-квиз', points: 20 },
  { id: 'audit', text: 'Сделайте эко-аудит привычек', points: 30 },
  { id: 'diy', text: 'Получите DIY-идею для ненужной вещи', points: 15 },
  { id: 'gift', text: 'Подарите или продайте ненужную вещь', points: 25 },
];
