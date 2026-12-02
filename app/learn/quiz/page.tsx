import type { Metadata } from 'next';
import QuizClient from './QuizClient';
export const metadata:Metadata={title:'Тесты и игры',description:'Тесты 3R, эко-квиз, сортировка, задания и рейтинг.'};
export default function QuizPage({searchParams}:{searchParams:{principle?:string|string[]}}){
 const value=searchParams.principle;
 return <QuizClient key={typeof value==='string'?value:'all'} initialPrinciple={value==='reduce'||value==='reuse'||value==='recycle'?value:undefined}/>;
}
