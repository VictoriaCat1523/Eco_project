import { AUDIT_QUESTIONS, offlineAudit, validateAuditAnswers } from '../../../lib/audit';
import { safeParseJSON } from '../../../lib/ai/parser';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  let body;
  try { body = await request.json(); }
  catch { return Response.json({ error: 'Некорректный запрос' }, { status: 400 }); }
  const answers = validateAuditAnswers(body?.answers);
  if (!answers) return Response.json({ error: 'Ответьте на все семь вопросов аудита' }, { status: 400 });
  const result = offlineAudit(answers);
  const controller = new AbortController();
  const cancel = () => controller.abort();
  request.signal.addEventListener('abort', cancel, { once: true });
  if (request.signal.aborted) cancel();
  const timer = setTimeout(cancel, 30000);
  try {
    const url = (process.env.OLLAMA_URL || 'http://127.0.0.1:11434').replace(/\/+$/, '');
    const response = await fetch(`${url}/api/chat`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: controller.signal,
      body: JSON.stringify({
        model: process.env.OLLAMA_MODEL || 'qwen2.5:3b', stream: false,
        format: { type: 'object', properties: { steps: { type: 'array', minItems: 3, maxItems: 3, items: { type: 'string' } } }, required: ['steps'], additionalProperties: false },
        messages: [
          { role: 'system', content: 'Ты эко-аналитик. Учти все семь ответов, предложи ровно три конкретных безопасных шага для указанного приоритета. Если приоритет не выявлен, предложи углубление привычек. Не выдумывай цифры, цены или гарантии. Верни JSON {"steps":["...","...","..."]}. Русский язык.' },
          { role: 'user', content: JSON.stringify({ answers: answers.map((a,i) => ({ question: AUDIT_QUESTIONS[i].label, value: a.value })), priority: result.mainSource }) },
        ], options: { temperature: 0.3, num_predict: 512 },
      }),
    });
    if (!response.ok) return Response.json(result);
    const data = await response.json();
    const parsed = safeParseJSON(data?.message?.content) as { steps?: unknown } | null;
    const steps = parsed?.steps;
    if (Array.isArray(steps) && steps.length === 3 && steps.every(s => typeof s === 'string' && s.trim() && s.length <= 600) && new Set(steps).size === 3) {
      return Response.json({ ...result, steps, source: 'ollama' });
    }
  } catch { /* The personalized offline report remains available. */ }
  finally { clearTimeout(timer); request.signal.removeEventListener('abort', cancel); }
  return Response.json(result);
}
