import React, { useMemo, useState } from 'react';
import type { AdminEdgeDetail } from '../../api/types';

interface TransitionEditModalProps {
  edge: AdminEdgeDetail;
  isOpen: boolean;
  onClose: () => void;
  onSave: (
    edge: AdminEdgeDetail,
    payload: {
      transition_duration_minutes: number;
      transition_description: string;
    }
  ) => Promise<void>;
}

export const TransitionEditModal: React.FC<TransitionEditModalProps> = ({
  edge,
  isOpen,
  onClose,
  onSave
}) => {
  const initialDuration = String(edge.transition_duration_minutes ?? 10);
  const initialDesc = edge.transition_description || '';

  const [durationStr, setDurationStr] = useState<string>(initialDuration);
  const [description, setDescription] = useState<string>(initialDesc);
  const [saving, setSaving] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !saving) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, saving]);

  const hasUnsavedChanges = useMemo(() => {
    return durationStr !== initialDuration || description !== initialDesc;
  }, [durationStr, description, initialDuration, initialDesc]);

  if (!isOpen) return null;

  const trimmedDuration = durationStr.trim();
  const parsedDuration = Number(trimmedDuration);
  const durationValid =
    trimmedDuration !== '' &&
    Number.isFinite(parsedDuration) &&
    parsedDuration >= 0 &&
    parsedDuration <= 10000;

  const trimmedDesc = description.trim();
  const descLen = trimmedDesc.length;
  const descValid = descLen >= 5 && descLen <= 1000;

  const adjustDuration = (delta: number) => {
    const base = Number.isFinite(parsedDuration) ? parsedDuration : 0;
    const next = Math.max(0, Math.min(10000, Math.round((base + delta) * 10) / 10));
    setDurationStr(String(next));
    if (error) setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!durationValid) {
      setError('Transit duration must be a valid number between 0 and 10,000 minutes.');
      return;
    }
    if (!descValid) {
      setError(
        descLen < 5
          ? `Transition explanation must be at least 5 characters (currently ${descLen}).`
          : 'Transition explanation cannot exceed 1000 characters.'
      );
      return;
    }

    setSaving(true);
    try {
      await onSave(edge, {
        transition_duration_minutes: parsedDuration,
        transition_description: trimmedDesc
      });
      onClose();
    } catch (err: any) {
      setError(err.message || 'Unable to save transition. Please check your input and try again.');
    } finally {
      setSaving(false);
    }
  };

  const liveDurationLabel = durationValid ? `${parsedDuration} min` : '— min';
  const sliderVal = durationValid ? Math.min(120, Math.max(0, parsedDuration)) : 0;

  return (
    <div
      className="admin-modal-backdrop"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget && !saving) onClose();
      }}
    >
      <div className="admin-modal-card">
        <div className="admin-modal-header">
          <div className="admin-modal-header-left">
            <span className="material-symbols-outlined" style={{ color: 'var(--color-primary, #167D78)' }}>
              alt_route
            </span>
            <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: 'var(--color-on-surface, #1E293B)' }}>
              Edit Transit
            </h3>
            <span className="admin-dag-pill">
              <span className="material-symbols-outlined" style={{ fontSize: '13px' }}>
                shield
              </span>
              Graph-Safe (DAG Protected)
            </span>
            {hasUnsavedChanges && (
              <span className="admin-unsaved-pill">
                <span className="material-symbols-outlined" style={{ fontSize: '13px' }}>
                  edit
                </span>
                Unsaved changes
              </span>
            )}
          </div>
          <button type="button" onClick={onClose} className="admin-close-btn" aria-label="Close" disabled={saving}>
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} className="admin-modal-body" noValidate>
          {/* Live Visual Route Preview */}
          <div className="admin-route-preview-box">
            <div className="admin-route-station-badge">
              <span className="material-symbols-outlined" style={{ fontSize: '15px', color: '#167D78' }}>
                trip_origin
              </span>
              <span>{edge.from_node_name || edge.from_node_id}</span>
            </div>

            <div className="admin-route-connector" aria-hidden="true">
              <span className="admin-route-line" />
              <span className="admin-route-duration-live">{liveDurationLabel}</span>
              <span className="admin-route-line" />
              <span className="material-symbols-outlined admin-route-arrow-icon">
                arrow_forward
              </span>
            </div>

            <div className="admin-route-station-badge admin-route-station-badge--dest">
              <span className="material-symbols-outlined" style={{ fontSize: '15px', color: '#0F766E' }}>
                location_on
              </span>
              <span>{edge.to_node_name || edge.to_node_id}</span>
            </div>
          </div>

          {error && <div className="admin-error-box" role="alert">{error}</div>}

          {/* Interactive Transit Duration Controls */}
          <div className="admin-field-group">
            <div className="admin-field-label-row">
              <label htmlFor="transit-duration-input">Transit Duration (minutes)</label>
              <span className={`admin-char-status ${durationValid ? 'admin-char-status--ok' : 'admin-char-status--err'}`}>
                <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>
                  {durationValid ? 'check_circle' : 'error'}
                </span>
                {durationValid ? 'Valid (0 – 10,000 min)' : 'Enter 0 to 10,000'}
              </span>
            </div>

            <div className="admin-duration-controls-row">
              <div className="admin-stepper-group">
                <button type="button" className="admin-stepper-btn" onClick={() => adjustDuration(-5)} title="Subtract 5 minutes">-5</button>
                <button type="button" className="admin-stepper-btn" onClick={() => adjustDuration(-1)} title="Subtract 1 minute">-1</button>
                <input
                  id="transit-duration-input"
                  type="number"
                  step="0.5"
                  min="0"
                  max="10000"
                  value={durationStr}
                  onChange={(e) => {
                    setDurationStr(e.target.value);
                    if (error) setError(null);
                  }}
                  style={{
                    width: '92px',
                    textAlign: 'center',
                    fontWeight: 700,
                    ...(durationValid ? {} : { borderColor: '#dc2626', background: '#fef2f2' })
                  }}
                />
                <button type="button" className="admin-stepper-btn" onClick={() => adjustDuration(1)} title="Add 1 minute">+1</button>
                <button type="button" className="admin-stepper-btn" onClick={() => adjustDuration(5)} title="Add 5 minutes">+5</button>
              </div>

              <div className="admin-slider-wrap">
                <input
                  type="range"
                  min="0"
                  max="120"
                  step="0.5"
                  value={sliderVal}
                  onChange={(e) => {
                    setDurationStr(e.target.value);
                    if (error) setError(null);
                  }}
                  aria-label="Quick transit duration slider (0 to 120 minutes)"
                  className="admin-duration-slider"
                />
                <div className="admin-ph-scale-labels">
                  <span>0 min</span>
                  <span>60 min</span>
                  <span>120+ min</span>
                </div>
              </div>
            </div>
          </div>

          {/* Structured Explanation Editor */}
          <div className="admin-field-group">
            <div className="admin-field-label-row">
              <label htmlFor="transit-desc-input">What Happens During This Step?</label>
              <span className={`admin-char-status ${descValid ? 'admin-char-status--ok' : 'admin-char-status--err'}`}>
                <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>
                  {descValid ? 'check_circle' : 'info'}
                </span>
                {descLen} / 1000 chars {descValid ? '(Ready)' : '(Min 5)'}
              </span>
            </div>
            <textarea
              id="transit-desc-input"
              rows={3}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Explain in simple terms how the medicine moves between these two stations..."
              style={descValid ? undefined : { borderColor: '#dc2626', background: '#fef2f2' }}
            />
          </div>

          <div className="admin-modal-actions">
            <button type="button" onClick={onClose} className="admin-btn-secondary" disabled={saving}>
              Cancel
            </button>
            <button
              type="submit"
              className="admin-btn-primary"
              disabled={saving}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
            >
              {saving && <span className="admin-spinner" aria-hidden="true" />}
              <span>{saving ? 'Saving Transition...' : 'Save Transition'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
