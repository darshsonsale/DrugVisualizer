import { apiClient } from '../api/client';

export interface QuizReportQuestion {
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

export interface QuizReportSummary {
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

export interface QuizReport extends QuizReportSummary {
  questions: QuizReportQuestion[];
}

export interface CreateQuizReportPayload {
  drug_id: string;
  set_number: number;
  answers: Array<{
    question_id: string;
    selected_option_id: string;
  }>;
}

const TRANSIENT_REPORTS_KEY = 'drugtrek_transient_quiz_reports';

export class ReportsService {
  public static async listReports(drugId?: string): Promise<QuizReportSummary[]> {
    return apiClient.get<QuizReportSummary[]>('/reports', {
      params: drugId ? { drugId } : undefined,
    });
  }

  public static async getReportById(reportId: string): Promise<QuizReport> {
    return apiClient.get<QuizReport>(`/reports/${encodeURIComponent(reportId)}`);
  }

  public static async createReport(payload: CreateQuizReportPayload): Promise<QuizReport> {
    return apiClient.post<QuizReport>('/reports', payload);
  }

  public static saveTransientReport(report: QuizReport): void {
    try {
      const existing = this.getTransientReports();
      const updated = [report, ...existing.filter((r) => r.id !== report.id)].slice(0, 20);
      sessionStorage.setItem(TRANSIENT_REPORTS_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage failures
    }
  }

  public static getTransientReports(): QuizReport[] {
    try {
      const raw = sessionStorage.getItem(TRANSIENT_REPORTS_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as QuizReport[]) : [];
    } catch {
      return [];
    }
  }

  public static getTransientReportById(reportId: string): QuizReport | null {
    return this.getTransientReports().find((r) => r.id === reportId) || null;
  }
}

