import type { Mode, Result } from './types';
// A conservative second layer for common dangerous household waste. This is
// not a comprehensive chemical or medical safety classifier.
const hazardous=/батарейк|аккумулятор|ртут|люминесцент|лекарств|медицинск[а-яё]* отход|химикат|пестицид|газов[а-яё]* баллон|аэрозол[а-яё]* баллон/i;
export function guardHazard(mode:Mode,result:Result,description:string):Result{
  if(!result.recognized)return result;
  const danger=hazardous.test(`${result.object} ${description}`)||('material'in result&&result.material==='опасные отходы');
  if(!danger)return result;
  const warning='Возможно, это опасный отход. Не вскрывай, не сжигай и не используй для поделок. Уточни безопасный способ передачи специализированному оператору; повреждённые или протекающие предметы требуют отдельной консультации.';
  if(mode==='sort'&&'material'in result)return {...result,material:'опасные отходы',bin:'Специализированный пункт; не обычный бак',preparation:'Не вскрывать и не разбирать. Уточнить требования оператора к конкретному типу и состоянию предмета.',secondLife:'Специализированная обработка или извлечение пригодных материалов, если это возможно.',ecoFact:'Отдельный сбор снижает риск попадания опасных веществ в обычные отходы.',warning};
  if(mode==='diy'&&'ideas'in result)return {...result,ideas:[],warning};
  if(mode==='evaluate'&&'options'in result)return {...result,options:[{type:'сдать',title:'Передать специализированному оператору',description:'Найти официальные правила приёма для данного типа предмета.',where:'Местный оператор опасных отходов или специализированный пункт',condition:'Если оператор подтверждает приём данного типа и состояния предмета',price:'Уточнить у оператора',difficulty:'средне',time:'Зависит от пункта приёма',ecoEffect:'Снижает риск попадания опасных веществ в обычные отходы.'}],ecoSummary:'Безопасное обращение важнее повторного использования опасного предмета.',warning};
  return result;
}
