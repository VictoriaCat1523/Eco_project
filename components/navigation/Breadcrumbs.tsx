import Link from 'next/link';
export default function Breadcrumbs({items}:{items:{label:string;href?:string}[]}) {
  return <nav aria-label="Хлебные крошки" className="text-sm text-muted-foreground"><ol className="flex flex-wrap items-center gap-2"><li><Link href="/" className="hover:underline">Главная</Link></li>{items.map((item,i)=><li key={i} className="flex items-center gap-2"><span aria-hidden="true">/</span>{item.href?<Link href={item.href} className="hover:underline">{item.label}</Link>:<span aria-current="page">{item.label}</span>}</li>)}</ol></nav>;
}
