import React, { createContext, useContext, useState, useCallback } from 'react';

export interface DrugCatalogItem {
  id: string;
  slug: string;
  name: string;
  shortName: string;
}

export const DRUG_CATALOG: DrugCatalogItem[] = [
  { id: 'drug-ibuprofen-001', slug: 'ibuprofen', name: 'Ibuprofen Tablet', shortName: 'Ibuprofen' },
  { id: 'drug-amoxicillin-002', slug: 'amoxicillin', name: 'Amoxicillin Capsule', shortName: 'Amoxicillin' },
  { id: 'drug-ambroxol-003', slug: 'ambroxol', name: 'Ambroxol Syrup', shortName: 'Ambroxol Syrup' },
  { id: 'drug-insulin-004', slug: 'insulin', name: 'Regular Human Insulin', shortName: 'Regular Insulin' }
];

export const DEFAULT_DRUG_ID = 'drug-ibuprofen-001';
const STORAGE_KEY = 'drugtrek_active_drug_id';

export function normalizeDrugId(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) return null;
  const found = DRUG_CATALOG.find(
    (d) => d.id.toLowerCase() === trimmed || d.slug.toLowerCase() === trimmed
  );
  return found ? found.id : null;
}

export function getDrugCatalogItem(drugIdOrSlug: string | null | undefined): DrugCatalogItem {
  const normalized = normalizeDrugId(drugIdOrSlug) || DEFAULT_DRUG_ID;
  return DRUG_CATALOG.find((d) => d.id === normalized) || DRUG_CATALOG[0];
}

function readStoredDrugId(): string {
  try {
    const stored = sessionStorage.getItem(STORAGE_KEY);
    return normalizeDrugId(stored) || DEFAULT_DRUG_ID;
  } catch {
    return DEFAULT_DRUG_ID;
  }
}

interface SelectedDrugContextType {
  selectedDrugId: string;
  selectedDrug: DrugCatalogItem;
  setSelectedDrugId: (drugIdOrSlug: string) => void;
}

const SelectedDrugContext = createContext<SelectedDrugContextType | undefined>(undefined);

export const SelectedDrugProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [selectedDrugId, setSelectedDrugIdState] = useState<string>(() => readStoredDrugId());

  const setSelectedDrugId = useCallback((drugIdOrSlug: string) => {
    const normalized = normalizeDrugId(drugIdOrSlug);
    if (!normalized) return;
    setSelectedDrugIdState(normalized);
    try {
      sessionStorage.setItem(STORAGE_KEY, normalized);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const selectedDrug = getDrugCatalogItem(selectedDrugId);

  return (
    <SelectedDrugContext.Provider
      value={{
        selectedDrugId,
        selectedDrug,
        setSelectedDrugId
      }}
    >
      {children}
    </SelectedDrugContext.Provider>
  );
};

export function useSelectedDrug(): SelectedDrugContextType {
  const ctx = useContext(SelectedDrugContext);
  if (!ctx) {
    throw new Error('useSelectedDrug must be used within a SelectedDrugProvider');
  }
  return ctx;
}

