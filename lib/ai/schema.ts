import type { Mode } from './types';
// Ollama accepts a JSON Schema in the format field. Validation is repeated
// after generation because schema conformance is not factual verification.
const text={type:'string',minLength:1,maxLength:800};
const enumeration=(values:string[])=>({type:'string',enum:values});
const array=(items:object,minItems=0,maxItems=8)=>({type:'array',items,minItems,maxItems});
const object=(properties:Record<string,object>)=>({type:'object',properties,required:Object.keys(properties),additionalProperties:false});
const base={recognized:{type:'boolean'},object:text,confidence:{type:'number',minimum:0,maximum:1},warning:{anyOf:[text,{type:'null'}]}};
const complexity=enumeration(['легко','средне','сложно']);
export const schemas:Record<Mode,object>={
  evaluate:object({...base,condition:enumeration(['новое','хорошее','требует ремонта','не подлежит восстановлению','неизвестно']),options:array(object({type:enumeration(['подарить','починить','продать','переделать','сдать']),title:text,description:text,where:text,condition:text,price:text,difficulty:complexity,time:text,ecoEffect:text}),0,5),ecoSummary:text}),
  diy:object({...base,ideas:array(object({idea:text,category:enumeration(['декор','быт','подарок','детская','одежда']),instruction:array(text,2,4),materials:array(text),difficulty:complexity,time:text,ecoEffect:text,imagePrompt:{type:'string',maxLength:800}}),0,5)}),
  sort:object({...base,material:enumeration(['пластик','стекло','бумага','картон','металл','органика','текстиль','опасные отходы','несортируемое','не определено']),bin:text,preparation:text,secondLife:text,ecoFact:text,alternatives:array(text)})
};
