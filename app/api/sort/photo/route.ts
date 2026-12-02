import { NextResponse } from 'next/server';
import { imageMime, MAX_PHOTO_BYTES, visionPrompt, visionResult } from '@/lib/photoVision';

export const runtime = 'nodejs';
const error = (message: string, status: number) => NextResponse.json({ error: message }, { status });
export async function GET() {
  return NextResponse.json({ enabled: Boolean(process.env.VISION_API_KEY && process.env.VISION_MODEL) });
}
export async function POST(request: Request) {
  const key = process.env.VISION_API_KEY;
  const model = process.env.VISION_MODEL;
  if (!key || !model) return error('Фоторежим не настроен. Используйте описание предмета.', 503);
  if (!request.headers.get('content-type')?.startsWith('multipart/form-data')) return error('Загрузите фотографию.', 415);
  const length = Number(request.headers.get('content-length'));
  if (length > MAX_PHOTO_BYTES + 65536) return error('Фото слишком большое (максимум 4 МБ).', 413);
  try {
    // Bound the body even when Content-Length is absent.
    const reader = request.body?.getReader();
    if (!reader) return error('Пустой запрос.', 400);
    const chunks: Uint8Array[] = [];
    let total = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_PHOTO_BYTES + 65536) { await reader.cancel(); return error('Фото слишком большое.', 413); }
      chunks.push(value);
    }
    const form = await new Response(Buffer.concat(chunks), { headers: { 'content-type': request.headers.get('content-type')! } }).formData();
    const photo = form.get('photo');
    if (!photo || typeof photo === 'string' || !photo.size) return error('Выберите фотографию.', 400);
    if (photo.size > MAX_PHOTO_BYTES) return error('Максимальный размер — 4 МБ.', 413);
    const bytes = Buffer.from(await photo.arrayBuffer());
    const mime = imageMime(bytes);
    if (!mime || photo.type !== mime) return error('Поддерживаются JPEG, PNG и WebP.', 415);
    const endpoint = process.env.VISION_API_URL || 'https://api.openai.com/v1/chat/completions';
    const response = await fetch(endpoint, {
      method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, response_format: { type: 'json_object' }, messages: [
        { role: 'system', content: visionPrompt },
        { role: 'user', content: [{ type: 'text', text: 'Определи отход на фотографии.' }, { type: 'image_url', image_url: { url: `data:${mime};base64,${bytes.toString('base64')}` } }] },
      ] }), signal: AbortSignal.timeout(25000), cache: 'no-store',
    });
    if (!response.ok) return error(response.status === 429 ? 'Лимит распознавания исчерпан. Попробуйте позже.' : 'Сервис распознавания недоступен.', response.status === 429 ? 429 : 502);
    const payload = await response.json();
    const result = visionResult.safeParse(JSON.parse(payload.choices?.[0]?.message?.content ?? 'null'));
    if (!result.success) return error('Не удалось получить надёжный результат. Попробуйте другое фото.', 502);
    return NextResponse.json(result.data);
  } catch (e) {
    return error(e instanceof Error && e.name === 'TimeoutError' ? 'Распознавание заняло слишком много времени.' : 'Не удалось обработать фотографию. Попробуйте ещё раз.', 502);
  }
}
