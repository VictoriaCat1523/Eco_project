const assert=require('node:assert/strict');
const path=require('node:path');
const dir=path.resolve(process.argv[2]);
const {safeParseJSON,validateResult,repeats,titles}=require(path.join(dir,'ai/parser.js'));
const {demoResult}=require(path.join(dir,'ai/demo.js'));
const {analyzeWithOllama}=require(path.join(dir,'ai/service.js'));
const {loadHistory,saveHistory}=require(path.join(dir,'ai/history.js'));
const {validateImage,hashImage}=require(path.join(dir,'ai/photo.js'));
const {prompts}=require(path.join(dir,'ai/prompts.js'));
let count=0;function eq(a,b){assert.deepEqual(a,b);count++;}function ok(v){assert.ok(v);count++;}
(async()=>{
 eq(safeParseJSON('```json\n{"x":1}\n```'),{x:1});eq(safeParseJSON('Текст {"x":"{скобка}"} после'),{x:'{скобка}'});eq(safeParseJSON('no'),null);eq(safeParseJSON('{broken}'),null);
 for(const mode of ['evaluate','diy','sort'])for(const subject of ['футболка','банка','бутылка']){const result=demoResult(mode,subject);ok(validateResult(mode,result));eq(validateResult(mode,{...result,confidence:2}),null);eq(validateResult(mode,{...result,object:''}),null);}
 const evaluate=demoResult('evaluate','футболка'),diy=demoResult('diy','банка'),sort=demoResult('sort','бутылка');
 eq(validateResult('evaluate',{...evaluate,options:[evaluate.options[0],evaluate.options[0],evaluate.options[0]]}),null);
 eq(validateResult('diy',{...diy,ideas:diy.ideas.map(i=>({...i,instruction:['один']}))}),null);
 eq(validateResult('sort',{...sort,confidence:0.4,alternatives:[]}),null);
 ok(validateResult('sort',{...sort,confidence:0.4,alternatives:['стекло']}));
 ok(validateResult('evaluate',{...evaluate,recognized:false,confidence:0,options:[],warning:'Переснимите'}));
 eq(repeats(evaluate,[evaluate.options[0].title.toUpperCase()]),true);eq(repeats(evaluate,['неизвестная идея']),false);
 eq(Object.keys(prompts).length,6);
 const config={url:'http://localhost:11434',model:'qwen2.5vl:3b',timeout:50};
 let calls=0;let body;
 const mock=async(url,options)=>{calls++;body=JSON.parse(options.body);eq(url,'http://localhost:11434/api/chat');return new Response(JSON.stringify({message:{content:JSON.stringify(sort)}}));};
 eq(await analyzeWithOllama({mode:'sort',description:'бутылка',image:'YWJj',history:[]},config,mock),sort);eq(calls,1);eq(body.messages[1].images,['YWJj']);eq(body.model,'qwen2.5vl:3b');eq(body.stream,false);eq(body.format.type,'object');ok(body.format.required.includes('material'));
 calls=0;const retry=async()=>{calls++;return new Response(JSON.stringify({message:{content:calls===1?'broken':JSON.stringify(evaluate)}}));};
 eq(await analyzeWithOllama({mode:'evaluate',description:'футболка',history:[]},config,retry),evaluate);eq(calls,2);
 calls=0;await assert.rejects(analyzeWithOllama({mode:'evaluate',description:'футболка',history:[{subject:'x',titles:titles(evaluate)}]},config,async()=>{calls++;return new Response(JSON.stringify({message:{content:JSON.stringify(evaluate)}}));}),/Repeated/);count++;eq(calls,2);
 calls=0;await assert.rejects(analyzeWithOllama({mode:'sort',description:'x',history:[]},config,async()=>{calls++;return new Response('',{status:503});}),/503/);count++;eq(calls,2);
 calls=0;await assert.rejects(analyzeWithOllama({mode:'sort',description:'x',history:[]},{...config,timeout:5},async(url,{signal})=>{calls++;return new Promise((resolve,reject)=>signal.addEventListener('abort',()=>reject(new Error('timeout'))));}),/timeout/);count++;eq(calls,2);
 const map=new Map();global.localStorage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
 for(let i=0;i<4;i++)saveHistory('diy',{subject:String(i),titles:['x']});eq(loadHistory('diy').map(x=>x.subject),['1','2','3']);eq(loadHistory('sort'),[]);
 ok(validateImage({type:'image/png',size:10}));eq(validateImage({type:'text/plain',size:10}),false);eq(validateImage({type:'image/png',size:11*1024*1024}),false);eq(await hashImage('abc'),await hashImage('abc'));ok(await hashImage('abc')!==await hashImage('xyz'));
 console.log(`Vision tools: ${count} checks passed (mocked Ollama, validation, history, retries, timeout)`);
})().catch(e=>{console.error(e);process.exit(1);});
