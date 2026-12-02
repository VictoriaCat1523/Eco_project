import type { Metadata } from 'next';
import { FactsClient } from './FactsClient';

export const metadata: Metadata = {
  title: 'Факты',
  description: 'Лента проверенных фактов о переработке: пластик, стекло, бумага, органика и опасные отходы. Каждый факт — с источником.',
};

export default function FactsPage() {
  return <FactsClient />;
}
