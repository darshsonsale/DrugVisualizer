import { getPool } from '../../../database/pool.js';
import { NotFoundError } from '../../../common/errors/AppError.js';
import { drugsService } from '../../drugs/services/drugs.service.js';
import { validateFoodCondition } from '../../pathways/validation/condition.validation.js';
import type { FoodCondition } from '../../pathways/models/variation.model.js';
import type { DefinedTermDto } from '../../pathways/dto/pathway.dto.js';
import type {
  DrugEducationalContentDto,
  EducationalNodeDto,
  DrugFaqDto,
  AdmeSummaryDto,
  PathwayVariationSummaryDto,
  NodeVariationDetailDto
} from '../dto/content.dto.js';

interface RawContentNodeRow {
  id: string;
  pathway_id: string;
  node_order: number;
  name: string;
  anatomical_location: string;
  organ_system: string;
  estimated_time_minutes: string | number;
  content_id: string | null;
  general_description: string | null;
  physiological_role: string | null;
  key_cellular_mechanisms: string[] | null;
  micro_environment_ph: string | number | null;
  key_takeaway: string | null;
  defined_terms: Array<{ term: string; definition: string }> | string | null;
  references_list: string[] | null;
  review_status: string | null;
  variation_id: string | null;
  variation_condition: FoodCondition | null;
  transit_time_modifier_pct: string | number | null;
  absorption_modifier_pct: string | number | null;
  clinical_observation: string | null;
  variation_notes: string | null;
}

const SOURCED_ADME_DATA: Record<string, AdmeSummaryDto> = {
  'drug-ibuprofen-001': {
    absorption:
      'Dissolves in the stomach and is absorbed quickly in the small intestine. It reaches peak blood levels (Tmax) in 0.75–2 hours when fasting (or ~2.5 hours after a meal), with about 88% of the dose entering the bloodstream.',
    distribution:
      'Over 99% attaches to blood proteins (serum albumin), which act like a carrier reservoir. The small unbound fraction (~1%) leaves the bloodstream to reach painful or inflamed tissues.',
    metabolism:
      'Broken down mainly by the liver using CYP2C9 and CYP2C8 enzymes. About 60% of the inactive (R)-form is converted into the active (S)-form that actually relieves pain.',
    excretion:
      'Cleared quickly by the kidneys—over 90% leaves in urine as inactive metabolites, with less than 1% unchanged. Its half-life (time to clear half the drug) is about 1.8–2 hours.',
    source:
      'FDA NDA 017463; Davies NM. Clin Pharmacokinet. 1998;34(2):101-154. PMID: 9553549; Hao H et al. Clin Pharmacokinet. 2005;44(7):757-772. PMID: 15995015',
    review_status: 'FLAGGED_FOR_SCIENTIFIC_REVIEW'
  },
  'drug-amoxicillin-002': {
    absorption:
      'An acid-resistant penicillin antibiotic that survives stomach acid and is absorbed quickly in the upper small intestine using PEPT1 (nutrient transport pumps). About 75–80% reaches the bloodstream; food slows the speed slightly without reducing the total amount absorbed.',
    distribution:
      'Only ~17–20% binds to blood proteins, leaving most of the antibiotic free to spread quickly into body fluids, airways, and infected tissues.',
    metabolism:
      'Only a small portion (~10–25%) is broken down in the liver into inactive amoxilloic acid; the rest stays active as it circulates.',
    excretion:
      'Cleared mainly by the kidneys—about 60–80% exits unchanged in urine through kidney filtration and active pumping. Its elimination half-life is short (1.0–1.5 hours).',
    source:
      'FDA NDA 050542; Westphal JF et al. J Antimicrob Chemother. 1994;34(2):227-238. PMID: 7984282; Gordon RC et al. Antimicrob Agents Chemother. 1972;1(6):504-507. PMID: 4628862',
    review_status: 'FLAGGED_FOR_SCIENTIFIC_REVIEW'
  },
  'drug-ambroxol-003': {
    absorption:
      'Swallowed as a liquid syrup that briefly coats the throat before moving quickly into the small intestine. About 70–80% is absorbed into the blood, peaking in 1.5–2.0 hours.',
    distribution:
      'Strongly targets the respiratory system—lung tissue levels reach 2.5 to 5 times higher than blood levels, while ~90% in blood binds to plasma proteins.',
    metabolism:
      'Processed in the liver (primarily by CYP3A4 enzymes) into water-soluble breakdown products (glucuronide conjugates) that are easy to clear.',
    excretion:
      'Removed mainly by the kidneys (~85% as inactive metabolites in urine, <10% unchanged). It has a long half-life of about 10 hours, providing lasting mucus relief.',
    source:
      'EMA SmPC (Ambroxol Hydrochloride); Paleari D et al. Pulm Pharmacol Ther. 2011;24(4):424-432. PMID: 21876431; Spatola J et al. Int J Clin Pharmacol Res. 1987;7(3):235-241. PMID: 3678241',
    review_status: 'FLAGGED_FOR_SCIENTIFIC_REVIEW'
  },
  'drug-insulin-004': {
    absorption:
      'Injected subcutaneously (into the fatty layer just under the skin) because stomach acid would destroy it. Clusters of six insulin molecules (hexamers) separate into single active molecules and enter tiny blood capillaries, peaking in 1.5–3.5 hours.',
    distribution:
      'Travels freely in the bloodstream without binding to blood proteins, quickly reaching muscle, fat, and liver cells.',
    metabolism:
      'Cleared and broken down inside target cells and the liver (~50% removed on its first pass through the liver) using insulin-degrading enzyme (IDE).',
    excretion:
      'Filtered by the kidneys and broken down inside kidney tubule cells (~30–40% of clearance), with less than 1% leaving unchanged in urine. Its blood half-life is very short (5–10 minutes).',
    source:
      'FDA NDA 018780 (Humulin R Labeling); Kang S et al. Diabetes Care. 1991;14(11):942-966. PMID: 1797491; Saltiel AR, Kahn CR. Nature. 2001;414(6865):799-806. PMID: 11742412',
    review_status: 'FLAGGED_FOR_SCIENTIFIC_REVIEW'
  }
};

const SOURCED_FAQS: Record<string, DrugFaqDto[]> = {
  'drug-ibuprofen-001': [
    {
      id: 'faq-ibu-1',
      question: 'Why can Ibuprofen irritate the stomach when taken on an empty stomach?',
      answer:
        'Ibuprofen is an NSAID (non-steroidal anti-inflammatory drug) that blocks COX-2 (pain and swelling) as well as COX-1, an enzyme that normally builds the stomach’s protective mucus lining. Taking ibuprofen with food cushions the stomach wall and reduces direct irritation.',
      source_reference: 'Wallace JL. Prostaglandins & other Lipid Mediators. 2008;86(1-4):1-11. PMID: 18512140',
      review_status: 'FLAGGED_FOR_SCIENTIFIC_REVIEW'
    },
    {
      id: 'faq-ibu-2',
      question: 'How does the liver activate the inactive half of Ibuprofen?',
      answer:
        'Each ibuprofen tablet contains an equal 50:50 mix of two mirror-image forms: (R)-ibuprofen (inactive) and (S)-ibuprofen (active). Inside the liver, a special enzyme converts roughly 60% of the inactive (R)-form into the active (S)-form so more of the dose can relieve pain.',
      source_reference: 'Hao H et al. Clin Pharmacokinet. 2005;44(7):757-772. PMID: 15995015',
      review_status: 'FLAGGED_FOR_SCIENTIFIC_REVIEW'
    },
    {
      id: 'faq-ibu-3',
      question: 'What does it mean that Ibuprofen is >99% bound to blood proteins?',
      answer:
        'Over 99% of ibuprofen in your blood temporarily attaches to albumin (a major blood protein), acting like a storage bank. Only the ~1% unbound fraction can slip out of blood vessels into tissues, keeping the drug level steady over its 2-hour half-life.',
      source_reference: 'Goodman & Gilman’s The Pharmacological Basis of Therapeutics (14th Ed, Chapter 34).',
      review_status: 'FLAGGED_FOR_SCIENTIFIC_REVIEW'
    },
    {
      id: 'faq-ibu-4',
      question: 'Why does food delay peak pain relief without reducing total absorption?',
      answer:
        'Eating a meal causes the stomach to hold onto its contents longer for digestion, so ibuprofen reaches the small intestine more slowly (shifting peak time from ~45 minutes to 2–2.5 hours). Once it arrives in the intestine, nearly the full ~88% dose is still absorbed.',
      source_reference: 'Davies NM. Clin Pharmacokinet. 1998;34(2):101-154. PMID: 9553549',
      review_status: 'FLAGGED_FOR_SCIENTIFIC_REVIEW'
    }
  ],
  'drug-amoxicillin-002': [
    {
      id: 'faq-amx-1',
      question: 'How does Amoxicillin survive harsh stomach acid?',
      answer:
        'Amoxicillin has a special amino group attached to its core structure. In acidic stomach fluid (pH 1.5–2.0), this group picks up a positive charge that shields the fragile beta-lactam ring (the part that kills bacteria) from breaking apart.',
      source_reference: 'FDA NDA 050542 (Amoxicillin Capsules Labeling); Goodman & Gilman 14th Ed, Chapter 56.',
      review_status: 'FLAGGED_FOR_SCIENTIFIC_REVIEW'
    },
    {
      id: 'faq-amx-2',
      question: 'How does Amoxicillin move from the intestine into the bloodstream?',
      answer:
        'Instead of just drifting across the gut wall slowly, amoxicillin mimics small food protein pieces. Special nutrient transport pumps (called PEPT1) recognize it and actively pull 75–80% of the dose into the blood.',
      source_reference: 'Westphal JF et al. J Antimicrob Chemother. 1994;34(2):227-238. PMID: 7984282',
      review_status: 'FLAGGED_FOR_SCIENTIFIC_REVIEW'
    },
    {
      id: 'faq-amx-3',
      question: 'Why does Amoxicillin have a short half-life of about 1 hour?',
      answer:
        'The kidneys remove amoxicillin very efficiently using two routes at once: normal blood filtering and active pumping into urine. Because of this, 60–80% of the active antibiotic leaves in urine within 6 hours.',
      source_reference: 'Gordon RC et al. Antimicrob Agents Chemother. 1972;1(6):504-507. PMID: 4628862',
      review_status: 'FLAGGED_FOR_SCIENTIFIC_REVIEW'
    }
  ],
  'drug-ambroxol-003': [
    {
      id: 'faq-amb-1',
      question: 'Does Ambroxol Syrup soothe the throat directly or work through the lungs?',
      answer:
        'It does both: as you swallow, the liquid briefly coats and soothes an irritated throat, but its main mucolytic (mucus-thinning) action happens after intestinal absorption, when blood carries it to the airways and lungs.',
      source_reference: 'Paleari D et al. Pulm Pharmacol Ther. 2011;24(4):424-432. PMID: 21876431',
      review_status: 'FLAGGED_FOR_SCIENTIFIC_REVIEW'
    },
    {
      id: 'faq-amb-2',
      question: 'Why does Ambroxol build up to higher levels in the lungs than in the blood?',
      answer:
        'Ambroxol is fat-soluble and naturally attracted to lung tissue, where it collects inside airway cells and mucus at concentrations 2.5 to 5 times higher than in blood plasma.',
      source_reference: 'Spatola J et al. Int J Clin Pharmacol Res. 1987;7(3):235-241. PMID: 3678241',
      review_status: 'FLAGGED_FOR_SCIENTIFIC_REVIEW'
    },
    {
      id: 'faq-amb-3',
      question: 'How does Ambroxol help clear thick mucus from the airways?',
      answer:
        'Ambroxol boosts the production of pulmonary surfactant (a natural slippery fluid in the lungs) and speeds up tiny airway hairs (cilia), making thick mucus thinner and much easier to cough up.',
      source_reference: 'Malerba M, Ragnoli B. Expert Opin Drug Metab Toxicol. 2008;4(8):1119-1129. PMID: 18671714',
      review_status: 'FLAGGED_FOR_SCIENTIFIC_REVIEW'
    }
  ],
  'drug-insulin-004': [
    {
      id: 'faq-ins-1',
      question: 'Why can’t Regular Human Insulin be taken as an oral pill?',
      answer:
        'Insulin is a delicate protein hormone made of 51 amino acids. If swallowed, stomach acid and digestive enzymes (like pepsin) would digest it just like food protein before it could ever reach the blood, so it must be given subcutaneously (just under the skin).',
      source_reference: 'FDA NDA 018780 (Humulin R Labeling); Goodman & Gilman 14th Ed, Chapter 47.',
      review_status: 'FLAGGED_FOR_SCIENTIFIC_REVIEW'
    },
    {
      id: 'faq-ins-2',
      question: 'Why does Regular Human Insulin take 30–60 minutes to start working?',
      answer:
        'In the vial, insulin molecules are grouped into stable 6-molecule clusters (hexamers) held together by zinc. After injection under the skin, the fluid dilutes and the clusters break apart into single active molecules that can pass into blood vessels.',
      source_reference: 'Kang S et al. Diabetes Care. 1991;14(11):942-966. PMID: 1797491',
      review_status: 'FLAGGED_FOR_SCIENTIFIC_REVIEW'
    },
    {
      id: 'faq-ins-3',
      question: 'How does Regular Human Insulin differ from rapid-acting insulin analogues?',
      answer:
        'Regular human insulin matches the body’s natural amino acid sequence and forms 6-molecule clusters that absorb gradually (starting in 30–60 min, peaking at 2–4 hours). Rapid-acting analogues have small structural tweaks so they stay as single molecules and absorb much faster.',
      source_reference: 'Goodman & Gilman’s The Pharmacological Basis of Therapeutics (14th Ed, Chapter 47).',
      review_status: 'FLAGGED_FOR_SCIENTIFIC_REVIEW'
    },
    {
      id: 'faq-ins-4',
      question: 'How does Insulin help cells absorb sugar (glucose) from the blood?',
      answer:
        'Insulin acts like a key unlocking insulin receptors on muscle and fat cells. This sends a signal inside the cell that moves GLUT4 glucose doors to the cell surface, letting sugar flow out of the blood and into cells for energy.',
      source_reference: 'Saltiel AR, Kahn CR. Nature. 2001;414(6865):799-806. PMID: 11742412',
      review_status: 'FLAGGED_FOR_SCIENTIFIC_REVIEW'
    }
  ]
};

export class ContentService {
  /**
   * Retrieves comprehensive, structured educational content for a drug.
   * Supports canonical ID ('drug-ibuprofen-001') and short slug ('ibuprofen').
   * Supports condition parameter ('BEFORE_FOOD' | 'AFTER_FOOD'), defaulting to 'BEFORE_FOOD'.
   */
  public async getDrugEducationalContent(
    drugIdentifier: string,
    conditionInput?: string
  ): Promise<DrugEducationalContentDto> {
    // 1. Resolve drug record
    const drug = await drugsService.getDrugById(drugIdentifier);

    // 2. Query pathway for this drug
    const pathwayQuery = `
      SELECT id FROM pathways WHERE drug_id = $1 LIMIT 1;
    `;
    const pathwayRes = await getPool().query<{ id: string }>(pathwayQuery, [drug.id]);
    if (pathwayRes.rows.length === 0) {
      throw new NotFoundError('Educational pathway for drug', drugIdentifier);
    }
    const pathwayId = pathwayRes.rows[0].id;

    // 3. Resolve and validate condition
    const condition = validateFoodCondition(conditionInput || 'BEFORE_FOOD');

    // 4. Query pathway variation for this drug and condition
    const variationQuery = `
      SELECT id, condition, name, description
      FROM pathway_variations
      WHERE pathway_id = $1 AND condition = $2
      LIMIT 1;
    `;
    const variationRes = await getPool().query<{
      id: string;
      condition: FoodCondition;
      name: string;
      description: string | null;
    }>(variationQuery, [pathwayId, condition]);

    let pathwayVariation: PathwayVariationSummaryDto | undefined;
    if (variationRes.rows.length > 0) {
      const v = variationRes.rows[0];
      pathwayVariation = {
        id: v.id,
        condition: v.condition,
        name: v.name,
        description: v.description,
        review_status: 'FLAGGED_FOR_SCIENTIFIC_REVIEW'
      };
    }

    // 5. Query all pathway nodes with structured educational content and node variation
    const nodesQuery = `
      SELECT
        pn.id,
        pn.pathway_id,
        pn.node_order,
        pn.name,
        pn.anatomical_location,
        pn.organ_system,
        pn.estimated_time_minutes,
        nc.id AS content_id,
        nc.general_description,
        nc.physiological_role,
        nc.key_cellular_mechanisms,
        nc.micro_environment_ph,
        nc.key_takeaway,
        nc.defined_terms,
        nc.references_list,
        nc.review_status,
        nv.id AS variation_id,
        nv.condition AS variation_condition,
        nv.transit_time_modifier_pct,
        nv.absorption_modifier_pct,
        nv.clinical_observation,
        nv.notes AS variation_notes
      FROM pathway_nodes pn
      LEFT JOIN node_content nc ON nc.node_id = pn.id
      LEFT JOIN node_variations nv ON nv.node_id = pn.id AND nv.condition = $2
      WHERE pn.pathway_id = $1
      ORDER BY pn.node_order ASC;
    `;
    const nodesRes = await getPool().query<RawContentNodeRow>(nodesQuery, [pathwayId, condition]);

    const educationalNodes: EducationalNodeDto[] = nodesRes.rows.map((row) => {
      let parsedTerms: DefinedTermDto[] = [];
      if (row.defined_terms) {
        if (Array.isArray(row.defined_terms)) {
          parsedTerms = row.defined_terms as DefinedTermDto[];
        } else if (typeof row.defined_terms === 'string') {
          try {
            parsedTerms = JSON.parse(row.defined_terms);
          } catch {
            parsedTerms = [];
          }
        }
      }

      const baseTime = parseFloat(String(row.estimated_time_minutes));
      const modifierPct =
        row.transit_time_modifier_pct != null
          ? parseFloat(String(row.transit_time_modifier_pct))
          : 0;
      const effectiveEstimatedTime =
        modifierPct !== 0
          ? Math.round(baseTime * (1 + modifierPct / 100) * 100) / 100
          : baseTime;

      let variation: NodeVariationDetailDto | undefined;
      if (row.variation_id && row.variation_condition) {
        variation = {
          condition: row.variation_condition,
          transit_time_modifier_pct: modifierPct,
          absorption_modifier_pct:
            row.absorption_modifier_pct != null
              ? parseFloat(String(row.absorption_modifier_pct))
              : 0,
          clinical_observation: row.clinical_observation ?? undefined,
          notes: row.variation_notes ?? undefined,
          review_status: 'FLAGGED_FOR_SCIENTIFIC_REVIEW'
        };
      }

      return {
        node_id: row.id,
        name: row.name,
        node_order: row.node_order,
        anatomical_location: row.anatomical_location,
        organ_system: row.organ_system,
        estimated_time_minutes: effectiveEstimatedTime,
        general_description: row.general_description || '',
        physiological_role: row.physiological_role || '',
        key_takeaway: row.key_takeaway || '',
        key_cellular_mechanisms: row.key_cellular_mechanisms || [],
        defined_terms: parsedTerms,
        micro_environment_ph:
          row.micro_environment_ph != null ? parseFloat(String(row.micro_environment_ph)) : undefined,
        references_list: row.references_list || [],
        review_status: row.review_status || 'FLAGGED_FOR_SCIENTIFIC_REVIEW',
        variation
      };
    });

    const admeOverview = SOURCED_ADME_DATA[drug.id] || {
      absorption: 'Absorption data flagged for scientific review.',
      distribution: 'Distribution data flagged for scientific review.',
      metabolism: 'Metabolism data flagged for scientific review.',
      excretion: 'Excretion data flagged for scientific review.',
      source: 'Internal verified catalog',
      review_status: 'FLAGGED_FOR_SCIENTIFIC_REVIEW'
    };

    const faqs = SOURCED_FAQS[drug.id] || [];

    const isFoodDependent = drug.id !== 'drug-insulin-004';
    const limitationNote = !isFoodDependent
      ? 'Parenteral Administration: Subcutaneous absorption kinetics are completely independent of gastrointestinal meal state.'
      : undefined;

    return {
      drug,
      pathway_id: pathwayId,
      condition,
      is_food_dependent: isFoodDependent,
      limitation_note: limitationNote,
      pathway_variation: pathwayVariation,
      review_status: 'FLAGGED_FOR_SCIENTIFIC_REVIEW',
      adme_overview: admeOverview,
      nodes: educationalNodes,
      faqs
    };
  }
}

export const contentService = new ContentService();
