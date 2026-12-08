export interface QuizReportQuestionDto {
  id: string;
  question_id: string;
  question_order: number;
  stage: string;
  topic: string;
  question_text: string;
  selected_option_id: string;
  selected_option_text: string;
  correct_option_id: string;
  correct_option_text: string;
  is_correct: boolean;
  explanation?: string;
}

export interface QuizReportSummaryDto {
  id: string;
  user_id: string;
  drug_id: string;
  drug_name: string;
  quiz_id: string;
  set_number: number;
  set_label: string;
  score: number;
  correct_answers: number;
  total_questions: number;
  pass_percentage: number;
  passed: boolean;
  status_label: 'Passed' | 'Review Recommended';
  completed_at: string;
}

export interface QuizReportDto extends QuizReportSummaryDto {
  questions: QuizReportQuestionDto[];
}

export interface CreateQuizReportAnswerDto {
  question_id: string;
  selected_option_id: string;
}

export interface CreateQuizReportDto {
  drug_id: string;
  set_number: number;
  answers: CreateQuizReportAnswerDto[];
}

