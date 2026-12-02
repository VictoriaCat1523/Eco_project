import TheoryBanner from '@/components/navigation/TheoryBanner';
import type { Metadata } from 'next';
import { ReduceClient } from './ReduceClient';

export const metadata: Metadata = {
  title: 'Reduce — Сокращай',
  description: 'Эко-аудит привычек и умный помощник покупок: узнай, где рождаются лишние отходы, и сократи их с экономией денег и CO₂.',
};

export default function ReducePage() {
  return <><TheoryBanner id="reduce"/><div id="tools"><ReduceClient /></div></>;
}
