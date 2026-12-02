import TheoryBanner from '@/components/navigation/TheoryBanner';
import type { Metadata } from 'next';
import { RecycleClient } from './RecycleClient';

export const metadata: Metadata = {
  title: 'Recycle — Перерабатывай',
  description: 'Сортировщик по описанию подскажет, в какой бак выбросить вещь, Эко-справочник ответит на вопросы, а карта поможет найти ближайший пункт приёма.',
};

export default function RecyclePage() {
  return <><TheoryBanner id="recycle"/><div id="tools"><RecycleClient /></div></>;
}
