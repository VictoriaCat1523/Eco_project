import type { Metadata } from 'next';
import LearnHub from './LearnHub';
export const metadata:Metadata={title:'Обучение',description:'Теория 3R, тесты и экологические мини-игры.'};
export default function LearnPage(){return <LearnHub/>;}
