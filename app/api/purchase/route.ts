import { NextResponse } from 'next/server';
import { offlineAlternatives } from '@/lib/aiEngine';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const items = Array.isArray(body?.items)
      ? body.items.filter((i: unknown) => typeof i === 'string' && i.trim()).map((i: string) => i.slice(0, 100))
      : [];
    if (items.length === 0) {
      return NextResponse.json({ error: 'Добавьте хотя бы один товар' }, { status: 400 });
    }
    const result = offlineAlternatives(items.slice(0, 20));
    return NextResponse.json({ alternatives: result });
  } catch {
    return NextResponse.json({ error: 'Не удалось подобрать альтернативы. Попробуйте ещё раз.' }, { status: 500 });
  }
}
