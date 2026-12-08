import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { DRUG_CATALOG, useSelectedDrug } from '../context/SelectedDrugContext';
import {
  ReportsService,
  QuizReport,
  QuizReportSummary,
} from '../services/reportsService';
import { buildQuizReportPdfBlob, triggerPdfDownload } from '../utils/pdfReportGenerator';
import { CircularGauge } from '../components/ui/CircularGauge';
import { Button } from '../components/ui/Button';
import '../styles/report.css';

const formatCompletedAt = (iso: string): string => {
  try {
    return new Date(iso).toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return iso;
  }
};

export const ReportPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const { setSelectedDrugId } = useSelectedDrug();

  // Only open a detailed report when explicitly requested via ?reportId=...
  const requestedReportId = searchParams.get('reportId');

  const [drugFilter, setDrugFilter] = useState<string>('all');
  const [history, setHistory] = useState<QuizReportSummary[]>([]);
  const [selectedReport, setSelectedReport] = useState<QuizReport | null>(null);
  const [loadingHistory, setLoadingHistory] = useState<boolean>(true);
  const [loadingDetail, setLoadingDetail] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [avatarFailed, setAvatarFailed] = useState<boolean>(false);

  const candidateName = (user?.name || user?.email?.split('@')[0] || 'Candidate').trim();
  const candidateEmail = (user?.email || '').trim();
  const candidateInitial = candidateName.charAt(0).toUpperCase() || 'C';
  const hasRealAvatar = Boolean(user?.avatar_url) && !user?.avatar_url?.includes('example.com') && !avatarFailed;

  // Load report history for the authenticated user (or transient session reports if signed out)
  useEffect(() => {
    if (authLoading) return;

    let cancelled = false;
    setLoadingHistory(true);
    setErrorMessage(null);

    if (!isAuthenticated || !user) {
      const transient = ReportsService.getTransientReports();
      setHistory(transient);
      setLoadingHistory(false);
      return;
    }

    ReportsService.listReports()
      .then((reports) => {
        if (cancelled) return;
        setHistory(reports);
        setLoadingHistory(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setErrorMessage(err instanceof Error ? err.message : 'Unable to load quiz reports.');
        setLoadingHistory(false);
      });

    return () => {
      cancelled = true;
    };
  }, [authLoading, isAuthenticated, user]);

  // Strictly filter report history by selected medicine tab
  const filteredHistory = useMemo(() => {
    if (drugFilter === 'all') return history;
    return history.filter((item) => item.drug_id === drugFilter);
  }, [history, drugFilter]);

  // Fetch detailed report ONLY when requestedReportId is present
  useEffect(() => {
    if (authLoading) return;

    if (!requestedReportId) {
      setSelectedReport(null);
      setLoadingDetail(false);
      return;
    }

    if (!isAuthenticated || !user) {
      const transient = ReportsService.getTransientReportById(requestedReportId);
      setSelectedReport(transient);
      setLoadingDetail(false);
      return;
    }

    let cancelled = false;
    setLoadingDetail(true);
    setErrorMessage(null);

    ReportsService.getReportById(requestedReportId)
      .then((detail) => {
        if (cancelled) return;
        setSelectedReport(detail);
        setSelectedDrugId(detail.drug_id);
        setLoadingDetail(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setSelectedReport(null);
        setErrorMessage(
          err instanceof Error
            ? err.message
            : 'Unable to load this quiz report. You can only view your own reports.'
        );
        setLoadingDetail(false);
      });

    return () => {
      cancelled = true;
    };
  }, [authLoading, requestedReportId, isAuthenticated, user, setSelectedDrugId]);

  const handleFilterChange = (nextFilter: string) => {
    setDrugFilter(nextFilter);
    // Always close any open report detail view when switching medicine tabs
    setSelectedReport(null);
    setErrorMessage(null);
    if (requestedReportId) {
      setSearchParams({});
    }
  };

  const handleOpenReport = (reportId: string) => {
    setSearchParams({ reportId });
  };

  const handleBackToHistory = () => {
    setSelectedReport(null);
    setErrorMessage(null);
    setSearchParams({});
  };

  const handleRetakeSet = (report: QuizReport) => {
    setSelectedDrugId(report.drug_id);
    navigate(`/quiz?drug=${encodeURIComponent(report.drug_id)}&set=${report.set_number}`);
  };

  const handleTryNextSet = (report: QuizReport) => {
    setSelectedDrugId(report.drug_id);
    const nextSet = report.set_number >= 3 ? 1 : report.set_number + 1;
    navigate(`/quiz?drug=${encodeURIComponent(report.drug_id)}&set=${nextSet}`);
  };

  const handleViewProgress = (report: QuizReport) => {
    setSelectedDrugId(report.drug_id);
    navigate(`/progress?drug=${encodeURIComponent(report.drug_id)}`);
  };

  const handleDownloadPdf = (report: QuizReport) => {
    const blob = buildQuizReportPdfBlob(report, {
      name: candidateName,
      email: candidateEmail,
    });
    const safeDrug = report.drug_name.replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '');
    const safeSet = report.set_label.replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '');
    triggerPdfDownload(blob, `DrugTrek_Report_${safeDrug}_${safeSet}.pdf`);
  };

  const activeFilterDrugName =
    drugFilter === 'all'
      ? 'All Medicines'
      : DRUG_CATALOG.find((d) => d.id === drugFilter)?.name || 'This Medicine';

  return (
    <div className="report-page">
      <div className="report-shell">
        {/* Header & Medicine Filter */}
        <section className="report-header-card">
          <div>
            <span className="report-eyebrow">
              <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
                assignment_turned_in
              </span>
              Personal Assessment Archive
            </span>
            <h1 className="report-title">Quiz Reports &amp; Answer Review</h1>
            <p className="report-subtitle">
              Inspect your completed quiz attempts, question-by-question answers, and scientific explanations.
            </p>
          </div>

          <div className="report-filter-bar" role="group" aria-label="Filter reports by medicine">
            <button
              type="button"
              className={`report-filter-pill ${drugFilter === 'all' ? 'report-filter-pill--active' : ''}`}
              onClick={() => handleFilterChange('all')}
            >
              All Medicines
            </button>
            {DRUG_CATALOG.map((drug) => (
              <button
                key={drug.id}
                type="button"
                className={`report-filter-pill ${drugFilter === drug.id ? 'report-filter-pill--active' : ''}`}
                onClick={() => handleFilterChange(drug.id)}
              >
                {drug.name}
              </button>
            ))}
          </div>
        </section>

        {!isAuthenticated && !authLoading && (
          <div
            style={{
              background: '#FFFBEB',
              border: '1px solid #FDE68A',
              borderRadius: '14px',
              padding: '0.95rem 1.25rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.75rem',
              color: '#92400E',
              fontSize: '0.9rem',
            }}
          >
            <span>
              <strong>Sign in to save your report history permanently.</strong> Currently showing only temporary reports from this browser session.
            </span>
            <Link
              to="/login"
              style={{
                background: '#167D78',
                color: '#ffffff',
                padding: '0.45rem 1rem',
                borderRadius: '9999px',
                fontWeight: 700,
                textDecoration: 'none',
                fontSize: '0.85rem',
              }}
            >
              Sign In
            </Link>
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            style={{
              background: '#FEF2F2',
              border: '1px solid #FECACA',
              borderRadius: '14px',
              padding: '1rem 1.25rem',
              color: '#991B1B',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1rem',
              flexWrap: 'wrap',
            }}
          >
            <span>{errorMessage}</span>
            {requestedReportId && (
              <button type="button" className="report-back-btn" onClick={handleBackToHistory}>
                <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
                  arrow_back
                </span>
                Back to Report History
              </button>
            )}
          </div>
        )}

        {/* ON-DEMAND DETAILED REPORT VIEW */}
        {requestedReportId ? (
          loadingDetail ? (
            <div className="report-empty-state">
              <span className="material-symbols-outlined" style={{ fontSize: '36px', color: '#167D78' }}>
                hourglass_top
              </span>
              <p style={{ margin: 0, fontWeight: 600 }}>Loading detailed question breakdown...</p>
            </div>
          ) : selectedReport ? (
            <main className="report-detail-panel">
              {/* Top Bar: Back button (left) + Candidate badge & Download Report (right) */}
              <div className="report-detail-topbar">
                <button type="button" className="report-back-btn" onClick={handleBackToHistory}>
                  <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                    arrow_back
                  </span>
                  <span>Back to Report History</span>
                </button>

                <div className="report-detail-topbar-right">
                  {isAuthenticated && user && (
                    <div className="report-candidate-badge" title={candidateEmail}>
                      <div className="report-candidate-avatar">
                        {hasRealAvatar && user.avatar_url ? (
                          <img
                            src={user.avatar_url}
                            alt={candidateName}
                            onError={() => setAvatarFailed(true)}
                          />
                        ) : (
                          <span>{candidateInitial}</span>
                        )}
                      </div>
                      <div className="report-candidate-meta">
                        <span className="report-candidate-name">{candidateName}</span>
                        {candidateEmail && (
                          <span className="report-candidate-email">{candidateEmail}</span>
                        )}
                      </div>
                    </div>
                  )}

                  <button
                    type="button"
                    className="report-download-btn"
                    onClick={() => handleDownloadPdf(selectedReport)}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                      download
                    </span>
                    <span>Download Report</span>
                  </button>
                </div>
              </div>

              <div className="report-summary-banner">
                <div
                  className={`report-summary-icon ${
                    selectedReport.passed ? 'report-summary-icon--passed' : 'report-summary-icon--review'
                  }`}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: '34px' }}>
                    {selectedReport.passed ? 'verified' : 'cancel'}
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  <span
                    style={{
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      letterSpacing: '0.09em',
                      textTransform: 'uppercase',
                      color: '#167D78',
                    }}
                  >
                    {selectedReport.drug_name} • {selectedReport.set_label} Assessment Completed
                  </span>
                  <h2 style={{ margin: 0, fontSize: '1.9rem', fontWeight: 800, color: '#1E293B' }}>
                    {selectedReport.passed ? 'Proficiency Verified!' : 'Review Recommended'}
                  </h2>
                  <p style={{ margin: 0, fontSize: '0.95rem', color: '#475569' }}>
                    {selectedReport.passed
                      ? `Great work! You passed ${selectedReport.drug_name} (${selectedReport.set_label}).`
                      : `Review the detailed feedback below to strengthen your grasp of ${selectedReport.drug_name} (${selectedReport.set_label}).`}
                  </p>
                </div>

                <div className="report-summary-metrics">
                  <CircularGauge
                    percentage={selectedReport.score}
                    size={112}
                    strokeWidth={7}
                    sublabel="Score"
                    color={selectedReport.passed ? '#167D78' : '#D97706'}
                  />
                  <div style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                    <div style={{ fontSize: '0.92rem', color: '#475569' }}>
                      Result Status:{' '}
                      <strong style={{ color: selectedReport.passed ? '#167D78' : '#DC2626' }}>
                        {selectedReport.passed ? 'PASSED' : 'REVIEW RECOMMENDED'}
                      </strong>
                    </div>
                    <div style={{ fontSize: '0.9rem', color: '#475569' }}>
                      Correct Answers:{' '}
                      <strong style={{ color: '#1E293B' }}>
                        {selectedReport.correct_answers} / {selectedReport.total_questions}
                      </strong>
                    </div>
                    <div style={{ fontSize: '0.85rem', color: '#64748B' }}>
                      Passing Threshold: <strong>{selectedReport.pass_percentage}%</strong>
                    </div>
                    <div style={{ fontSize: '0.82rem', color: '#64748B' }}>
                      Completed: <strong>{formatCompletedAt(selectedReport.completed_at)}</strong>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="report-actions-row">
                  <Button
                    variant="outline"
                    onClick={() => handleRetakeSet(selectedReport)}
                    icon="replay"
                  >
                    Retake Set
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => handleTryNextSet(selectedReport)}
                    icon="autorenew"
                  >
                    Try Next Set
                  </Button>
                  <Button
                    variant="primary"
                    onClick={() => handleViewProgress(selectedReport)}
                    icon="arrow_forward"
                  >
                    View Learning Progress
                  </Button>
                </div>
              </div>

              {/* Question-by-Question Review */}
              <section className="report-questions-section">
                <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700, color: '#1E293B' }}>
                  Detailed Question Review ({selectedReport.set_label})
                </h3>

                {selectedReport.questions.map((q) => (
                  <article
                    key={q.id}
                    className={`report-question-card ${
                      q.is_correct ? 'report-question-card--correct' : 'report-question-card--wrong'
                    }`}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: '0.5rem',
                      }}
                    >
                      <span
                        style={{
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          letterSpacing: '0.07em',
                          color: '#167D78',
                        }}
                      >
                        Question {q.question_order} • {q.stage}
                      </span>
                      <span
                        className={`report-status-badge ${
                          q.is_correct ? 'report-status-badge--passed' : 'report-status-badge--review'
                        }`}
                      >
                        <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>
                          {q.is_correct ? 'check_circle' : 'cancel'}
                        </span>
                        {q.is_correct ? 'Correct' : 'Incorrect'}
                      </span>
                    </div>

                    <p style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: '#1E293B', lineHeight: 1.45 }}>
                      {q.question_text}
                    </p>

                    <div
                      className={`report-answer-box ${
                        q.is_correct ? 'report-answer-box--user-correct' : 'report-answer-box--user-wrong'
                      }`}
                    >
                      <strong>Your Answer:</strong> {q.selected_option_text}
                    </div>

                    {!q.is_correct && (
                      <div className="report-answer-box report-answer-box--correct-key">
                        <strong>Correct Answer:</strong> {q.correct_option_text}
                      </div>
                    )}

                    {q.explanation && (
                      <div className="report-rationale-box">
                        <strong style={{ color: '#167D78', display: 'block', marginBottom: '0.25rem' }}>
                          Explanation:
                        </strong>
                        {q.explanation}
                      </div>
                    )}
                  </article>
                ))}
              </section>
            </main>
          ) : null
        ) : loadingHistory ? (
          <div className="report-empty-state">
            <span className="material-symbols-outlined" style={{ fontSize: '36px', color: '#167D78' }}>
              hourglass_top
            </span>
            <p style={{ margin: 0, fontWeight: 600 }}>Loading your quiz report history...</p>
          </div>
        ) : filteredHistory.length === 0 ? (
          <div className="report-empty-state">
            <span className="material-symbols-outlined" style={{ fontSize: '42px', color: '#167D78' }}>
              quiz
            </span>
            <h2 style={{ margin: 0, color: '#1E293B', fontSize: '1.35rem' }}>
              {drugFilter === 'all'
                ? 'No Quiz Reports Yet'
                : `No quiz reports yet for ${activeFilterDrugName}`}
            </h2>
            <p style={{ margin: 0, maxWidth: '480px', lineHeight: 1.55 }}>
              {drugFilter === 'all'
                ? 'Complete a 5-question quiz set in the Quiz tab to generate your first detailed assessment report.'
                : `You have not completed any quiz attempts for ${activeFilterDrugName} yet.`}
            </p>
            <Button
              variant="primary"
              onClick={() =>
                navigate(
                  drugFilter === 'all' ? '/quiz' : `/quiz?drug=${encodeURIComponent(drugFilter)}&set=1`
                )
              }
              icon="play_arrow"
            >
              Go to Quiz Tab
            </Button>
          </div>
        ) : (
          /* DEFAULT REPORT HISTORY LIST VIEW */
          <section className="report-history-panel">
            <h2 className="report-history-title">
              <span>
                Report History {drugFilter !== 'all' ? `• ${activeFilterDrugName}` : ''}
              </span>
              <span className="report-history-count">{filteredHistory.length}</span>
            </h2>

            <div className="report-history-list">
              {filteredHistory.map((item) => (
                <article key={item.id} className="report-history-card">
                  <div>
                    <div className="report-history-item__top">
                      <span className="report-history-item__name">
                        {item.drug_name} — {item.set_label}
                      </span>
                      <span className="report-history-item__score">{item.score}%</span>
                    </div>

                    <div className="report-history-item__meta" style={{ marginTop: '0.5rem' }}>
                      <span
                        className={`report-status-badge ${
                          item.passed ? 'report-status-badge--passed' : 'report-status-badge--review'
                        }`}
                      >
                        <span className="material-symbols-outlined" style={{ fontSize: '13px' }}>
                          {item.passed ? 'check_circle' : 'info'}
                        </span>
                        {item.status_label}
                      </span>
                      <span>
                        {item.correct_answers}/{item.total_questions} correct
                      </span>
                    </div>
                  </div>

                  <div className="report-history-card__footer">
                    <span style={{ fontSize: '0.8rem', color: '#64748B' }}>
                      {formatCompletedAt(item.completed_at)}
                    </span>
                    <button
                      type="button"
                      className="report-view-btn"
                      onClick={() => handleOpenReport(item.id)}
                    >
                      <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
                        visibility
                      </span>
                      <span>View Report</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default ReportPage;
