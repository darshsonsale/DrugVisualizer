-- Up

-- 1. QUIZ_REPORTS TABLE (Persisted per-user quiz report summaries)
CREATE TABLE IF NOT EXISTS quiz_reports (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    drug_id VARCHAR(64) NOT NULL REFERENCES drugs(id) ON DELETE CASCADE,
    drug_name VARCHAR(255) NOT NULL,
    quiz_id VARCHAR(64) NOT NULL,
    set_number INTEGER NOT NULL CHECK (set_number >= 1),
    set_label VARCHAR(64) NOT NULL,
    score NUMERIC(5, 2) NOT NULL CHECK (score >= 0 AND score <= 100),
    correct_answers INTEGER NOT NULL CHECK (correct_answers >= 0),
    total_questions INTEGER NOT NULL CHECK (total_questions > 0),
    pass_percentage NUMERIC(5, 2) NOT NULL DEFAULT 70.00 CHECK (pass_percentage >= 0 AND pass_percentage <= 100),
    passed BOOLEAN NOT NULL,
    completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_quiz_reports_user_completed ON quiz_reports(user_id, completed_at DESC);
CREATE INDEX IF NOT EXISTS idx_quiz_reports_user_drug ON quiz_reports(user_id, drug_id);

-- 2. QUIZ_REPORT_ANSWERS TABLE (Question-by-question breakdown for completed reports)
CREATE TABLE IF NOT EXISTS quiz_report_answers (
    id VARCHAR(64) PRIMARY KEY,
    report_id VARCHAR(64) NOT NULL REFERENCES quiz_reports(id) ON DELETE CASCADE,
    question_id VARCHAR(64) NOT NULL,
    question_order INTEGER NOT NULL CHECK (question_order > 0),
    stage VARCHAR(128) NOT NULL DEFAULT 'General',
    topic VARCHAR(255) NOT NULL DEFAULT 'Clinical Pharmacokinetics',
    question_text TEXT NOT NULL,
    selected_option_id VARCHAR(64) NOT NULL,
    selected_option_text TEXT NOT NULL,
    correct_option_id VARCHAR(64) NOT NULL,
    correct_option_text TEXT NOT NULL,
    is_correct BOOLEAN NOT NULL,
    explanation TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_quiz_report_answers_report_order ON quiz_report_answers(report_id, question_order ASC);

-- Down

DROP TABLE IF EXISTS quiz_report_answers;
DROP TABLE IF EXISTS quiz_reports;

