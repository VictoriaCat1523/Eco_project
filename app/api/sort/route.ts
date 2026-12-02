import { NextResponse } from 'next/server';
import { offlineSort } from '@/lib/aiEngine';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const subject = typeof body?.subject === 'string' ? body.subject.slice(0, 300) : '';
    if (!subject.trim()) {
      return NextResponse.json({ error: 'Опишите предмет' }, { status: 400 });
    }
    const result = offlineSort(subject);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: 'Не удалось обработать запрос. Попробуйте ещё раз.' }, { status: 500 });
  }
}
