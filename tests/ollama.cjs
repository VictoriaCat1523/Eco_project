const assert = require('node:assert/strict');
const path = require('node:path');
const dir = path.resolve(process.argv[2]);
const {cleanMessages,readOllama,systemPrompt} = require(path.join(dir,'lib/ollamaChat.js'));
const {describeProgress} = require(path.join(dir,'lib/chatProgress.js'));
const {defaultProfile} = require(path.join(dir,'lib/profileStore.js'));
const {POST} = require(path.join(dir,'app/api/chat/ollama/route.js'));
const enc = new TextEncoder();
function stream(text){const b=enc.encode(text);return new ReadableStream({start(c){for(let i=0;i<b.length;i+=3)c.enqueue(b.slice(i,i+3));c.close();}});}
async function main(){
 assert.deepEqual(cleanMessages([{role:'system',content:'bad'},{role:'user',content:' hi '}]),[{role:'user',content:'hi'}]);
 assert.equal(cleanMessages(Array(30).fill({role:'user',content:'a'})).length,20);
 assert.equal(cleanMessages([{role:'user',content:'a'.repeat(3000)}])[0].content.length,2000);
 assert.match(systemPrompt('/garden','progress'),/Экосад/);
 assert.match(systemPrompt('/unknown',null),/Не предоставлен/);
 assert.equal(JSON.parse(describeProgress(defaultProfile)).plants.length,6);
 const parts=[];for await(const t of readOllama(stream('{"message":{"content":"Привет"},"done":false}\n{"message":{"content":" мир"},"done":true}')))parts.push(t);
 assert.deepEqual(parts,['Привет',' мир']);
 await assert.rejects(async()=>{for await(const t of readOllama(stream('{"message":{"content":"x"}}\n'))){}},/Incomplete/);
 const req=(body)=>new Request('http://localhost/api/chat/ollama',{method:'POST',body:JSON.stringify(body)});
 assert.equal((await POST(req({messages:[]}))).status,400);
 const original=global.fetch;let sent;
 try {
 global.fetch=async(url,opts)=>{sent=JSON.parse(opts.body);assert.match(url,/\/api\/chat$/);return new Response(stream('{"message":{"content":"Да"},"done":false}\n{"done":true}\n'));};
 const r=await POST(req({section:'/learn',messages:[{role:'user',content:'Вопрос'}]}));
 assert.equal(r.status,200);assert.equal(sent.stream,true);assert.equal(sent.messages[0].role,'system');assert.match(sent.messages[0].content,/Эко-академия/);assert.equal(await r.text(),'{"text":"Да"}\n{"done":true}\n');
 global.fetch=async()=>new Response('',{status:404});assert.equal((await POST(req({messages:[{role:'user',content:'x'}]}))).status,502);
 global.fetch=async()=>{throw Error('network');};assert.equal((await POST(req({messages:[{role:'user',content:'x'}]}))).status,503);
 } finally {global.fetch=original;}
 console.log('Ollama: 16 assertions passed (mock HTTP, no live model)');
}
main().catch(e=>{console.error(e);process.exitCode=1;});
