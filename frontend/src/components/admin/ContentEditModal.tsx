import React, { useMemo, useState } from 'react';
import { extractFieldErrors } from '../../utils/validation';
import type { AdminNodeContentDetail } from '../../api/types';

interface ContentEditModalProps {
  node: AdminNodeContentDetail;
  isOpen: boolean;
  onClose: () => void;
  onSave: (payload: {
    general_description: string;
    physiological_role: string;
    key_takeaway: string;
    micro_environment_ph?: number;
  }) => Promise<void>;
}

function describePh(phVal: number): { label: string; color: string } {
  if (phVal < 6.5) return { label: 'Acidic', color: '#D97706' };
  if (phVal <= 7.5) return { label: 'Neutral', color: '#167D78' };
  return { label: 'Alkaline', color: '#2563EB' };
}

export const ContentEditModal: React.FC<ContentEditModalProps> = ({
  node,
  isOpen,
  onClose,
  onSave
}) => {
  const initialPh = node.micro_environment_ph !== null ? String(node.micro_environment_ph) : '';
  const [description, setDescription] = useState(node.general_description);
  const [role, setRole] = useState(node.physiological_role);
  const [takeaway, setTakeaway] = useState(node.key_takeaway);
  const [ph, setPh] = useState<string>(initialPh);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !saving) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, saving]);

  const hasUnsavedChanges = useMemo(() => {
    return (
      description !== node.general_description ||
      role !== node.physiological_role ||
      takeaway !== node.key_takeaway ||
      ph !== initialPh
    );
  }, [description, role, takeaway, ph, node, initialPh]);

  if (!isOpen) return null;

  const trimmedDescLen = description.trim().length;
  const trimmedRoleLen = role.trim().length;
  const trimmedTakeawayLen = takeaway.trim().length;

  const descOk = trimmedDescLen >= 10 && trimmedDescLen <= 5000;
  const roleOk = trimmedRoleLen >= 10 && trimmedRoleLen <= 5000;
  const takeawayOk = trimmedTakeawayLen >= 5 && trimmedTakeawayLen <= 1000;

  const trimmedPh = ph.trim();
  const parsedPhNum = trimmedPh === '' ? null : Number(trimmedPh);
  const phValid = trimmedPh === '' || (parsedPhNum !== null && Number.isFinite(parsedPhNum) && parsedPhNum >= 0 && parsedPhNum <= 14);
  const phPct = parsedPhNum !== null && phValid ? (parsedPhNum / 14) * 100 : null;
  const phBadge = parsedPhNum !== null && phValid ? describePh(parsedPhNum) : null;

  const clearFieldError = (field: string) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const validateFields = (): {
    valid: boolean;
    parsedPh?: number;
    trimmedDescription: string;
    trimmedRole: string;
    trimmedTakeaway: string;
  } => {
    const nextErrors: Record<string, string> = {};
    const trimmedDescription = description.trim();
    const trimmedRole = role.trim();
    const trimmedTakeaway = takeaway.trim();

    if (!trimmedDescription) {
      nextErrors.general_description = 'General description is required.';
    } else if (trimmedDescription.length < 10) {
      nextErrors.general_description = `Must be at least 10 characters (currently ${trimmedDescription.length}).`;
    } else if (trimmedDescription.length > 5000) {
      nextErrors.general_description = 'Cannot exceed 5000 characters.';
    }

    if (!trimmedRole) {
      nextErrors.physiological_role = 'Physiological role is required.';
    } else if (trimmedRole.length < 10) {
      nextErrors.physiological_role = `Must be at least 10 characters (currently ${trimmedRole.length}).`;
    } else if (trimmedRole.length > 5000) {
      nextErrors.physiological_role = 'Cannot exceed 5000 characters.';
    }

    if (!trimmedTakeaway) {
      nextErrors.key_takeaway = 'Key takeaway is required.';
    } else if (trimmedTakeaway.length < 5) {
      nextErrors.key_takeaway = `Must be at least 5 characters (currently ${trimmedTakeaway.length}).`;
    } else if (trimmedTakeaway.length > 1000) {
      nextErrors.key_takeaway = 'Cannot exceed 1000 characters.';
    }

    let parsedPh: number | undefined = undefined;
    if (trimmedPh !== '') {
      const num = Number(trimmedPh);
      if (!Number.isFinite(num)) {
        nextErrors.micro_environment_ph = 'pH must be a valid number.';
      } else if (num < 0 || num > 14) {
        nextErrors.micro_environment_ph = 'pH must be between 0.0 and 14.0.';
      } else {
        parsedPh = num;
      }
    }

    setFieldErrors(nextErrors);
    return {
      valid: Object.keys(nextErrors).length === 0,
      parsedPh,
      trimmedDescription,
      trimmedRole,
      trimmedTakeaway
    };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const { valid, parsedPh, trimmedDescription, trimmedRole, trimmedTakeaway } = validateFields();
    if (!valid) {
      setError('Please fix the highlighted fields before saving.');
      return;
    }

    setSaving(true);
    try {
      await onSave({
        general_description: trimmedDescription,
        physiological_role: trimmedRole,
        key_takeaway: trimmedTakeaway,
        micro_environment_ph: parsedPh
      });
      onClose();
    } catch (err: any) {
      const apiFields = extractFieldErrors(err);
      if (Object.keys(apiFields).length > 0) {
        setFieldErrors(apiFields);
      }
      setError(err.message || 'Failed to save station content.');
    } finally {
      setSaving(false);
    }
  };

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
              edit_note
            </span>
            <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: 'var(--color-on-surface, #1E293B)' }}>
              Edit Station #{node.node_order}: {node.node_name}
            </h3>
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
          <div className="admin-editor-meta-bar">
            <span>
              <strong>Location:</strong> {node.anatomical_location} ({node.organ_system})
            </span>
            <span>
              <strong>Status:</strong>{' '}
              {node.review_status === 'FLAGGED_FOR_SCIENTIFIC_REVIEW' ? 'Needs Science Review' : node.review_status}
            </span>
          </div>

          {error && <div className="admin-error-box" role="alert">{error}</div>}

          <div className="admin-field-group">
            <div className="admin-field-label-row">
              <label htmlFor="station-desc">What Happens Here (General Description)</label>
              <span className={`admin-char-status ${descOk ? 'admin-char-status--ok' : 'admin-char-status--err'}`}>
                <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>
                  {descOk ? 'check_circle' : 'info'}
                </span>
                {trimmedDescLen} / 5000 chars {descOk ? '(Ready)' : '(Min 10)'}
              </span>
            </div>
            <textarea
              id="station-desc"
              rows={3}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                clearFieldError('general_description');
              }}
              style={fieldErrors.general_description ? { borderColor: '#dc2626', background: '#fef2f2' } : undefined}
              aria-invalid={Boolean(fieldErrors.general_description)}
            />
            {fieldErrors.general_description && (
              <span className="auth-field-error" role="alert">{fieldErrors.general_description}</span>
            )}
          </div>

          <div className="admin-field-group">
            <div className="admin-field-label-row">
              <label htmlFor="station-role">How It Works in the Body (Physiological Role)</label>
              <span className={`admin-char-status ${roleOk ? 'admin-char-status--ok' : 'admin-char-status--err'}`}>
                <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>
                  {roleOk ? 'check_circle' : 'info'}
                </span>
                {trimmedRoleLen} / 5000 chars {roleOk ? '(Ready)' : '(Min 10)'}
              </span>
            </div>
            <textarea
              id="station-role"
              rows={4}
              value={role}
              onChange={(e) => {
                setRole(e.target.value);
                clearFieldError('physiological_role');
              }}
              style={fieldErrors.physiological_role ? { borderColor: '#dc2626', background: '#fef2f2' } : undefined}
              aria-invalid={Boolean(fieldErrors.physiological_role)}
            />
            {fieldErrors.physiological_role && (
              <span className="auth-field-error" role="alert">{fieldErrors.physiological_role}</span>
            )}
          </div>

          <div className="admin-field-group">
            <div className="admin-field-label-row">
              <label htmlFor="station-takeaway">Student Key Takeaway</label>
              <span className={`admin-char-status ${takeawayOk ? 'admin-char-status--ok' : 'admin-char-status--err'}`}>
                <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>
                  {takeawayOk ? 'check_circle' : 'info'}
                </span>
                {trimmedTakeawayLen} / 1000 chars {takeawayOk ? '(Ready)' : '(Min 5)'}
              </span>
            </div>
            <textarea
              id="station-takeaway"
              rows={2}
              value={takeaway}
              onChange={(e) => {
                setTakeaway(e.target.value);
                clearFieldError('key_takeaway');
              }}
              style={fieldErrors.key_takeaway ? { borderColor: '#dc2626', background: '#fef2f2' } : undefined}
              aria-invalid={Boolean(fieldErrors.key_takeaway)}
            />
            {fieldErrors.key_takeaway && (
              <span className="auth-field-error" role="alert">{fieldErrors.key_takeaway}</span>
            )}
          </div>

          <div className="admin-field-group">
            <div className="admin-field-label-row">
              <label htmlFor="station-ph">Environment pH (0.0 to 14.0, Optional)</label>
              {phBadge ? (
                <span className="admin-char-status" style={{ color: phBadge.color }}>
                  pH {parsedPhNum} • {phBadge.label}
                </span>
              ) : !phValid ? (
                <span className="admin-char-status admin-char-status--err">
                  Enter a value from 0.0 to 14.0
                </span>
              ) : null}
            </div>
            <div className="admin-ph-editor-row">
              <input
                id="station-ph"
                type="number"
                step="0.1"
                min="0"
                max="14"
                value={ph}
                onChange={(e) => {
                  setPh(e.target.value);
                  clearFieldError('micro_environment_ph');
                }}
                style={{
                  width: '120px',
                  ...(fieldErrors.micro_environment_ph ? { borderColor: '#dc2626', background: '#fef2f2' } : {})
                }}
                aria-invalid={Boolean(fieldErrors.micro_environment_ph)}
              />
              <div className="admin-ph-scale-wrap" aria-hidden="true">
                <div className="admin-ph-scale-bar">
                  {phPct !== null && (
                    <div className="admin-ph-marker" style={{ left: `${phPct}%` }} />
                  )}
                </div>
                <div className="admin-ph-scale-labels">
                  <span>0 Acidic</span>
                  <span>7 Neutral</span>
                  <span>14 Alkaline</span>
                </div>
              </div>
            </div>
            {fieldErrors.micro_environment_ph && (
              <span className="auth-field-error" role="alert">{fieldErrors.micro_environment_ph}</span>
            )}
          </div>

          <div className="admin-scientific-notice">
            <span className="material-symbols-outlined" style={{ fontSize: '18px', color: '#f59e0b' }}>
              info
            </span>
            <span>
              <strong>Note:</strong> Saving updates student-facing explanations right away. The review status stays <strong>Needs Science Review</strong> until clinical sign-off.
            </span>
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
              <span>{saving ? 'Saving Content...' : 'Save Content'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
