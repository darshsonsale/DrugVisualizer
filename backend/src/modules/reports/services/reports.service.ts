import { getPool } from '../../../database/pool.js';
import { BadRequestError, ForbiddenError, NotFoundError } from '../../../common/errors/AppError.js';
import { drugsService } from '../../drugs/services/drugs.service.js';
import { progressService } from '../../progress/services/progress.service.js';
import { BACKEND_DRUG_QUIZ_SETS, getBackendQuizSet } from '../../quiz/data/quizSetBank.js';
import type {
  CreateQuizReportDto,
  QuizReportDto,
  QuizReportQuestionDto,
  QuizReportSummaryDto
} from '../dto/reports.dto.js';

interface RawReportRow {
  id: string;
  user_id: string;
  drug_id: string;
  drug_name: string;
  quiz_id: string;
  set_number: number;
  set_label: string;
  score: string | number;
  correct_answers: number;
  total_questions: number;
  pass_percentage: string | number;
  passed: boolean;
  completed_at: Date | string;
}

interface RawReportAnswerRow {
  id: string;
  report_id: string;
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
  explanation: string | null;
}

function findSet1QuestionMeta(questionId: string, questionText: string): { stage: string; topic: string } {
  for (const sets of Object.values(BACKEND_DRUG_QUIZ_SETS)) {
    for (const s of sets) {
      const byId = s.questions.find((q) => q.id === questionId);
      if (byId) return { stage: byId.stage, topic: byId.topic };
      const byText = s.questions.find(
        (q) => q.question_text.trim().toLowerCase() === questionText.trim().toLowerCase()
      );
      if (byText) return { stage: byText.stage, topic: byText.topic };
    }
  }
  return { stage: 'Pharmacokinetics', topic: 'Clinical Assessment' };
}

function mapSummaryRow(row: RawReportRow): QuizReportSummaryDto {
  const passed = Boolean(row.passed);
  return {
    id: row.id,
    user_id: row.user_id,
    drug_id: row.drug_id,
    drug_name: row.drug_name,
    quiz_id: row.quiz_id,
    set_number: Number(row.set_number),
    set_label: row.set_label || `Set ${row.set_number}`,
    score: Math.round(parseFloat(String(row.score))),
    correct_answers: Number(row.correct_answers),
    total_questions: Number(row.total_questions),
    pass_percentage: parseFloat(String(row.pass_percentage)),
    passed,
    status_label: passed ? 'Passed' : 'Review Recommended',
    completed_at: new Date(row.completed_at).toISOString()
  };
}

export class ReportsService {
  /**
   * Lists all quiz reports belonging exclusively to the authenticated user.
   */
  public async listReportsForUser(userId: string, drugId?: string): Promise<QuizReportSummaryDto[]> {
    const params: unknown[] = [userId];
    let sql = `
      SELECT id, user_id, drug_id, drug_name, quiz_id, set_number, set_label,
             score, correct_answers, total_questions, pass_percentage, passed, completed_at
      FROM quiz_reports
      WHERE user_id = $1
    `;

    if (drugId) {
      params.push(drugId);
      sql += ` AND drug_id = $2`;
    }

    sql += ` ORDER BY completed_at DESC, created_at DESC;`;

    const result = await getPool().query<RawReportRow>(sql, params);
    return result.rows.map(mapSummaryRow);
  }

  /**
   * Retrieves a single detailed quiz report, strictly enforcing user ownership.
   */
  public async getReportByIdForUser(reportId: string, userId: string): Promise<QuizReportDto> {
    const reportSql = `
      SELECT id, user_id, drug_id, drug_name, quiz_id, set_number, set_label,
             score, correct_answers, total_questions, pass_percentage, passed, completed_at
      FROM quiz_reports
      WHERE id = $1;
    `;
    const reportResult = await getPool().query<RawReportRow>(reportSql, [reportId]);
    if (reportResult.rows.length === 0) {
      throw new NotFoundError('Quiz report', reportId);
    }

    const row = reportResult.rows[0];
    if (row.user_id !== userId) {
      throw new ForbiddenError('You do not have permission to view this quiz report.');
    }

    const answersSql = `
      SELECT id, report_id, question_id, question_order, stage, topic, question_text,
             selected_option_id, selected_option_text, correct_option_id, correct_option_text,
             is_correct, explanation
      FROM quiz_report_answers
      WHERE report_id = $1
      ORDER BY question_order ASC;
    `;
    const answersResult = await getPool().query<RawReportAnswerRow>(answersSql, [reportId]);

    const questions: QuizReportQuestionDto[] = answersResult.rows.map((a) => ({
      id: a.id,
      question_id: a.question_id,
      question_order: Number(a.question_order),
      stage: a.stage,
      topic: a.topic,
      question_text: a.question_text,
      selected_option_id: a.selected_option_id,
      selected_option_text: a.selected_option_text,
      correct_option_id: a.correct_option_id,
      correct_option_text: a.correct_option_text,
      is_correct: Boolean(a.is_correct),
      explanation: a.explanation ?? undefined
    }));

    return {
      ...mapSummaryRow(row),
      questions
    };
  }

  /**
   * Grades a quiz set submission server-side, persists the report + per-question answers,
   * updates user learning progress, and returns the completed report.
   */
  public async createReportForUser(userId: string, payload: CreateQuizReportDto): Promise<QuizReportDto> {
    if (!payload || typeof payload.drug_id !== 'string' || !payload.drug_id.trim()) {
      throw new BadRequestError('drug_id is required.');
    }
    const setNumber = Number(payload.set_number);
    if (!Number.isInteger(setNumber) || setNumber < 1 || setNumber > 3) {
      throw new BadRequestError('set_number must be an integer between 1 and 3.');
    }
    if (!Array.isArray(payload.answers) || payload.answers.length === 0) {
      throw new BadRequestError('Quiz submission must contain a non-empty answers array.');
    }

    const drug = await drugsService.getDrugById(payload.drug_id.trim());
    const setLabel = `Set ${setNumber}`;

    // Validate no duplicate answers
    const answerByQuestionId = new Map<string, string>();
    for (const ans of payload.answers) {
      if (!ans.question_id || !ans.selected_option_id) {
        throw new BadRequestError('Each answer must specify question_id and selected_option_id.');
      }
      if (answerByQuestionId.has(ans.question_id)) {
        throw new BadRequestError(`Duplicate answer submitted for question '${ans.question_id}'.`);
      }
      answerByQuestionId.set(ans.question_id, ans.selected_option_id);
    }

    let quizId = '';
    let passPercentage = 70;
    const gradedQuestions: QuizReportQuestionDto[] = [];
    const attemptAnswerRecords: Array<{ question_id: string; selected_option_id: string; is_correct: boolean }> = [];

    if (setNumber === 1) {
      // Authoritative PostgreSQL quiz for Set 1
      const quizRes = await getPool().query<{ id: string; pass_percentage: string | number }>(
        `SELECT id, pass_percentage FROM quizzes WHERE drug_id = $1 LIMIT 1;`,
        [drug.id]
      );
      if (quizRes.rows.length === 0) {
        throw new NotFoundError('Quiz for drug', drug.id);
      }
      quizId = quizRes.rows[0].id;
      passPercentage = parseFloat(String(quizRes.rows[0].pass_percentage));

      const qRes = await getPool().query<{ id: string; question_order: number; question_text: string }>(
        `SELECT id, question_order, question_text FROM quiz_questions WHERE quiz_id = $1 ORDER BY question_order ASC;`,
        [quizId]
      );
      const optRes = await getPool().query<{
        id: string;
        question_id: string;
        option_text: string;
        is_correct: boolean;
        explanation: string | null;
      }>(
        `SELECT o.id, o.question_id, o.option_text, o.is_correct, o.explanation
         FROM quiz_options o
         JOIN quiz_questions q ON q.id = o.question_id
         WHERE q.quiz_id = $1;`,
        [quizId]
      );

      const questionMap = new Map(qRes.rows.map((q) => [q.id, q]));
      for (const qId of answerByQuestionId.keys()) {
        if (!questionMap.has(qId)) {
          throw new BadRequestError(`Question '${qId}' does not belong to quiz '${quizId}'.`);
        }
      }

      const optionsByQuestion = new Map<string, typeof optRes.rows>();
      for (const opt of optRes.rows) {
        const list = optionsByQuestion.get(opt.question_id) || [];
        list.push(opt);
        optionsByQuestion.set(opt.question_id, list);
      }

      if (answerByQuestionId.size !== qRes.rows.length) {
        throw new BadRequestError(`All ${qRes.rows.length} questions must be answered before submitting.`);
      }

      for (const q of qRes.rows) {
        const selectedOptionId = answerByQuestionId.get(q.id)!;
        const opts = optionsByQuestion.get(q.id) || [];
        const selectedOpt = opts.find((o) => o.id === selectedOptionId);
        if (!selectedOpt) {
          throw new BadRequestError(`Selected option '${selectedOptionId}' is not valid for question '${q.id}'.`);
        }
        const correctOpt = opts.find((o) => o.is_correct) || selectedOpt;
        const isCorrect = Boolean(selectedOpt.is_correct);
        const meta = findSet1QuestionMeta(q.id, q.question_text);

        attemptAnswerRecords.push({
          question_id: q.id,
          selected_option_id: selectedOpt.id,
          is_correct: isCorrect
        });

        gradedQuestions.push({
          id: `rans-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
          question_id: q.id,
          question_order: q.question_order,
          stage: meta.stage,
          topic: meta.topic,
          question_text: q.question_text,
          selected_option_id: selectedOpt.id,
          selected_option_text: selectedOpt.option_text,
          correct_option_id: correctOpt.id,
          correct_option_text: correctOpt.option_text,
          is_correct: isCorrect,
          explanation: correctOpt.explanation ?? selectedOpt.explanation ?? undefined
        });
      }
    } else {
      // Set 2 or Set 3 from authoritative backend quizSetBank
      const quizSet = getBackendQuizSet(drug.id, setNumber);
      if (!quizSet) {
        throw new NotFoundError(`Quiz ${setLabel} for drug`, drug.id);
      }
      quizId = quizSet.id;
      passPercentage = quizSet.pass_percentage;

      const questionMap = new Map(quizSet.questions.map((q) => [q.id, q]));
      for (const qId of answerByQuestionId.keys()) {
        if (!questionMap.has(qId)) {
          throw new BadRequestError(`Question '${qId}' does not belong to ${setLabel} for '${drug.id}'.`);
        }
      }

      if (answerByQuestionId.size !== quizSet.questions.length) {
        throw new BadRequestError(`All ${quizSet.questions.length} questions must be answered before submitting.`);
      }

      for (const q of quizSet.questions) {
        const selectedOptionId = answerByQuestionId.get(q.id)!;
        const selectedOpt = q.options.find((o) => o.id === selectedOptionId);
        if (!selectedOpt) {
          throw new BadRequestError(`Selected option '${selectedOptionId}' is not valid for question '${q.id}'.`);
        }
        const isCorrect = selectedOpt.id === q.correct_option_id;

        gradedQuestions.push({
          id: `rans-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
          question_id: q.id,
          question_order: q.question_order,
          stage: q.stage,
          topic: q.topic,
          question_text: q.question_text,
          selected_option_id: selectedOpt.id,
          selected_option_text: selectedOpt.option_text,
          correct_option_id: q.correct_option_id,
          correct_option_text: q.correct_answer_text,
          is_correct: isCorrect,
          explanation: q.explanation
        });
      }
    }

    const totalQuestions = gradedQuestions.length;
    const correctCount = gradedQuestions.filter((q) => q.is_correct).length;
    const score = Math.round((correctCount / Math.max(1, totalQuestions)) * 100);
    const passed = score >= passPercentage;
    const completedAt = new Date().toISOString();
    const reportId = `report-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;

    const client = await getPool().connect();
    try {
      await client.query('BEGIN');

      await client.query(
        `INSERT INTO quiz_reports (
          id, user_id, drug_id, drug_name, quiz_id, set_number, set_label,
          score, correct_answers, total_questions, pass_percentage, passed, completed_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13);`,
        [
          reportId,
          userId,
          drug.id,
          drug.name,
          quizId,
          setNumber,
          setLabel,
          score,
          correctCount,
          totalQuestions,
          passPercentage,
          passed,
          completedAt
        ]
      );

      for (const q of gradedQuestions) {
        await client.query(
          `INSERT INTO quiz_report_answers (
            id, report_id, question_id, question_order, stage, topic, question_text,
            selected_option_id, selected_option_text, correct_option_id, correct_option_text,
            is_correct, explanation
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13);`,
          [
            q.id,
            reportId,
            q.question_id,
            q.question_order,
            q.stage,
            q.topic,
            q.question_text,
            q.selected_option_id,
            q.selected_option_text,
            q.correct_option_id,
            q.correct_option_text,
            q.is_correct,
            q.explanation ?? null
          ]
        );
      }

      // Preserve Set 1 quiz_attempts telemetry for ProgressPage compatibility
      if (setNumber === 1 && attemptAnswerRecords.length > 0) {
        const attemptId = `attempt-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
        await client.query(
          `INSERT INTO quiz_attempts (
            id, quiz_id, user_id, score, total_questions, correct_answers, passed, completed_at
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8);`,
          [attemptId, quizId, userId, score, totalQuestions, correctCount, passed, completedAt]
        );
        for (const rec of attemptAnswerRecords) {
          const ansId = `ans-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
          await client.query(
            `INSERT INTO quiz_attempt_answers (id, attempt_id, question_id, selected_option_id, is_correct)
             VALUES ($1, $2, $3, $4, $5);`,
            [ansId, attemptId, rec.question_id, rec.selected_option_id, rec.is_correct]
          );
        }
      }

      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }

    await progressService.recordQuizScore(userId, drug.id, score, passed);

    return {
      id: reportId,
      user_id: userId,
      drug_id: drug.id,
      drug_name: drug.name,
      quiz_id: quizId,
      set_number: setNumber,
      set_label: setLabel,
      score,
      correct_answers: correctCount,
      total_questions: totalQuestions,
      pass_percentage: passPercentage,
      passed,
      status_label: passed ? 'Passed' : 'Review Recommended',
      completed_at: completedAt,
      questions: gradedQuestions
    };
  }
}

export const reportsService = new ReportsService();

