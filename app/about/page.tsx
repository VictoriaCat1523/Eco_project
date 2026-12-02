import type { Metadata } from 'next';
import { AboutClient } from './AboutClient';

export const metadata: Metadata = {
  title: 'О проекте',
  description: 'Миссия Trio, команда, источники данных и ответы на частые вопросы: откуда берутся факты и цифры, как использовать сайт в школе.',
};

export default function AboutPage() {
  return <AboutClient />;
}
