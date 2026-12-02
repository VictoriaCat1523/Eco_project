import { NextResponse } from 'next/server';
import { ALL_FACTS, factCategories, factPoolSize } from '@/lib/factPool';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category') || undefined;
    const excluded: unknown = JSON.parse(searchParams.get('exclude') || '[]');
    const seen = Array.isArray(excluded) ? excluded : [];
    const pool = ALL_FACTS.filter((f) => (!category || category === 'all' || f.category === category) && !seen.includes(f.text));
    if (!pool.length) return NextResponse.json({ error: 'Нет новых фактов' }, { status: 404 });
    const fact = searchParams.get('daily') === '1' ? pool[Math.floor(Date.now() / 86400000) % pool.length] : pool[Math.floor(Math.random() * pool.length)];
    return NextResponse.json({
      ...fact,
      categories: factCategories(),
      poolSize: factPoolSize(category),
    });
  } catch {
    return NextResponse.json(
      { text: 'Переработка одной алюминиевой банки экономит энергию, которой хватит, чтобы телевизор работал 3 часа.', source: 'EPA', category: 'Металл', categories: [], poolSize: 1 },
      { status: 200 },
    );
  }
}
