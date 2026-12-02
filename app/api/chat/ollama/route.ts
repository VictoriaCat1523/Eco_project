import { cleanMessages, readOllama, systemPrompt } from '../../../../lib/ollamaChat';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const error = (message: string, status: number) => new Response(JSON.stringify({error: message}), {status, headers:{'Content-Type':'application/json; charset=utf-8'}});
let active = 0;
export async function POST(request: Request) {
  let body;
  try { const raw = await request.text(); if (raw.length > 200000) return error('Слишком большой запрос', 413); body = JSON.parse(raw); } catch { return error('Некорректный запрос', 400); }
  const messages = cleanMessages(body?.messages);
  if (!messages.length || messages[messages.length-1].role !== 'user') return error('Задайте вопрос', 400);
  if (active >= 2) return error('ИИ занят. Попробуйте немного позже.', 429);
  active++;
  const abort = new AbortController();
  const cancel = () => abort.abort();
  request.signal.addEventListener('abort', cancel, {once:true});
  if (request.signal.aborted) cancel();
  const timeout = setTimeout(cancel, 180000);
  let released = false;
  const release = () => { if (released) return; released = true; active--; clearTimeout(timeout); request.signal.removeEventListener('abort',cancel); };
  try {
    const url = (process.env.OLLAMA_URL || 'http://127.0.0.1:11434').replace(/\/+$/, '');
    const response = await fetch(`${url}/api/chat`, {method:'POST', headers:{'Content-Type':'application/json'}, signal:abort.signal, cache:'no-store', body:JSON.stringify({model:process.env.OLLAMA_MODEL || 'qwen2.5:3b',stream:true,messages:[{role:'system',content:systemPrompt(body.section,body.progress)},...messages],options:{temperature:0.4,num_predict:768,num_ctx:8192}})});
    if (!response.ok || !response.body) { await response.body?.cancel(); release(); return error(response.status===404?'Модель не найдена. Выполните ollama pull для модели из настроек.':'Ollama не смогла обработать запрос.',502); }
    const iterator = readOllama(response.body); const encoder = new TextEncoder();
    const packet = (value: object) => encoder.encode(JSON.stringify(value)+'\n');
    return new Response(new ReadableStream<Uint8Array>({
      async pull(controller) {
        try { const next = await iterator.next(); if (next.done) {controller.enqueue(packet({done:true})); controller.close(); release();} else controller.enqueue(packet({text:next.value})); }
        catch { controller.enqueue(packet({error:'Ответ прерван. Проверьте Ollama и попробуйте снова.'})); controller.close(); release(); }
      },
      async cancel() { abort.abort(); try { await iterator.return(undefined); } finally { release(); } },
    }), {headers:{'Content-Type':'application/x-ndjson; charset=utf-8','Cache-Control':'no-store, no-transform','X-Accel-Buffering':'no'}});
  } catch { release(); return error('Нет связи с Ollama. Запустите Ollama и проверьте установленную модель.',503); }
}
