export type Mode = 'evaluate' | 'diy' | 'sort';
export type Difficulty = 'легко' | 'средне' | 'сложно';
export type OptionType = 'подарить' | 'починить' | 'продать' | 'переделать' | 'сдать';
export interface BaseResult { object: string; recognized: boolean; confidence: number; warning: string | null }
export interface EvaluateOption { type: OptionType; title: string; description: string; where: string; condition: string; price: string; difficulty: Difficulty; time: string; ecoEffect: string }
export interface EvaluateResult extends BaseResult { condition: string; options: EvaluateOption[]; ecoSummary: string }
export interface DiyIdea { idea: string; category: 'декор' | 'быт' | 'подарок' | 'детская' | 'одежда'; instruction: string[]; materials: string[]; difficulty: Difficulty; time: string; ecoEffect: string; imagePrompt: string }
export interface DiyResult extends BaseResult { ideas: DiyIdea[] }
export interface SortResult extends BaseResult { material: string; bin: string; preparation: string; secondLife: string; ecoFact: string; alternatives: string[] }
export type Result = EvaluateResult | DiyResult | SortResult;
export interface HistoryEntry { subject: string; titles: string[] }
export interface AnalysisResponse { result: Result; demo: boolean; reason?: string }
export const isMode = (v: unknown): v is Mode => v === 'evaluate' || v === 'diy' || v === 'sort';
