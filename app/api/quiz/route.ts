import { NextResponse } from 'next/server';
import { offlineQuiz } from '@/lib/aiEngine';

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const level = typeof body?.level === 'number' ? body.level : 1;
    const questions = offlineQuiz(level, 3);
    return NextResponse.json({ questions });
  } catch {
    return NextResponse.json({ error: 'Не удалось загрузить вопросы. Попробуйте ещё раз.' }, { status: 500 });
  }
}
