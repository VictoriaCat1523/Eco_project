import type { Principle } from '../types';
export interface Definition { definition:string; analogy:string; headline:string }
export interface Fact { number:string; text:string; source:string; url:string }
export interface Step { icon:string; title:string; text:string; advice:string }
export interface Myth { myth:string; reality:string }
export interface Question { prompt:string; options:string[]; correct:number; explanation:string; drag?:boolean }
export interface Impact { label:string; unit:string; factor:number; resultUnit:string; advice:string }
export interface TheoryContent { id:Principle; title:string; definition:Definition; facts:Fact[]; steps:Step[]; myths:Myth[]; questions:Question[]; impacts:Impact[]; summary:string[] }
export interface ModuleProgress { blocks:number[]; poll:number|null; answers:Record<number,number>; mistakes:boolean; finished:boolean }
export type TheoryProgress = Partial<Record<Principle,ModuleProgress>>;
