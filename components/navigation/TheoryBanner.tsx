import Link from 'next/link';
import { BookOpen, ArrowRight } from 'lucide-react';
import type { Principle } from '@/lib/types';
import Breadcrumbs from './Breadcrumbs';
export default function TheoryBanner({id}:{id:Principle}) {
  const label=id[0].toUpperCase()+id.slice(1);
  return <div className="mx-auto max-w-5xl space-y-3 px-4 pt-6"><Breadcrumbs items={[{label:'Инструменты',href:'/#tools'},{label}]}/><Link href={`/learn/${id}`} className="flex items-center gap-3 rounded-xl border border-primary/30 bg-primary/5 p-4 hover:bg-primary/10"><BookOpen className="h-5 w-5 shrink-0 text-primary"/><span className="flex-1 text-sm"><strong>Не знаешь, с чего начать?</strong> Пройди теорию {label}.</span><ArrowRight className="h-5 w-5 shrink-0 text-primary"/></Link></div>;
}
