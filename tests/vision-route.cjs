const assert=require('node:assert/strict');
const path=require('node:path');
const dir=path.resolve(process.argv[2]);
const {POST}=require(path.join(dir,'app/api/ai/analyze-photo/route.js'));
const {demoResult}=require(path.join(dir,'lib/ai/demo.js'));
const {guardHazard}=require(path.join(dir,'lib/ai/safety.js'));
const request=body=>new Request('http://localhost/api/ai/analyze-photo',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
const jpeg='/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAAIAAgDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD3+iiigD//2Q==';
let checks=0;function eq(a,b){assert.deepEqual(a,b);checks++;}function ok(v){assert.ok(v);checks++;}
(async()=>{
 const originalFetch=global.fetch,originalNow=Date.now,originalEnv=process.env.OLLAMA_VISION_ENABLED;
 let now=100000,calls=0,sent;Date.now=()=>now;
 try{
   process.env.OLLAMA_VISION_ENABLED='true';
   const expected=demoResult('sort','бутылка');
   global.fetch=async(url,options)=>{calls++;sent=JSON.parse(options.body);return new Response(JSON.stringify({message:{content:JSON.stringify(expected)}}));};
   eq((await POST(request({mode:'unknown',description:'x'}))).status,400);
   eq((await POST(request({mode:'sort'}))).status,400);
   eq((await POST(request({mode:'sort',description:'x'.repeat(2001)}))).status,400);
   eq((await POST(request({mode:'sort',image:'data:image/jpeg;base64,YWJj'}))).status,400);
   eq((await POST(request({mode:'sort',image:'data:image/png;base64,YWJj'}))).status,400);
   eq((await POST(request({mode:'sort',image:'data:image/jpeg;base64,'+'A'.repeat(4*1024*1024)}))).status,400);
   const bad=Buffer.from(jpeg,'base64');const marker=bad.indexOf(Buffer.from([255,192]));bad.writeUInt16BE(2000,marker+7);
   eq((await POST(request({mode:'sort',image:'data:image/jpeg;base64,'+bad.toString('base64')}))).status,400);
   eq(calls,0);
   const result=await POST(request({mode:'sort',image:'data:image/jpeg;base64,'+jpeg}));eq(result.status,200);eq((await result.json()).demo,false);eq(sent.messages[1].images,[jpeg]);eq(calls,1);
   eq((await POST(request({mode:'sort',description:'бутылка'}))).status,429);
   now+=2100;
   const text=await POST(request({mode:'sort',description:'бутылка'}));eq(text.status,200);eq((await text.json()).result,expected);ok(!('images'in sent.messages[1]));
   now+=2100;process.env.OLLAMA_VISION_ENABLED='false';
   const demo=await POST(request({mode:'diy',description:'банка'}));eq(demo.status,200);eq((await demo.json()).demo,true);eq(calls,2);
   now+=2100;process.env.OLLAMA_VISION_ENABLED='true';
   global.fetch=async()=>{calls++;throw new Error('offline');};
   const offline=await POST(request({mode:'evaluate',description:'футболка'}));eq(offline.status,200);eq((await offline.json()).demo,true);eq(calls,4);
   now+=2100;let release;global.fetch=async()=>new Promise(resolve=>{release=()=>resolve(new Response(JSON.stringify({message:{content:JSON.stringify(expected)}})));});
   const pending=POST(request({mode:'sort',description:'бутылка'}));while(!release)await new Promise(r=>setImmediate(r));now+=2100;eq((await POST(request({mode:'sort',description:'банка'}))).status,429);release();eq((await pending).status,200);
   const unsafe=guardHazard('evaluate',demoResult('evaluate','футболка'),'аккумулятор');eq(unsafe.options.length,1);eq(unsafe.options[0].type,'сдать');ok(unsafe.warning);
   const unsafeDiy=guardHazard('diy',demoResult('diy','банка'),'батарейка');eq(unsafeDiy.ideas.length,0);ok(unsafeDiy.warning);
   const unsafeSort=guardHazard('sort',expected,'ртутная лампа');eq(unsafeSort.material,'опасные отходы');ok(unsafeSort.warning);
   console.log(`Vision route: ${checks} checks passed (actual route with mocked Ollama)`);
 }finally{global.fetch=originalFetch;Date.now=originalNow;if(originalEnv===undefined)delete process.env.OLLAMA_VISION_ENABLED;else process.env.OLLAMA_VISION_ENABLED=originalEnv;}
})().catch(e=>{console.error(e);process.exit(1);});
