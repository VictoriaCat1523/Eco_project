import { NextResponse } from 'next/server';
import { offlineReuse } from '@/lib/aiEngine';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const subject = typeof body?.subject === 'string' ? body.subject.slice(0, 200) : '';
    const condition = typeof body?.condition === 'string' ? body.condition.slice(0, 200) : '';
    if (!subject.trim() || !condition.trim()) {
      return NextResponse.json({ error: 'Опишите вещь и её состояние' }, { status: 400 });
    }
    const result = offlineReuse(subject, condition);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: 'Не удалось оценить вещь. Попробуйте ещё раз.' }, { status: 500 });
  }
}
