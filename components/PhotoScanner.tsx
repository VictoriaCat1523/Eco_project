'use client';
import { useEffect, useRef, useState } from 'react';
import { Camera, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LoadingState, ErrorState } from '@/components/StatusStates';
import type { PhotoResult } from '@/lib/photoVision';

export function PhotoScanner({ onRecognized }: { onRecognized: (name: string) => void }) {
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [result, setResult] = useState<PhotoResult | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const input = useRef<HTMLInputElement>(null);
  const camera = useRef<HTMLInputElement>(null);
  useEffect(() => { fetch('/api/sort/photo').then(r => r.json()).then(d => setEnabled(d.enabled === true)).catch(() => setEnabled(false)); }, []);
  useEffect(() => { if (!photo) { setPreview(''); return; } const url = URL.createObjectURL(photo); setPreview(url); return () => URL.revokeObjectURL(url); }, [photo]);
  function choose(file?: File) {
    if (!file || lock.current) return;
    setResult(null); setError(''); setPhoto(null);
    if (!['image/jpeg','image/png','image/webp'].includes(file.type) || !file.size || file.size > 4 * 1024 * 1024) { setError('Выберите JPEG, PNG или WebP размером до 4 МБ.'); return; }
    setPhoto(file);
  }
  async function analyze() {
    if (!photo || !enabled || lock.current) return;
    lock.current = true; setBusy(true); setError(''); setResult(null);
    try {
      const form = new FormData(); form.append('photo', photo);
      const response = await fetch('/api/sort/photo', { method: 'POST', body: form });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Ошибка распознавания');
      setResult(data);
      if (data.confidence === 'high') onRecognized(data.object);
    } catch (e) { setError(e instanceof Error ? e.message : 'Ошибка распознавания'); }
    finally { lock.current = false; setBusy(false); }
  }
  return <div className="space-y-4 rounded-xl border p-4">
    <p className="text-sm text-muted-foreground">Сфотографируйте один предмет при хорошем освещении. Фото отправляется внешнему сервису ИИ для анализа; не включайте в кадр лица и личные данные.</p>
    {enabled === false && <p role="status" className="rounded-lg bg-muted p-3 text-sm">Фоторежим пока не настроен. Можно воспользоваться сортировщиком по описанию.</p>}
    <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={e => { choose(e.target.files?.[0]); e.target.value = ''; }} />
    <input ref={camera} type="file" accept="image/jpeg,image/png,image/webp" capture="environment" className="hidden" onChange={e => { choose(e.target.files?.[0]); e.target.value = ''; }} />
    <div className="flex flex-wrap gap-2">
      <Button type="button" variant="outline" disabled={busy || !enabled} onClick={() => input.current?.click()} className="gap-2"><Upload className="h-4 w-4"/> Загрузить фото</Button>
      <Button type="button" variant="outline" disabled={busy || !enabled} onClick={() => camera.current?.click()} className="gap-2"><Camera className="h-4 w-4"/> Сделать снимок</Button>
    </div>
    {preview && <div className="space-y-2"><img src={preview} alt="Выбранный предмет" className="mx-auto max-h-72 max-w-full rounded-lg object-contain"/><Button variant="ghost" disabled={busy} onClick={() => { setPhoto(null); setResult(null); setError(''); }}>Удалить фото</Button></div>}
    <Button className="w-full" disabled={!enabled || !photo || busy || !!result} onClick={analyze}>Распознать предмет</Button>
    {busy && <LoadingState text="Нейросеть анализирует фотографию…"/>}
    {error && <ErrorState message={error}/>}
    {result && <div aria-live="polite" className="space-y-2 rounded-xl border p-4">
      <p className="text-xl font-bold">{result.object}</p>
      <p className="text-sm text-muted-foreground">Оценка уверенности модели: {({high:'высокая',medium:'средняя',low:'низкая'})[result.confidence]}</p>
      <p><strong>Материал:</strong> {result.material}</p><p><strong>Куда сдать:</strong> {result.bin}</p><p><strong>Подготовка:</strong> {result.prep}</p><p><strong>Переработка:</strong> {result.afterlife}</p>
      <p className="rounded-lg bg-muted p-3 text-sm">{result.note} Проверьте маркировку и местные правила приёма.</p>
    </div>}
  </div>;
}
