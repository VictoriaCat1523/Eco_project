'use client';
import { GamesClient } from '@/app/games/GamesClient';
import type { Principle } from '@/lib/types';
export default function QuizClient({initialPrinciple}:{initialPrinciple?:Principle}){return <GamesClient initialPrinciple={initialPrinciple}/>;}
