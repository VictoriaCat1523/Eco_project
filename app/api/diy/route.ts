import { NextResponse } from 'next/server';
import { offlineDiy } from '@/lib/aiEngine';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const subject = typeof body?.subject === 'string' ? body.subject.slice(0, 200) : '';
    if (!subject.trim()) {
      return NextResponse.json({ error: 'Опишите вещь' }, { status: 400 });
    }
    const ideas = offlineDiy(subject);
    return NextResponse.json({ ideas, subject });
  } catch {
    return NextResponse.json({ error: 'Не удалось придумать идеи. Попробуйте ещё раз.' }, { status: 500 });
  }
}
