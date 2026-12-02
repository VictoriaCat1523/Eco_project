import { NextResponse } from 'next/server';
import { offlineChat } from '@/lib/aiEngine';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const question = typeof body?.question === 'string' ? body.question.slice(0, 500) : '';
    if (!question.trim()) {
      return NextResponse.json({ error: 'Задайте вопрос' }, { status: 400 });
    }
    const answer = offlineChat(question);
    return NextResponse.json({ answer });
  } catch {
    return NextResponse.json({ error: 'Не удалось получить ответ. Попробуйте ещё раз.' }, { status: 500 });
  }
}
