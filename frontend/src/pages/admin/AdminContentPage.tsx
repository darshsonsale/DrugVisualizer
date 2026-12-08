import React, { useState, useEffect } from 'react';
import { AdminContentService } from '../../services/adminContentService';
import { ContentEditModal } from '../../components/admin/ContentEditModal';
import { TransitionEditModal } from '../../components/admin/TransitionEditModal';
import type {
  AdminContentSummary,
  AdminNodeContentDetail,
  AdminEdgeDetail,
  AdminQuizDetail
} from '../../api/types';
import '../../styles/admin.css';

function useAnimatedNumber(target: number, durationMs = 420): number {
  const [display, setDisplay] = useState<number>(target);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDisplay(target);
      return;
    }

    const startVal = display;
    const diff = target - startVal;
    if (diff === 0) return;

    let rafId = 0;
    const startTime = performance.now();
    const step = (now: number) => {
      const elapsed = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      setDisplay(Math.round(startVal + diff * eased));
      if (elapsed < 1) {
        rafId = requestAnimationFrame(step);
      }
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [target, durationMs]);

  return display;
}

function formatReviewBadge(status: string): { label: string; isReviewed: boolean } {
  const upper = (status || '').toUpperCase();
  if (upper === 'APPROVED' || upper === 'VERIFIED' || upper === 'REVIEWED') {
    return { label: 'Scientifically Reviewed', isReviewed: true };
  }
  return { label: 'Needs Science Review', isReviewed: false };
}

const DRUGS = [
  { id: 'drug-ibuprofen-001', name: 'Ibuprofen Tablet' },
  { id: 'drug-amoxicillin-002', name: 'Amoxicillin Capsule' },
  { id: 'drug-ambroxol-003', name: 'Ambroxol Syrup' },
  { id: 'drug-insulin-004', name: 'Regular Human Insulin' }
];

export const AdminContentPage: React.FC = () => {
  const [selectedDrug, setSelectedDrug] = useState<string>('drug-ibuprofen-001');
  const [activeTab, setActiveTab] = useState<'content' | 'transitions' | 'quiz'>('content');
  const [summary, setSummary] = useState<AdminContentSummary | null>(null);
  const [summaryLoading, setSummaryLoading] = useState<boolean>(true);
  const animatedStations = useAnimatedNumber(summary?.total_nodes ?? 0);
  const animatedTransitions = useAnimatedNumber(summary?.total_edges ?? 0);
  const animatedFlags = useAnimatedNumber(summary?.options_needing_review ?? 0);
  const [nodes, setNodes] = useState<AdminNodeContentDetail[]>([]);
  const [edges, setEdges] = useState<AdminEdgeDetail[]>([]);
  const [quiz, setQuiz] = useState<AdminQuizDetail | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [editingNode, setEditingNode] = useState<AdminNodeContentDetail | null>(null);

  // Transitions editing state
  const [editingEdge, setEditingEdge] = useState<AdminEdgeDetail | null>(null);

  // Quiz editing states
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  const [questionTextDraft, setQuestionTextDraft] = useState<string>('');
  const [questionError, setQuestionError] = useState<string | null>(null);
  const [passPercentageDraft, setPassPercentageDraft] = useState<string>('70');
  const [quizSaving, setQuizSaving] = useState<boolean>(false);
  const [quizError, setQuizError] = useState<string | null>(null);
  const [optionReviewFilter, setOptionReviewFilter] = useState<'all' | 'pending' | 'verified'>('all');
  const [expandedOptionIds, setExpandedOptionIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadSummary();
  }, []);

  useEffect(() => {
    loadDrugData(selectedDrug);
  }, [selectedDrug]);

  const showNotification = (msg: string) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(null), 4000);
  };

  const loadSummary = async () => {
    try {
      const data = await AdminContentService.getContentSummary();
      setSummary(data);
    } catch (err: any) {
      console.error('Failed to load admin summary:', err);
    } finally {
      setSummaryLoading(false);
    }
  };

  const loadDrugData = async (drugId: string) => {
    setLoading(true);
    setError(null);
    try {
      const [nodesData, edgesData, quizData] = await Promise.all([
        AdminContentService.getDrugNodesContent(drugId),
        AdminContentService.getDrugEdges(drugId),
        AdminContentService.getDrugQuiz(drugId)
      ]);
      setNodes(nodesData);
      setEdges(edgesData);
      setQuiz(quizData);
      setPassPercentageDraft(String(quizData.pass_percentage));
      setQuizError(null);
      setQuestionError(null);
      setEditingEdge(null);
    } catch (err: any) {
      setError(err.message || 'Failed to load medicine content');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveNodeContent = async (payload: {
    general_description: string;
    physiological_role: string;
    key_takeaway: string;
    micro_environment_ph?: number;
  }) => {
    if (!editingNode) return;
    const updated = await AdminContentService.updateNodeContent(editingNode.node_id, payload);
    setNodes((prev) => prev.map((n) => (n.node_id === updated.node_id ? updated : n)));
    await loadSummary();
    showNotification(`Saved updates for ${editingNode.node_name}. Live counts refreshed and review status preserved.`);
  };

  const handleSaveEdgeModal = async (
    edge: AdminEdgeDetail,
    payload: {
      transition_duration_minutes: number;
      transition_description: string;
    }
  ) => {
    const updated = await AdminContentService.updatePathwayEdge(edge.id, {
      from_node_id: edge.from_node_id,
      to_node_id: edge.to_node_id,
      transition_duration_minutes: payload.transition_duration_minutes,
      transition_description: payload.transition_description
    });
    setEdges((prev) => prev.map((e) => (e.id === edge.id ? { ...e, ...updated } : e)));
    await loadSummary();
    showNotification(`Transition timing updated (${updated.transition_duration_minutes} min).`);
  };

  const handleSaveQuizPassPercentage = async () => {
    if (!quiz) return;
    setQuizError(null);

    const trimmed = passPercentageDraft.trim();
    const parsedPct = Number(trimmed);
    if (!trimmed || !Number.isFinite(parsedPct)) {
      setQuizError('Pass threshold must be a valid number between 0 and 100.');
      return;
    }
    if (parsedPct < 0 || parsedPct > 100) {
      setQuizError('Pass threshold (%) must be strictly between 0 and 100.');
      return;
    }

    setQuizSaving(true);
    try {
      const updated = await AdminContentService.updateQuizSettings(quiz.id, {
        pass_percentage: parsedPct
      });
      setQuiz((prev) => (prev ? { ...prev, pass_percentage: updated.pass_percentage } : null));
      setPassPercentageDraft(String(updated.pass_percentage));
      showNotification(`Quiz passing threshold updated to ${updated.pass_percentage}%.`);
    } catch (err: any) {
      setQuizError(err.message || 'Error updating quiz threshold.');
    } finally {
      setQuizSaving(false);
    }
  };

  const handleSaveQuestionText = async (questionId: string) => {
    setQuestionError(null);
    const trimmedText = questionTextDraft.trim();
    if (!trimmedText) {
      setQuestionError('Question text cannot be empty.');
      return;
    }
    if (trimmedText.length < 5) {
      setQuestionError(`Question text must be at least 5 characters (currently ${trimmedText.length}).`);
      return;
    }
    if (trimmedText.length > 2000) {
      setQuestionError('Question text cannot exceed 2000 characters.');
      return;
    }

    try {
      const updated = await AdminContentService.updateQuizQuestion(questionId, trimmedText);
      setQuiz((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          questions: prev.questions.map((q) =>
            q.id === questionId ? { ...q, question_text: updated.question_text } : q
          )
        };
      });
      setEditingQuestionId(null);
      setQuestionError(null);
      showNotification('Question stem text updated successfully in database.');
    } catch (err: any) {
      setQuestionError(err.message || 'Error updating question text.');
    }
  };

  const handleToggleOptionReview = async (optionId: string, currentStatus: boolean) => {
    setQuizError(null);
    try {
      const updated = await AdminContentService.updateQuizOptionReview(optionId, {
        needs_scientific_review: !currentStatus
      });
      setQuiz((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          questions: prev.questions.map((q) => ({
            ...q,
            options: q.options.map((opt) =>
              opt.id === optionId ? { ...opt, needs_scientific_review: updated.needs_scientific_review } : opt
            )
          }))
        };
      });
      await loadSummary();
      showNotification(
        updated.needs_scientific_review
          ? 'Option marked as Needs Review.'
          : 'Option marked as Verified!'
      );
    } catch (err: any) {
      setQuizError(err.message || 'Error toggling review flag.');
    }
  };

  const toggleOptionExplanation = (optionId: string) => {
    setExpandedOptionIds((prev) => {
      const next = new Set(prev);
      if (next.has(optionId)) next.delete(optionId);
      else next.add(optionId);
      return next;
    });
  };

  return (
    <div className="admin-page-container">
      {/* Admin Header */}
      <div className="admin-header">
        <div>
          <span className="admin-badge">
            <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
              admin_panel_settings
            </span>
            Admin Portal
          </span>
          <h1 className="admin-title">Content &amp; Assessment Management</h1>
          <p className="admin-subtitle">
            Review and update medicine station explanations, body transit steps, and quiz questions in clear, student-friendly English.
          </p>
        </div>

        <div className="admin-metrics-grid" aria-live="polite">
          <div className="admin-stat-card">
            <div className="admin-stat-icon admin-stat-icon--teal">
              <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>
                location_on
              </span>
            </div>
            <div className="metric-item" style={{ alignItems: 'flex-start' }}>
              {summaryLoading ? (
                <div className="admin-stat-skeleton" />
              ) : (
                <span className="metric-val">{animatedStations}</span>
              )}
              <span className="metric-lbl">Stations</span>
            </div>
          </div>

          <div className="admin-stat-card">
            <div className="admin-stat-icon admin-stat-icon--sage">
              <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>
                timeline
              </span>
            </div>
            <div className="metric-item" style={{ alignItems: 'flex-start' }}>
              {summaryLoading ? (
                <div className="admin-stat-skeleton" />
              ) : (
                <span className="metric-val">{animatedTransitions}</span>
              )}
              <span className="metric-lbl">Transitions</span>
            </div>
          </div>

          <div className="admin-stat-card">
            <div className="admin-stat-icon admin-stat-icon--amber">
              <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>
                flag
              </span>
            </div>
            <div className="metric-item" style={{ alignItems: 'flex-start' }}>
              {summaryLoading ? (
                <div className="admin-stat-skeleton" />
              ) : (
                <span className="metric-val" style={{ color: '#D97706' }}>
                  {animatedFlags}
                </span>
              )}
              <span className="metric-lbl">Review Flags</span>
            </div>
          </div>
        </div>
      </div>

      {successMessage && (
        <div style={{
          padding: '12px 18px',
          borderRadius: '8px',
          background: 'rgba(22, 125, 120, 0.12)',
          border: '1px solid rgba(22, 125, 120, 0.3)',
          color: 'var(--color-primary, #167D78)',
          fontWeight: 600,
          fontSize: '14px',
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
            check_circle
          </span>
          <span>{successMessage}</span>
        </div>
      )}

      {/* Drug Selection Pills */}
      <div className="admin-pill-group">
        {DRUGS.map((drug) => (
          <button
            key={drug.id}
            type="button"
            className={`admin-drug-pill ${selectedDrug === drug.id ? 'active' : ''}`}
            onClick={() => setSelectedDrug(drug.id)}
          >
            {drug.name}
          </button>
        ))}
      </div>

      {/* Module Tabs */}
      <div className="admin-nav-tabs">
        <button
          type="button"
          className={`admin-tab-btn ${activeTab === 'content' ? 'active' : ''}`}
          onClick={() => setActiveTab('content')}
        >
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
            auto_stories
          </span>
          <span>Pathway Stations ({nodes.length})</span>
        </button>

        <button
          type="button"
          className={`admin-tab-btn ${activeTab === 'transitions' ? 'active' : ''}`}
          onClick={() => setActiveTab('transitions')}
        >
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
            timeline
          </span>
          <span>Pathway Transitions ({edges.length})</span>
        </button>

        <button
          type="button"
          className={`admin-tab-btn ${activeTab === 'quiz' ? 'active' : ''}`}
          onClick={() => setActiveTab('quiz')}
        >
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
            quiz
          </span>
          <span>Assessment Engine ({quiz?.questions_count || 5} Questions)</span>
        </button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px', color: 'var(--color-on-surface-variant, #475569)' }}>
          Loading administrative content...
        </div>
      ) : error ? (
        <div className="admin-error-box">{error}</div>
      ) : activeTab === 'content' ? (
        /* Stations View */
        <div key={selectedDrug} className="admin-stations-grid admin-stations-fade">
          {nodes.map((node) => {
            const reviewBadge = formatReviewBadge(node.review_status);
            return (
              <div key={node.node_id} className="admin-station-card">
                <div className="station-card-header">
                  <div>
                    <span className="station-order-badge">Station #{node.node_order}</span>
                    <h3 className="station-name">{node.node_name}</h3>
                    <span className="station-location">{node.anatomical_location} • {node.organ_system}</span>
                  </div>
                  <button
                    type="button"
                    className="admin-edit-action-btn"
                    onClick={() => setEditingNode(node)}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
                      edit
                    </span>
                    <span>Edit Content</span>
                  </button>
                </div>

                <div className="station-card-body">
                  <div className="content-preview-block">
                    <span className="block-label">Key Takeaway</span>
                    <p className="block-text">{node.key_takeaway || 'No key takeaway added yet.'}</p>
                  </div>

                  <div className="content-preview-block">
                    <span className="block-label">What Happens Here</span>
                    <p className="block-text snippet">{node.general_description}</p>
                  </div>

                  <div className="station-meta-footer">
                    <span
                      className={`review-badge ${reviewBadge.isReviewed ? '' : 'flagged'}`}
                      title={`Status: ${node.review_status}`}
                    >
                      <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>
                        {reviewBadge.isReviewed ? 'verified' : 'science'}
                      </span>
                      {reviewBadge.label}
                    </span>
                    {node.micro_environment_ph !== null && (
                      <span className="ph-pill">pH {node.micro_environment_ph}</span>
                    )}
                    <span className="updated-timestamp">
                      Updated {new Date(node.updated_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : activeTab === 'transitions' ? (
        /* Pathway Transitions / Visual Route Cards */
        <div key={selectedDrug} className="admin-transitions-list admin-stations-fade">
          <div className="admin-route-cards-list">
            {edges.map((edge, idx) => (
              <div key={edge.id} className="admin-route-card">
                <div className="admin-route-card__top">
                  <div className="admin-route-flow">
                    <span className="admin-route-step-tag">Step #{idx + 1}</span>
                    <span className="admin-route-station-badge">
                      <span className="material-symbols-outlined" style={{ fontSize: '15px', color: '#167D78' }}>
                        trip_origin
                      </span>
                      <span>{edge.from_node_name || edge.from_node_id}</span>
                    </span>

                    <div className="admin-route-connector" aria-hidden="true">
                      <span className="admin-route-line" />
                      <span className="admin-route-duration-live">
                        {edge.transition_duration_minutes !== null ? `${edge.transition_duration_minutes} min` : 'Continuous'}
                      </span>
                      <span className="admin-route-line" />
                      <span className="material-symbols-outlined admin-route-arrow-icon admin-route-pulse">
                        arrow_forward
                      </span>
                    </div>

                    <span className="admin-route-station-badge admin-route-station-badge--dest">
                      <span className="material-symbols-outlined" style={{ fontSize: '15px', color: '#0F766E' }}>
                        location_on
                      </span>
                      <span>{edge.to_node_name || edge.to_node_id}</span>
                    </span>
                  </div>

                  <button
                    type="button"
                    className="admin-edit-action-btn"
                    onClick={() => setEditingEdge(edge)}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
                      edit
                    </span>
                    <span>Edit Transit</span>
                  </button>
                </div>

                <p className="admin-route-desc">
                  {edge.transition_description || 'Medicine moves smoothly to the next station.'}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Quiz Management View */
        quiz && (() => {
          const allOptions = quiz.questions.flatMap((q) => q.options);
          const totalOptionsCount = allOptions.length;
          const verifiedOptionsCount = allOptions.filter((o) => !o.needs_scientific_review).length;
          const pendingOptionsCount = totalOptionsCount - verifiedOptionsCount;
          const reviewProgressPct =
            totalOptionsCount > 0 ? Math.round((verifiedOptionsCount / totalOptionsCount) * 100) : 0;

          const parsedThreshold = Number(passPercentageDraft);
          const thresholdValid =
            passPercentageDraft.trim() !== '' &&
            Number.isFinite(parsedThreshold) &&
            parsedThreshold >= 0 &&
            parsedThreshold <= 100;
          const qCount = quiz.questions.length || 5;
          const neededToPass = thresholdValid ? Math.ceil((parsedThreshold / 100) * qCount) : null;

          return (
            <div key={selectedDrug} className="admin-quiz-workspace admin-stations-fade">
              {quizError && <div className="admin-error-box" role="alert">{quizError}</div>}

              {/* Passing Score Threshold Card */}
              <div className="admin-threshold-card">
                <div>
                  <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: 'var(--color-on-surface, #1E293B)' }}>
                    {quiz.title}
                  </h3>
                  <p style={{ margin: '4px 0 0', color: 'var(--color-on-surface-variant, #475569)', fontSize: '14px' }}>
                    {quiz.description || 'Manage the passing score and verify answer explanations for this medicine quiz.'}
                  </p>
                </div>

                <div className="admin-threshold-controls">
                  <div style={{ flex: 1, minWidth: '260px' }}>
                    <div style={{ fontSize: '14px', fontWeight: 700, color: '#1E293B', marginBottom: '4px' }}>
                      Passing Score Threshold (%)
                    </div>
                    <p style={{ margin: 0, fontSize: '13px', color: '#475569', lineHeight: 1.45 }}>
                      The minimum score a student must get to pass this quiz. Scores below this percentage will show &ldquo;Review Recommended&rdquo; on their report.
                    </p>
                  </div>

                  <div className="admin-threshold-inputs">
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="5"
                      value={thresholdValid ? parsedThreshold : 70}
                      onChange={(e) => {
                        setPassPercentageDraft(e.target.value);
                        if (quizError) setQuizError(null);
                      }}
                      aria-label="Passing Score Threshold Slider"
                      className="admin-duration-slider"
                      style={{ maxWidth: '150px' }}
                    />
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={passPercentageDraft}
                      onChange={(e) => {
                        setPassPercentageDraft(e.target.value);
                        if (quizError) setQuizError(null);
                      }}
                      className="admin-number-input"
                      aria-label="Passing Score Threshold Percentage"
                      style={{
                        width: '78px',
                        padding: '8px 10px',
                        borderRadius: '8px',
                        background: 'var(--color-surface-container-high, #EDF3EF)',
                        color: 'var(--color-on-surface, #1E293B)',
                        border: thresholdValid ? '1px solid var(--border-subtle, #C5D8CD)' : '1px solid #dc2626',
                        fontSize: '14px',
                        fontWeight: 700,
                        textAlign: 'center'
                      }}
                    />
                    <button
                      type="button"
                      className="admin-btn-primary"
                      onClick={handleSaveQuizPassPercentage}
                      disabled={quizSaving}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                    >
                      {quizSaving && <span className="admin-spinner" aria-hidden="true" />}
                      <span>{quizSaving ? 'Saving...' : 'Save Threshold'}</span>
                    </button>
                  </div>
                </div>

                {thresholdValid && neededToPass !== null && (
                  <div>
                    <span className="admin-threshold-preview">
                      <span className="material-symbols-outlined" style={{ fontSize: '15px' }}>
                        verified
                      </span>
                      Students need at least {parsedThreshold}% ({neededToPass} of {qCount} questions) to pass
                    </span>
                  </div>
                )}
              </div>

              {/* Scientific Review Progress Bar */}
              <div className="admin-review-progress-card">
                <div className="admin-review-progress-header">
                  <div style={{ fontSize: '14px', fontWeight: 700, color: '#1E293B' }}>
                    Scientific Review Progress:{' '}
                    <span style={{ color: '#167D78' }}>
                      {verifiedOptionsCount} / {totalOptionsCount} options verified
                    </span>
                  </div>
                  <div className="admin-review-filter-group" role="group" aria-label="Filter options by review status">
                    <button
                      type="button"
                      className={`admin-review-filter-btn ${optionReviewFilter === 'all' ? 'active' : ''}`}
                      onClick={() => setOptionReviewFilter('all')}
                    >
                      All ({totalOptionsCount})
                    </button>
                    <button
                      type="button"
                      className={`admin-review-filter-btn ${optionReviewFilter === 'pending' ? 'active' : ''}`}
                      onClick={() => setOptionReviewFilter('pending')}
                    >
                      Needs Review ({pendingOptionsCount})
                    </button>
                    <button
                      type="button"
                      className={`admin-review-filter-btn ${optionReviewFilter === 'verified' ? 'active' : ''}`}
                      onClick={() => setOptionReviewFilter('verified')}
                    >
                      Verified ({verifiedOptionsCount})
                    </button>
                  </div>
                </div>
                <div className="admin-review-progress-track">
                  <div
                    className="admin-review-progress-fill"
                    style={{ width: `${reviewProgressPct}%` }}
                  />
                </div>
              </div>

              <div className="admin-questions-list">
                {quiz.questions.map((q) => {
                  const visibleOptions = q.options
                    .map((opt, optIdx) => ({ opt, letter: ['A', 'B', 'C', 'D'][optIdx] || String(optIdx + 1) }))
                    .filter(({ opt }) => {
                      if (optionReviewFilter === 'pending') return opt.needs_scientific_review;
                      if (optionReviewFilter === 'verified') return !opt.needs_scientific_review;
                      return true;
                    });

                  return (
                    <div key={q.id} className="admin-question-card">
                      <div className="question-header">
                        <span className="question-num-badge">Question #{q.question_order}</span>
                        {editingQuestionId === q.id ? (
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <button
                              type="button"
                              className="admin-btn-secondary"
                              onClick={() => {
                                setEditingQuestionId(null);
                                setQuestionError(null);
                              }}
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              className="admin-btn-primary"
                              onClick={() => handleSaveQuestionText(q.id)}
                            >
                              Save Question
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            className="admin-edit-action-btn"
                            onClick={() => {
                              setEditingQuestionId(q.id);
                              setQuestionTextDraft(q.question_text);
                              setQuestionError(null);
                            }}
                          >
                            <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
                              edit
                            </span>
                            <span>Edit Question</span>
                          </button>
                        )}
                      </div>

                      {editingQuestionId === q.id ? (
                        <>
                          <textarea
                            rows={3}
                            value={questionTextDraft}
                            onChange={(e) => {
                              setQuestionTextDraft(e.target.value);
                              if (questionError) setQuestionError(null);
                            }}
                            style={{
                              width: '100%',
                              boxSizing: 'border-box',
                              padding: '12px 14px',
                              borderRadius: '10px',
                              background: 'var(--color-surface, #F4F7F5)',
                              color: 'var(--color-on-surface, #1E293B)',
                              border: questionError ? '1px solid #dc2626' : '1px solid var(--color-primary, #167D78)',
                              boxShadow: questionError ? '0 0 0 3px rgba(220, 38, 38, 0.15)' : '0 0 0 3px rgba(22, 125, 120, 0.15)',
                              fontSize: '14px',
                              lineHeight: '1.5',
                              resize: 'vertical',
                              margin: '8px 0'
                            }}
                          />
                          {questionError && (
                            <span className="auth-field-error" role="alert" style={{ marginBottom: '8px', display: 'block' }}>
                              {questionError}
                            </span>
                          )}
                        </>
                      ) : (
                        <p className="admin-question-text">
                          {q.question_text}
                        </p>
                      )}

                      <div className="admin-options-container">
                        {visibleOptions.length === 0 ? (
                          <p style={{ margin: 0, fontSize: '13px', color: '#64748B', fontStyle: 'italic' }}>
                            No options match the selected filter for this question.
                          </p>
                        ) : (
                          visibleOptions.map(({ opt, letter }) => {
                            const isExpanded = expandedOptionIds.has(opt.id);
                            return (
                              <div
                                key={opt.id}
                                className={`admin-option-row ${!opt.needs_scientific_review ? 'admin-option-row--verified' : ''}`}
                              >
                                <div style={{ flex: 1 }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <span className="admin-opt-letter-badge">{letter}</span>
                                    <span className="admin-option-text">{opt.option_text}</span>
                                  </div>
                                  {opt.explanation && (
                                    <div style={{ marginLeft: '38px' }}>
                                      <button
                                        type="button"
                                        className="admin-option-explain-toggle"
                                        onClick={() => toggleOptionExplanation(opt.id)}
                                      >
                                        <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>
                                          {isExpanded ? 'expand_less' : 'expand_more'}
                                        </span>
                                        <span>{isExpanded ? 'Hide explanation' : 'View explanation'}</span>
                                      </button>
                                      {isExpanded && (
                                        <div className="admin-option-explanation">
                                          {opt.explanation}
                                        </div>
                                      )}
                                    </div>
                                  )}
                                </div>
                                <button
                                  type="button"
                                  className={`review-toggle-btn ${opt.needs_scientific_review ? 'pending' : 'verified'}`}
                                  onClick={() => handleToggleOptionReview(opt.id, opt.needs_scientific_review)}
                                  title={opt.needs_scientific_review ? 'Click to verify this option' : 'Click to re-flag for review'}
                                >
                                  <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>
                                    {opt.needs_scientific_review ? 'flag' : 'check_circle'}
                                  </span>
                                  <span>{opt.needs_scientific_review ? 'Mark as Verified ✓' : 'Verified ✓'}</span>
                                </button>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()
      )}

      {/* Content Edit Modal */}
      {editingNode && (
        <ContentEditModal
          node={editingNode}
          isOpen={true}
          onClose={() => setEditingNode(null)}
          onSave={handleSaveNodeContent}
        />
      )}

      {/* Transition Edit Modal */}
      {editingEdge && (
        <TransitionEditModal
          edge={editingEdge}
          isOpen={true}
          onClose={() => setEditingEdge(null)}
          onSave={handleSaveEdgeModal}
        />
      )}
    </div>
  );
};

export default AdminContentPage;
