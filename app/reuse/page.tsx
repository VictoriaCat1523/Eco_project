import TheoryBanner from '@/components/navigation/TheoryBanner';
import type { Metadata } from 'next';
import { ReuseClient } from './ReuseClient';

export const metadata: Metadata = {
  title: 'Reuse — Используй повторно',
  description: 'Помощник подскажет: подарить, починить или продать вещь. Генератор DIY-идей даст вторую жизнь старым джинсам, банкам и бутылкам.',
};

export default function ReusePage() {
  return <><TheoryBanner id="reuse"/><div id="tools"><ReuseClient /></div></>;
}
