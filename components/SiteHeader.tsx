'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { useTheme } from 'next-themes';
import { Leaf, Moon, Sun, Menu, X, Home, User, Sparkles, BookOpen, Info, Recycle, Sprout } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useProfile } from './TrioProfileProvider';

const NAV = [
  { href: '/', label: 'Главная', icon: Home },
  { href: '/garden', label: 'Экосад', icon: Sprout },
  { href: '/profile', label: 'Эко-профиль', icon: User },
  { href: '/learn', label: 'Обучение', icon: BookOpen },
  { href: '/learn/quiz', label: 'Тесты', icon: Sparkles },
  { href: '/#tools', label: 'Инструменты', icon: Leaf },
  { href: '/reduce', label: 'Reduce', icon: Leaf },
  { href: '/reuse', label: 'Reuse', icon: Recycle },
  { href: '/recycle', label: 'Recycle', icon: Sparkles },
  { href: '/facts', label: 'Факты', icon: BookOpen },
  { href: '/about', label: 'О проекте', icon: Info },
];

export function SiteHeader() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { profile } = useProfile();

  useEffect(() => setMounted(true), []);
  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className="sticky top-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-lg">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4">
        <Link href="/" className="flex items-center gap-2 transition-transform active:scale-95" aria-label="Trio — на главную">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <Leaf className="h-5 w-5" />
          </span>
          <span className="text-xl font-extrabold tracking-tight">Trio</span>
        </Link>

        <nav className="hidden items-center gap-1 2xl:flex" aria-label="Основная навигация">
          {NAV.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors hover:bg-accent ${
                pathname === href ? 'bg-accent text-accent-foreground' : 'text-muted-foreground'
              }`}
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {mounted && (
            <span className="hidden rounded-full bg-primary/10 px-3 py-1 text-sm font-semibold text-primary sm:block">
              {profile.points} 🌱
            </span>
          )}
          <Button
            variant="ghost"
            size="icon"
            disabled={!mounted}
            onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
            aria-label={mounted && resolvedTheme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'}
          >
            {mounted && resolvedTheme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="2xl:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-label="Меню"
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-border/40 bg-background px-4 py-3 2xl:hidden" aria-label="Мобильная навигация">
          <ul className="space-y-1">
            {NAV.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-accent ${
                    pathname === href ? 'bg-accent text-accent-foreground' : 'text-foreground'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
