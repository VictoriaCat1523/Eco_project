'use client';

import Link from 'next/link';
import { Leaf } from 'lucide-react';

export function SiteFooter() {
  return (
    <footer className="border-t border-border/40 bg-background">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-6 px-4 py-10 text-center sm:flex-row sm:justify-between sm:text-left">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Leaf className="h-4 w-4" />
          </span>
          <div>
            <p className="font-bold">Trio</p>
            <p className="text-xs text-muted-foreground">Сокращай. Используй. Перерабатывай.</p>
          </div>
        </div>
        <nav className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-muted-foreground" aria-label="Навигация в подвале">
          <Link href="/reduce" className="transition-colors hover:text-foreground">Reduce</Link>
          <Link href="/reuse" className="transition-colors hover:text-foreground">Reuse</Link>
          <Link href="/recycle" className="transition-colors hover:text-foreground">Recycle</Link>
          <Link href="/learn" className="transition-colors hover:text-foreground">Обучение</Link>
          <Link href="/learn/quiz" className="transition-colors hover:text-foreground">Тесты</Link>
          <Link href="/facts" className="transition-colors hover:text-foreground">Факты</Link>
          <Link href="/about" className="transition-colors hover:text-foreground">О проекте</Link>
        </nav>
        <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} Trio. Планета скажет спасибо.</p>
      </div>
    </footer>
  );
}
