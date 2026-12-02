import { isMode, type HistoryEntry } from '../../../../lib/ai/types';
import { analyzeWithOllama } from '../../../../lib/ai/service';
import { demoResult } from '../../../../lib/ai/demo';
export const runtime='nodejs';
export const dynamic='force-dynamic';
const MAX_BODY=4*1024*1024;
let lastRequest=0, active=false;
// Canvas sends JPEG. Reject invalid markers and oversized dimensions before inference.
function isCompressedJpeg(bytes:Buffer):boolean {
  if(bytes.length<12||bytes[0]!==255||bytes[1]!==216||bytes[bytes.length-2]!==255||bytes[bytes.length-1]!==217)return false;
  let pos=2;
  while(pos+4<bytes.length){
    if(bytes[pos++]!==255)return false;
    while(bytes[pos]===255)pos++;
    const marker=bytes[pos++];
    if(marker===218||marker===217)return false;
    if(pos+2>bytes.length)return false;
    const size=bytes.readUInt16BE(pos);
    if(size<2||pos+size>bytes.length)return false;
    if([192,193,194,195,197,198,199,201,202,203,205,206,207].includes(marker)){
      if(size<8)return false;
      const height=bytes.readUInt16BE(pos+3),width=bytes.readUInt16BE(pos+5);
      return width>0&&height>0&&width<=1024&&height<=1024;
    }
    pos+=size;
  }
  return false;
}
async function readBody(request:Request):Promise<unknown>{
  if(Number(request.headers.get('content-length'))>MAX_BODY)throw new Error('size');
  const reader=request.body?.getReader();if(!reader)throw new Error('body');
  let size=0;const chunks:Uint8Array[]=[];
  try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>MAX_BODY){await reader.cancel();throw new Error('size');}chunks.push(value);}}finally{reader.releaseLock();}
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}
export async function POST(request:Request){
  let raw:unknown;try{raw=await readBody(request);}catch(e){return Response.json({error:e instanceof Error&&e.message==='size'?'Фото слишком большое':'Некорректный JSON'},{status:400});}
  if(!raw||typeof raw!=='object')return Response.json({error:'Некорректный запрос'},{status:400});
  const data=raw as Record<string,unknown>;
  if(!isMode(data.mode))return Response.json({error:'Неизвестный режим'},{status:400});
  const mode=data.mode;
  const description=typeof data.description==='string'?data.description.trim():'';
  if(description.length>2000)return Response.json({error:'Описание не более 2000 символов'},{status:400});
  let image:string|undefined;
  if(data.image!==undefined){
    if(typeof data.image!=='string'||data.image.length>MAX_BODY||!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(data.image))return Response.json({error:'Ожидается сжатое JPEG-изображение'},{status:400});
    image=data.image.split(',')[1];const bytes=Buffer.from(image,'base64');
    if(bytes.length>2.8*1024*1024||!isCompressedJpeg(bytes))return Response.json({error:'Некорректное или слишком большое фото'},{status:400});
  }
  if(!image&&!description)return Response.json({error:'Добавьте фото или описание'},{status:400});
  const history:HistoryEntry[]=Array.isArray(data.history)?data.history.slice(-3).flatMap(h=>h&&typeof h.subject==='string'&&Array.isArray(h.titles)?[{subject:h.subject.slice(0,300),titles:h.titles.filter((x:unknown)=>typeof x==='string').slice(0,5).map((x:string)=>x.slice(0,200))}]:[]):[];
  const now=Date.now();if(active||now-lastRequest<2000)return Response.json({error:'Подождите завершения предыдущего анализа и повторите запрос'},{status:429});
  lastRequest=now;active=true;
  try{
    if(process.env.OLLAMA_VISION_ENABLED==='false')return Response.json({result:demoResult(mode,description),demo:true,reason:'Анализ отключён в настройках'});
    const result=await analyzeWithOllama({mode,description,image,history},{url:process.env.OLLAMA_URL||'http://127.0.0.1:11434',model:process.env.OLLAMA_VISION_MODEL||'qwen2.5vl:3b',timeout:30000,signal:request.signal});
    return Response.json({result,demo:false});
  }catch(e){if(request.signal.aborted)return Response.json({error:'Запрос отменён'},{status:499});console.warn('Trio analysis unavailable:',e instanceof Error?e.name:'Error');return Response.json({result:demoResult(mode,description),demo:true,reason:'Ollama не ответила или вернула некорректный результат. Проверьте модель и повторите.'});}
  finally{active=false;}
}
