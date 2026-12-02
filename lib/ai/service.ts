import { makePrompt } from './prompts';
import { schemas } from './schema';
import { guardHazard } from './safety';
import { repeats, safeParseJSON, validateResult } from './parser';
import type { Mode, HistoryEntry, Result } from './types';
export async function analyzeWithOllama(input:{mode:Mode; description:string; image?:string; history:HistoryEntry[]}, config:{url:string;model:string;timeout:number;signal?:AbortSignal}, fetcher:typeof fetch=fetch):Promise<Result>{
  let last:unknown;
  for(let attempt=0;attempt<2;attempt++){
    if(config.signal?.aborted)throw new Error('Request cancelled');
    const prompt=makePrompt(input.mode,!!input.image,input.description,input.history,attempt>0);
    const controller=new AbortController();const cancel=()=>controller.abort();
    config.signal?.addEventListener('abort',cancel,{once:true});
    if(config.signal?.aborted)cancel();
    const timer=setTimeout(cancel,config.timeout);
    try{
      const response=await fetcher(`${config.url.replace(/\/$/,'')}/api/chat`,{method:'POST',headers:{'Content-Type':'application/json'},signal:controller.signal,body:JSON.stringify({model:config.model,stream:false,format:schemas[input.mode],messages:[{role:'system',content:prompt.system},{role:'user',content:prompt.user,...(input.image?{images:[input.image]}:{})}],options:{temperature:input.mode==='sort'?0.3:0.85,num_predict:2500}})});
      if(!response.ok)throw new Error(`Ollama HTTP ${response.status}`);
      const data=await response.json();const result=validateResult(input.mode,safeParseJSON(data?.message?.content));
      if(!result)throw new Error('Invalid structured response');
      const guarded=guardHazard(input.mode,result,input.description);
      if(guarded===result&&result.recognized && repeats(result,input.history.flatMap(h=>h.titles)))throw new Error('Repeated ideas');
      return guarded;
    }catch(e){last=e;}finally{clearTimeout(timer);config.signal?.removeEventListener('abort',cancel);}
  }
  throw last instanceof Error?last:new Error('Ollama unavailable');
}
