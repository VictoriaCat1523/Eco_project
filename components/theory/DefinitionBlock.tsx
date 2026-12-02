import type { Definition } from '@/lib/theory/types';
export default function DefinitionBlock({data}:{data:Definition}){return <div className="space-y-4"><p className="text-2xl font-semibold">{data.definition}</p><p className="rounded-xl bg-muted p-4">💡 {data.analogy}</p><p className="text-lg font-semibold text-primary">{data.headline}</p></div>}
