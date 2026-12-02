const assert = require('node:assert/strict');
const path = require('node:path');
const root = path.resolve(process.argv[2]);
const { AUDIT_QUESTIONS, offlineAudit, validateAuditAnswers } = require(path.join(root,'lib/audit.js'));
const { POST } = require(path.join(root,'app/api/audit/route.js'));
const answers = (...levels) => AUDIT_QUESTIONS.map((q,i)=>({question:q.id,value:q.options[levels[i] || 0]}));
const req = a => new Request('http://localhost/api/audit',{method:'POST',body:JSON.stringify({answers:a})});
(async()=>{
 const zero=answers(); assert.equal(offlineAudit(zero).co2,0); assert.equal(offlineAudit(zero).money,0);
 assert.equal(offlineAudit(zero).mainSource,'Явный приоритет не выявлен');
 for(let i=0;i<7;i++) { const lo=Array(7).fill(0), hi=Array(7).fill(0); lo[i]=1;hi[i]=3;const a=offlineAudit(answers(...lo)), b=offlineAudit(answers(...hi));assert.notEqual(a.mainSource,offlineAudit(zero).mainSource);assert.ok(b.co2>a.co2);assert.equal(b.steps.length,3);assert.equal(b.money>=a.money,true); }
 const coffee=answers(3),food=answers(0,0,0,3),bags=answers(0,3);
 assert.equal(offlineAudit(coffee).mainSource,'Одноразовые стаканчики');assert.match(offlineAudit(coffee).steps[0],/термокружку/);
 assert.equal(offlineAudit(food).mainSource,'Пищевые отходы');assert.notDeepEqual(offlineAudit(coffee).steps,offlineAudit(food).steps);
 assert.ok(offlineAudit(bags).money>0);assert.deepEqual(offlineAudit(food),offlineAudit([...food].reverse()));
 assert.equal(validateAuditAnswers(zero.slice(1)),null);assert.equal(validateAuditAnswers([...zero.slice(1),zero[1]]),null);assert.equal(validateAuditAnswers([{...zero[0],value:'bad'},...zero.slice(1)]),null);
 const old=global.fetch;try {
 global.fetch=async()=>{throw Error('offline')};const fallback=await POST(req(food));assert.equal(fallback.status,200);assert.deepEqual(await fallback.json(),offlineAudit(food));
 assert.equal((await POST(req([]))).status,400);
 global.fetch=async(url,opt)=>{const body=JSON.parse(opt.body);assert.equal(JSON.parse(body.messages[1].content).answers.length,7);assert.equal(JSON.parse(body.messages[1].content).priority,'Одноразовые стаканчики');return new Response(JSON.stringify({message:{content:JSON.stringify({steps:['Возьмите кружку','Уточните условия кафе','Пейте из чашки']})}}));};
 const ai=await (await POST(req(coffee))).json();assert.equal(ai.source,'ollama');assert.equal(ai.co2,offlineAudit(coffee).co2);
 global.fetch=async()=>new Response(JSON.stringify({message:{content:'invalid'}}));assert.equal((await (await POST(req(coffee))).json()).source,'offline');
 }finally{global.fetch=old;}console.log('Audit tests passed: all seven questions, calculations, validation, offline and mocked Ollama route');
})().catch(e=>{console.error(e);process.exit(1)});
