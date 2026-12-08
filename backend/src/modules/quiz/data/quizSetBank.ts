import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export interface BackendQuizSetOption {
  id: string;
  question_id: string;
  option_text: string;
}

export interface BackendQuizSetQuestion {
  id: string;
  quiz_id: string;
  question_order: number;
  stage: string;
  topic: string;
  question_text: string;
  options: BackendQuizSetOption[];
  correct_option_id: string;
  correct_answer_text: string;
  explanation: string;
}

export interface BackendDrugQuizSet {
  id: string;
  setNumber: number;
  drugId: string;
  drugKey: string;
  drugName: string;
  title: string;
  subtitle: string;
  description: string;
  pass_percentage: number;
  questions: BackendQuizSetQuestion[];
}

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const jsonPath = path.join(currentDir, 'quizSetBank.json');
// Also check src path when running from dist/
const fallbackSrcPath = path.resolve(currentDir, '../../../../src/modules/quiz/data/quizSetBank.json');
const resolvedPath = fs.existsSync(jsonPath) ? jsonPath : fallbackSrcPath;

export const BACKEND_DRUG_QUIZ_SETS: Record<string, BackendDrugQuizSet[]> = JSON.parse(
  fs.readFileSync(resolvedPath, 'utf8')
) as Record<string, BackendDrugQuizSet[]>;

export function getBackendQuizSet(drugId: string, setNumber: number): BackendDrugQuizSet | null {
  for (const sets of Object.values(BACKEND_DRUG_QUIZ_SETS)) {
    const match = sets.find((s) => s.drugId === drugId && s.setNumber === setNumber);
    if (match) return match;
  }
  return null;
}

