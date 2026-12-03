import type {
  LifecycleModel,
  ProjectMode,
  SoftwareCategory,
  StepDataPayload,
  StepStatus,
} from '@/types/database';

export type StepFieldType = 'text' | 'textarea' | 'select' | 'checklist';

export interface StepFieldOption {
  value: string;
  label: string;
}

export interface StepFieldDefinition {
  key: string;
  label: string;
  type: StepFieldType;
  placeholder?: string;
  helperText?: string;
  required?: boolean;
  options?: StepFieldOption[];
}

export interface StepCheatSheet {
  summary: string;
  keyConcepts: string[];
  proTip: string;
  exampleIds?: string[];
}

export interface StepDefinition {
  key: string;
  phaseNumber: number;
  code: string;
  title: string;
  subtitle: string;
  cheatSheet: StepCheatSheet;
  fields: StepFieldDefinition[];
}

export interface PhaseDefinition {
  number: number;
  code: string;
  title: string;
  shortTitle: string;
  description: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  dotColor: string;
  steps: StepDefinition[];
}

export const TECH_STACK_PRESETS: string[] = [
  'Next.js',
  'TypeScript',
  'React',
  'Tailwind CSS',
  'Supabase',
  'PostgreSQL',
  'Node.js',
  'Python',
  'FastAPI',
  'Prisma',
  'Docker',
  'Vercel',
  'GitHub Actions',
  'Redis',
];

export const MODE_OPTIONS: {
  value: ProjectMode;
  title: string;
  badge: string;
  description: string;
  highlights: string[];
}[] = [
  {
    value: 'solo',
    title: 'Solo / Indie Mode',
    badge: 'Soft Gating',
    description:
      'Streamlined flow for solo builders and fast prototypes. Stay organized without hard locks.',
    highlights: [
      'Sequential Next Step indicator & progress %',
      'Click ahead to any phase freely',
      'Mark non-applicable steps as Skipped / N/A',
    ],
  },
  {
    value: 'full_se',
    title: 'Full SE Standard Mode',
    badge: 'Strict Gating',
    description:
      'Complete academic & enterprise workflow (IEEE / PMBOK / ISO) with phase locks.',
    highlights: [
      'Phases unlock sequentially after prior phase completion',
      'Requires key inputs or an artifact deliverable per step',
      'Audit-ready documentation & Quality Compass discipline',
    ],
  },
];

export const LIFECYCLE_OPTIONS: { value: LifecycleModel; label: string; hint: string }[] = [
  { value: 'agile', label: 'Agile (Iterative)', hint: 'Short sprints, continuous feedback' },
  { value: 'waterfall', label: 'Waterfall', hint: 'Sequential phase sign-off' },
  { value: 'spiral', label: 'Spiral', hint: 'Risk-driven iterative cycles' },
  { value: 'v_model', label: 'V-Model', hint: 'Verification paired with every phase' },
];

export const CATEGORY_OPTIONS: { value: SoftwareCategory; label: string; hint: string }[] = [
  { value: 'saas', label: 'SaaS', hint: 'Cloud-hosted multi-tenant web app' },
  { value: 'product', label: 'Product', hint: 'Packaged commercial or open-source product' },
  { value: 'generic', label: 'Generic Software', hint: 'Broad market off-the-shelf tool' },
  { value: 'customized', label: 'Customized', hint: 'Tailored for a specific client/org' },
];

export const SDLC_PHASES: PhaseDefinition[] = [
  {
    number: 0,
    code: 'P0',
    title: 'Ideation & Branding',
    shortTitle: 'Ideation',
    description: 'Define identity, problem framing, audience, lifecycle model, and core stack.',
    badgeBg: 'bg-slate-100',
    badgeText: 'text-slate-700',
    badgeBorder: 'border-slate-200',
    dotColor: 'bg-slate-500',
    steps: [
      {
        key: 'p0_identity',
        phaseNumber: 0,
        code: 'P0.1',
        title: 'Project Identity & Tech Stack',
        subtitle: 'Establish project name, category, lifecycle model, and chosen technologies.',
        cheatSheet: {
          summary:
            'Every successful system starts with explicit boundaries: what kind of software you are building, which SDLC model governs changes, and what stack powers it.',
          keyConcepts: [
            'Generic vs. Customized software determines how much client-specific sign-off is required.',
            'Choose Agile for evolving requirements, Waterfall/V-Model for fixed regulatory or academic scopes.',
            'Document stack choices early to anchor later feasibility and architectural decisions.',
          ],
          proTip: 'Keep your initial stack lean—prefer managed databases and proven frameworks over premature microservices.',
        },
        fields: [
          {
            key: 'project_summary',
            label: 'Elevator Pitch / Product Positioning',
            type: 'textarea',
            required: true,
            placeholder: 'In 2–3 sentences, explain what this software does and why it exists...',
          },
          {
            key: 'brand_direction',
            label: 'Brand Voice & Visual Direction',
            type: 'text',
            placeholder: 'e.g., Clean workspace, crisp documentation-first, developer-friendly',
          },
        ],
      },
      {
        key: 'p0_problem_audience',
        phaseNumber: 0,
        code: 'P0.2',
        title: 'Problem Statement & Target Audience',
        subtitle: 'Frame the core pain point and primary user segments before writing code.',
        cheatSheet: {
          summary:
            'A crisp problem statement separates symptoms from root causes and prevents building features nobody needs.',
          keyConcepts: [
            'Use the Who / Pain / Impact formula: Who experiences what problem, and what does it cost them?',
            'Identify primary vs. secondary personas so later survey and requirement IDs stay grounded.',
          ],
          proTip: 'Avoid naming solutions inside the problem statement; describe the current broken workflow first.',
        },
        fields: [
          {
            key: 'problem_statement',
            label: 'Problem Statement',
            type: 'textarea',
            required: true,
            placeholder: 'Describe the exact problem, current workarounds, and measurable pain...',
          },
          {
            key: 'target_audience',
            label: 'Target Audience & Personas',
            type: 'textarea',
            required: true,
            placeholder: 'List primary users, teams, or student cohorts and their technical comfort...',
          },
        ],
      },
    ],
  },
  {
    number: 1,
    code: 'P1',
    title: 'Initiation & Feasibility',
    shortTitle: 'Initiation',
    description: 'Validate strategic fit via Driving Force, SWOT, STEEPLE, 6-Area Feasibility, and NPV.',
    badgeBg: 'bg-blue-50',
    badgeText: 'text-blue-700',
    badgeBorder: 'border-blue-200',
    dotColor: 'bg-blue-500',
    steps: [
      {
        key: 'p1_driving_force',
        phaseNumber: 1,
        code: 'P1.1',
        title: 'Driving Force, SWOT & Weighted Scoring',
        subtitle: 'Classify project motivation and evaluate strategic strengths vs. alternatives.',
        cheatSheet: {
          summary:
            'Initiation justifies why this project deserves time and budget compared to alternative investments.',
          keyConcepts: [
            'Driving Force: Problem (fix pain), Directive (compliance/mandate), or Opportunity (new value).',
            'SWOT maps internal Strengths/Weaknesses and external Opportunities/Threats.',
            'Weighted Scoring compares candidate approaches across weighted criteria (sum of weights = 100%).',
          ],
          proTip: 'Explicitly include "Do Nothing / Status Quo" as an option in your Weighted Scoring rationale.',
        },
        fields: [
          {
            key: 'driving_force',
            label: 'Primary Driving Force',
            type: 'select',
            required: true,
            options: [
              { value: 'problem', label: 'Problem (Solve existing pain)' },
              { value: 'opportunity', label: 'Opportunity (Capture new value)' },
              { value: 'directive', label: 'Directive (Policy / Academic / Regulatory mandate)' },
            ],
          },
          {
            key: 'swot_summary',
            label: 'SWOT Analysis (Strengths, Weaknesses, Opportunities, Threats)',
            type: 'textarea',
            required: true,
            placeholder: 'S: ...\nW: ...\nO: ...\nT: ...',
          },
          {
            key: 'weighted_scoring_notes',
            label: 'Weighted Scoring Rationale',
            type: 'textarea',
            placeholder: 'Criteria weights (e.g., Cost 30%, Time-to-Market 30%, Maintainability 40%) and winning option...',
          },
        ],
      },
      {
        key: 'p1_steeple',
        phaseNumber: 1,
        code: 'P1.2',
        title: '7-Point STEEPLE Analysis',
        subtitle: 'Assess macro-environmental factors shaping product adoption and risk.',
        cheatSheet: {
          summary:
            'STEEPLE widens your lens beyond code to examine Social, Technological, Economic, Environmental, Political, Legal, and Ethical constraints.',
          keyConcepts: [
            'Social & Ethical: Accessibility, trust, bias, user consent.',
            'Technological & Environmental: Hosting footprint, API vendor lock-in, device support.',
            'Legal & Political: GDPR/PDPA privacy compliance, licensing, IP ownership.',
          ],
          proTip: 'Flag any Legal or Ethical red lines early—they become non-functional requirements in Phase 2.',
        },
        fields: [
          {
            key: 'steeple_checklist',
            label: 'STEEPLE Dimensions Reviewed',
            type: 'checklist',
            required: true,
            options: [
              { value: 'social', label: 'Social — User habits, demographics & accessibility' },
              { value: 'technological', label: 'Technological — Infrastructure, APIs & tooling maturity' },
              { value: 'economic', label: 'Economic — Pricing, budgets & willingness to pay' },
              { value: 'environmental', label: 'Environmental — Energy/cloud efficiency & sustainability' },
              { value: 'political', label: 'Political — Institutional or organizational policies' },
              { value: 'legal', label: 'Legal — Data privacy laws, TOS & OSS licenses' },
              { value: 'ethical', label: 'Ethical — Informed consent, fairness & dark-pattern avoidance' },
            ],
          },
          {
            key: 'steeple_findings',
            label: 'Key STEEPLE Risks & Mitigations',
            type: 'textarea',
            placeholder: 'Summarize high-impact external constraints and how the project handles them...',
          },
        ],
      },
      {
        key: 'p1_feasibility',
        phaseNumber: 1,
        code: 'P1.3',
        title: '6-Area Feasibility & 5-Year Cost-Benefit (NPV)',
        subtitle: 'Verify Operational, Technical, Resource, Schedule, Legal, and Economic viability.',
        cheatSheet: {
          summary:
            'Feasibility proves you can actually build, ship, and sustain the solution within real constraints.',
          keyConcepts: [
            '6 Areas: Operational, Technical, Resource, Schedule, Legal, Economic.',
            '5-Year Cost-Benefit tracks yearly Costs vs. Benefits to compute Net Cash Flow, Payback Period, and Net Present Value (NPV).',
            'Positive NPV (> 0) and acceptable payback period indicate economic viability.',
          ],
          proTip: 'Account for ongoing hosting, maintenance hours, and support costs in Years 1–5, not just initial build cost.',
        },
        fields: [
          {
            key: 'feasibility_areas',
            label: '6-Area Feasibility Sign-off',
            type: 'checklist',
            required: true,
            options: [
              { value: 'operational', label: 'Operational — Solves workflow & users will adopt it' },
              { value: 'technical', label: 'Technical — Stack, APIs & team skills are viable' },
              { value: 'resource', label: 'Resource — Hardware, cloud credits & people available' },
              { value: 'schedule', label: 'Schedule — Target deadline is realistic' },
              { value: 'legal', label: 'Legal — Licenses, privacy & compliance cleared' },
              { value: 'economic', label: 'Economic — Positive ROI / NPV justifies investment' },
            ],
          },
          {
            key: 'cost_benefit_summary',
            label: '5-Year Net Cash Flow, Payback Period & NPV Summary',
            type: 'textarea',
            required: true,
            placeholder: 'Discount Rate: 8% | Yr 0–5 Costs vs. Benefits | Payback Period: ~1.8 yrs | NPV: $...',
          },
        ],
      },
    ],
  },
  {
    number: 2,
    code: 'P2',
    title: 'Requirements & Analysis',
    shortTitle: 'Requirements',
    description: 'Engage stakeholders, map UR → FR/NFR, sign off RDM, and build analysis models.',
    badgeBg: 'bg-indigo-50',
    badgeText: 'text-indigo-700',
    badgeBorder: 'border-indigo-200',
    dotColor: 'bg-indigo-500',
    steps: [
      {
        key: 'p2_stakeholders_survey',
        phaseNumber: 2,
        code: 'P2.1',
        title: 'Stakeholder Registry & Privacy-Aware Survey',
        subtitle: 'Catalog stakeholders and gather structured discovery data with consent.',
        cheatSheet: {
          summary:
            'Missing a key stakeholder guarantees late-stage scope shock. Pair stakeholder mapping with ethical discovery.',
          keyConcepts: [
            'Classify stakeholders by Influence vs. Interest (Sponsors, End Users, Admins, Reviewers).',
            'Surveys must begin with an explicit Data Privacy & Informed Consent notice.',
            'Use 1–5 Likert scales for priority/pain questions so responses aggregate cleanly.',
          ],
          proTip: 'Keep discovery surveys under 10 questions and pilot-test with 2 users before sharing widely.',
        },
        fields: [
          {
            key: 'stakeholder_registry',
            label: 'Stakeholder Registry',
            type: 'textarea',
            required: true,
            placeholder: 'Role / Group | Influence (H/M/L) | Interest (H/M/L) | Key Expectations...',
          },
          {
            key: 'survey_privacy_consent',
            label: 'Survey Governance & Privacy Checklist',
            type: 'checklist',
            options: [
              { value: 'consent_clause', label: 'Data Privacy & Informed Consent header included' },
              { value: 'likert_scale', label: '1–5 rating scale prompts structured for prioritization' },
              { value: 'pii_minimized', label: 'Only minimal necessary respondent metadata collected' },
            ],
          },
          {
            key: 'survey_findings',
            label: 'Survey Findings & Quantitative Summary',
            type: 'textarea',
            placeholder: 'Summarize top pain ratings (avg 1–5) and validated user needs...',
          },
        ],
      },
      {
        key: 'p2_ur_fr_mapping',
        phaseNumber: 2,
        code: 'P2.2',
        title: 'UR → FR / NFR Mapping & RDM Sign-off',
        subtitle: 'Translate User Requirements into testable Functional & Non-Functional specs.',
        cheatSheet: {
          summary:
            'Every Functional (FR) and Non-Functional (NFR) requirement should trace back to a real User Requirement (UR).',
          keyConcepts: [
            'User Requirements (UR1, UR2) state high-level user goals in plain language.',
            'Functional Requirements (FR1.1, FR1.2) specify observable system behaviors.',
            'Non-Functional Requirements (NFR1.1) quantify performance, security, usability, and reliability.',
            'RDM Sign-off freezes the baseline and routes changes through a Change Log.',
          ],
          proTip: 'Make every NFR measurable—replace "fast" with "p95 API latency < 250ms".',
          exampleIds: ['UR1', 'FR1.1', 'FR1.2', 'NFR1.1'],
        },
        fields: [
          {
            key: 'ur_fr_matrix',
            label: 'UR → FR / NFR Mapping Table',
            type: 'textarea',
            required: true,
            placeholder: 'UR1: User authentication -> FR1.1 Email/OAuth login, NFR1.1 RLS & TLS enforced...',
          },
          {
            key: 'rdm_signoff',
            label: 'RDM Sign-off & Change Log Notes',
            type: 'text',
            placeholder: 'Baseline v1.0 approved by [Name / Date] — Change Log #1...',
          },
        ],
      },
      {
        key: 'p2_analysis_models',
        phaseNumber: 2,
        code: 'P2.3',
        title: 'Analysis Models (Use Case, DFD, Dictionary, State)',
        subtitle: 'Model system actors, data flows, data definitions, and entity states.',
        cheatSheet: {
          summary:
            'Visual and structured analysis models catch ambiguous requirements before architecture and coding begin.',
          keyConcepts: [
            'Use Case naming rule: strictly Verb + Object (e.g., "Create Project", "Log Defect").',
            'Context Diagram (Level 0 DFD) shows external entities; Level 1 DFD decomposes core processes & data stores.',
            'Data Dictionary defines field types, constraints, and allowed values.',
            'State Transition models document valid lifecycle states (e.g., Open → In Progress → Done).',
          ],
          proTip: 'Audit every Use Case bubble to verify it starts with an active verb + singular/plural noun.',
        },
        fields: [
          {
            key: 'analysis_models_checklist',
            label: 'Analysis Model Verification',
            type: 'checklist',
            required: true,
            options: [
              { value: 'use_case_verb_object', label: 'Use Case labels verified as Verb + Object' },
              { value: 'dfd_context_l1', label: 'Context Diagram & Level 1 DFD balanced' },
              { value: 'data_dictionary', label: 'Data Dictionary attributes & constraints documented' },
              { value: 'state_transition', label: 'Key State Transition diagrams defined' },
            ],
          },
          {
            key: 'models_notes',
            label: 'Key Entities, Processes & State Transitions',
            type: 'textarea',
            placeholder: 'List Use Cases (e.g., Authenticate User, Track Progress), DFD processes, and state rules...',
          },
        ],
      },
    ],
  },
  {
    number: 3,
    code: 'P3',
    title: 'Scope & Planning',
    shortTitle: 'Planning',
    description: 'Lock Scope Statement, run Function Point Analysis, and build WBS + Gantt schedule.',
    badgeBg: 'bg-violet-50',
    badgeText: 'text-violet-700',
    badgeBorder: 'border-violet-200',
    dotColor: 'bg-violet-500',
    steps: [
      {
        key: 'p3_scope_statement',
        phaseNumber: 3,
        code: 'P3.1',
        title: 'Scope Statement & Acceptance Criteria',
        subtitle: 'Define deliverables, acceptance bars, explicit exclusions, and constraints.',
        cheatSheet: {
          summary:
            'What you explicitly exclude is just as important as what you include—exclusions prevent scope creep.',
          keyConcepts: [
            '5 Pillars: Scope Description, Acceptance Criteria, Deliverables, Exclusions, Constraints.',
            'Acceptance Criteria define objective "Done" conditions for each major deliverable.',
          ],
          proTip: 'Write at least 3 explicit Out-of-Scope exclusions for v1.0 so feature creep has nowhere to hide.',
        },
        fields: [
          {
            key: 'scope_deliverables',
            label: 'Project Scope & Key Deliverables',
            type: 'textarea',
            required: true,
            placeholder: 'Describe in-scope features, tangible deliverables, and acceptance criteria...',
          },
          {
            key: 'scope_exclusions_constraints',
            label: 'Exclusions & Constraints',
            type: 'textarea',
            required: true,
            placeholder: 'Out of Scope: ...\nConstraints (Time, Budget, Tech, Policy): ...',
          },
        ],
      },
      {
        key: 'p3_fpa_effort',
        phaseNumber: 3,
        code: 'P3.2',
        title: 'Function Point Analysis (FPA) & Effort Estimator',
        subtitle: 'Size software complexity using EI, EO, EQ, ILF, and EIF metrics.',
        cheatSheet: {
          summary:
            'Function Point Analysis estimates software size from user-facing functionality rather than raw lines of code.',
          keyConcepts: [
            '5 Transaction/Data Components: External Inputs (EI), External Outputs (EO), External Inquiries (EQ), Internal Logical Files (ILF), External Interface Files (EIF).',
            'Adjusted FP = UFP × (0.65 + 0.01 × TDI) across 14 General System Characteristics.',
            'Convert Adjusted FP to estimated hours / person-months using team productivity velocity.',
          ],
          proTip: 'Use low/average/high complexity weights consistently and validate against historical sprint velocity.',
        },
        fields: [
          {
            key: 'fpa_breakdown',
            label: 'FPA Component Counts & Effort Estimate',
            type: 'textarea',
            required: true,
            placeholder: 'EI: 8 | EO: 5 | EQ: 4 | ILF: 7 | EIF: 2 -> UFP: ... | VAF: ... | Est. Effort: ... hrs',
          },
        ],
      },
      {
        key: 'p3_wbs_gantt',
        phaseNumber: 3,
        code: 'P3.3',
        title: 'WBS, WBS Dictionary & Gantt Schedule',
        subtitle: 'Decompose deliverables into 100%-rule work packages and sequenced milestones.',
        cheatSheet: {
          summary:
            'A Work Breakdown Structure (WBS) follows the 100% Rule: child tasks must account for 100% of the deliverable.',
          keyConcepts: [
            'Organize by Deliverable or SDLC Phase using hierarchical IDs (WBS-1.0, WBS-1.1).',
            'WBS Dictionary defines owner, effort, dependencies, and exit criteria per work package.',
            'Gantt schedule visualizes dependencies, critical path, and milestone dates.',
          ],
          proTip: 'Size leaf work packages using the 8/80 rule—between 8 and 80 hours of effort.',
          exampleIds: ['WBS-1.1', 'WBS-2.3'],
        },
        fields: [
          {
            key: 'wbs_structure',
            label: 'Work Breakdown Structure & Dictionary Highlights',
            type: 'textarea',
            required: true,
            placeholder: 'WBS-1.0 Core Shell\n  WBS-1.1 Auth & RLS (16h)\n  WBS-1.2 Dashboard & Wizard (20h)...',
          },
          {
            key: 'gantt_milestones',
            label: 'Key Milestones & Critical Path Dates',
            type: 'textarea',
            placeholder: 'M1 Schema Freeze | M2 Alpha | M3 UAT | M4 Release...',
          },
        ],
      },
    ],
  },
  {
    number: 4,
    code: 'P4',
    title: 'Software Design',
    shortTitle: 'Design',
    description: 'Architect database (ERD/Normalization), system topology, UI/UX audit, and components.',
    badgeBg: 'bg-cyan-50',
    badgeText: 'text-cyan-700',
    badgeBorder: 'border-cyan-200',
    dotColor: 'bg-cyan-500',
    steps: [
      {
        key: 'p4_data_design',
        phaseNumber: 4,
        code: 'P4.1',
        title: 'Data Design, ERD & Normalization',
        subtitle: 'Model entities, foreign keys, indexes, and 1NF–5NF / BCNF compliance.',
        cheatSheet: {
          summary:
            'Solid data modeling prevents data anomalies, broken cascades, and painful mid-sprint migrations.',
          keyConcepts: [
            '1NF: Atomic columns, no repeating groups. 2NF: No partial dependencies. 3NF: No transitive dependencies.',
            'BCNF / 4NF / 5NF resolve overlapping candidate keys and multi-valued/join anomalies.',
            'Justify RDBMS (ACID, joins, RLS) vs. NoSQL (schemaless/document scale) explicitly.',
          ],
          proTip: 'Always index every foreign key column and enforce RLS policies on user-owned tables.',
        },
        fields: [
          {
            key: 'db_paradigm',
            label: 'Database Choice & Justification',
            type: 'select',
            required: true,
            options: [
              { value: 'rdbms', label: 'RDBMS (PostgreSQL / Supabase — ACID + Relational Integrity)' },
              { value: 'hybrid', label: 'Hybrid (PostgreSQL + JSONB / Document / Vector)' },
              { value: 'nosql', label: 'NoSQL (Document / Key-Value / Graph)' },
            ],
          },
          {
            key: 'normalization_checklist',
            label: 'Normalization & Integrity Checklist',
            type: 'checklist',
            required: true,
            options: [
              { value: '1nf', label: '1NF — Atomic values & primary keys defined' },
              { value: '2nf', label: '2NF — No partial dependency on composite keys' },
              { value: '3nf', label: '3NF — No transitive non-key dependencies' },
              { value: 'bcnf_4nf_5nf', label: 'BCNF / 4NF / 5NF reviewed for multi-valued dependencies' },
              { value: 'fk_indexed', label: 'Foreign keys & RLS predicate columns indexed' },
            ],
          },
          {
            key: 'erd_notes',
            label: 'Core Entities & Relationships',
            type: 'textarea',
            placeholder: 'users 1--* projects 1--* project_steps; projects 1--* requirements...',
          },
        ],
      },
      {
        key: 'p4_architecture',
        phaseNumber: 4,
        code: 'P4.2',
        title: 'Software & System Architecture',
        subtitle: 'Define application layers, runtime boundaries, auth flow, and deployment topology.',
        cheatSheet: {
          summary:
            'Software Architecture structures modules in code; System Architecture maps runtime services, storage, networks, and cloud targets.',
          keyConcepts: [
            'Clearly separate Presentation (UI), Domain/Gating Rules, and Data Access layers.',
            'Document auth boundaries (SSR cookies, middleware/proxy checks, RLS enforcement).',
          ],
          proTip: 'Keep business logic like phase-gating in pure, testable TypeScript modules independent of UI components.',
        },
        fields: [
          {
            key: 'architecture_overview',
            label: 'Architecture Pattern & System Topology',
            type: 'textarea',
            required: true,
            placeholder: 'Next.js App Router (Vercel) -> Supabase Auth/Postgres/Storage with RLS...',
          },
        ],
      },
      {
        key: 'p4_uiux_audit',
        phaseNumber: 4,
        code: 'P4.3',
        title: 'UI/UX Audit (ISO/IEC 25010:2023 & Laws of UX)',
        subtitle: 'Verify usability, cognitive load limits, visual hierarchy, and accessibility.',
        cheatSheet: {
          summary:
            'Great developer tools minimize cognitive friction using time-tested UX laws and ISO interaction quality standards.',
          keyConcepts: [
            "Jakob's Law: Use familiar patterns (left stepper sidebar + top progress bar).",
            "Miller's Law: Chunk dense workflows into bite-sized 5±2 step groups.",
            "Hick's Law & Fitts's Law: Keep primary CTAs prominent and choices focused.",
            'ISO/IEC 25010:2023 Interaction Capability: Learnability, Operability, User Error Protection, Accessibility.',
          ],
          proTip: 'Check keyboard focus rings, color contrast (>= 4.5:1), and clear empty/error states.',
        },
        fields: [
          {
            key: 'ux_audit_checklist',
            label: 'Laws of UX & ISO/IEC 25010:2023 Checks',
            type: 'checklist',
            required: true,
            options: [
              { value: 'jakobs_law', label: "Jakob's Law — Familiar workspace navigation patterns" },
              { value: 'millers_law', label: "Miller's Law — Complex tasks chunked into focused cards" },
              { value: 'error_protection', label: 'ISO User Error Protection — Clear inline validation & confirmations' },
              { value: 'accessibility', label: 'ISO Accessibility — Contrast, semantic HTML & keyboard support' },
            ],
          },
          {
            key: 'uiux_notes',
            label: 'Design System & Wireframe Notes',
            type: 'textarea',
            placeholder: 'Color palette, typography pairing, responsive breakpoints...',
          },
        ],
      },
      {
        key: 'p4_component_design',
        phaseNumber: 4,
        code: 'P4.4',
        title: 'Component-Level Design',
        subtitle: 'Specify design patterns, high cohesion, low coupling, and API contracts.',
        cheatSheet: {
          summary:
            'Component-level design translates architecture boxes into clean interfaces, patterns, and reusable modules.',
          keyConcepts: [
            'Aim for High Cohesion (each module has one clear responsibility) and Low Coupling (minimal cross-module assumptions).',
            'Document applied patterns (Repository, Strategy for Soft vs. Strict Gating, Factory/Builder).',
          ],
          proTip: 'Define TypeScript interfaces at boundaries before implementing components.',
        },
        fields: [
          {
            key: 'component_patterns',
            label: 'Patterns, Cohesion & Interface Contracts',
            type: 'textarea',
            required: true,
            placeholder: 'List key modules, design patterns used, and boundary interfaces...',
          },
        ],
      },
    ],
  },
  {
    number: 5,
    code: 'P5',
    title: 'Implementation',
    shortTitle: 'Build',
    description: 'Execute via Agile hierarchy & Kanban flow with defensive programming and CI/CD.',
    badgeBg: 'bg-emerald-50',
    badgeText: 'text-emerald-700',
    badgeBorder: 'border-emerald-200',
    dotColor: 'bg-emerald-500',
    steps: [
      {
        key: 'p5_agile_board',
        phaseNumber: 5,
        code: 'P5.1',
        title: 'Agile Execution Board & Burndown',
        subtitle: 'Track Initiative → Epic → User Story across Kanban columns and sprint burndown.',
        cheatSheet: {
          summary:
            'Consistent work-item hierarchy keeps daily implementation tied back to Phase 2 requirements and Phase 3 scope.',
          keyConcepts: [
            'Hierarchy: Initiative → Epic → User Story → Task.',
            'Kanban Flow: Open → In Progress → Code Review → Done.',
            'Burndown tracks remaining story points vs. ideal sprint trajectory.',
          ],
          proTip: 'Limit Work In Progress (WIP) in "In Progress" to 2–3 items so stories reach "Done" faster.',
        },
        fields: [
          {
            key: 'sprint_plan',
            label: 'Initiative / Epic / Story Execution Notes',
            type: 'textarea',
            required: true,
            placeholder: 'Sprint 1: Core Shell & Auth | WIP limits | Key blockers & burndown velocity...',
          },
        ],
      },
      {
        key: 'p5_defensive_cicd',
        phaseNumber: 5,
        code: 'P5.2',
        title: 'Defensive Programming & CI/CD Checklist',
        subtitle: 'Enforce git flow, strict typing, input validation, and automated checks.',
        cheatSheet: {
          summary:
            'Defensive coding assumes invalid inputs, network failures, and edge cases will happen in production.',
          keyConcepts: [
            'Git Flow: Protected main, develop base branch, feature/* and fix/* branches.',
            'Validate inputs on both client and server; never expose secret keys to browser bundles.',
            'Automated CI gates: typecheck (tsc), lint, unit tests, and production build.',
          ],
          proTip: 'Run typecheck + lint + build locally before every feature commit.',
        },
        fields: [
          {
            key: 'engineering_guardrails',
            label: 'Defensive Code & CI/CD Guardrails',
            type: 'checklist',
            required: true,
            options: [
              { value: 'git_flow', label: 'Protected main + develop + feature/* branching enforced' },
              { value: 'strict_types', label: 'TypeScript strict check (tsc --noEmit) passes' },
              { value: 'input_validation', label: 'Server-side validation & RLS authorization verified' },
              { value: 'ci_pipeline', label: 'Lint & production build verified automatically' },
            ],
          },
          {
            key: 'cicd_notes',
            label: 'Branching & Deployment Pipeline Notes',
            type: 'textarea',
            placeholder: 'GitHub Actions / Vercel preview deploys / environment secrets management...',
          },
        ],
      },
    ],
  },
  {
    number: 6,
    code: 'P6',
    title: 'QA & Test Engineering',
    shortTitle: 'QA & Testing',
    description: 'Execute Test Cycles, maintain RTM traceability, and triage defects by RPN.',
    badgeBg: 'bg-amber-50',
    badgeText: 'text-amber-700',
    badgeBorder: 'border-amber-200',
    dotColor: 'bg-amber-500',
    steps: [
      {
        key: 'p6_test_plan',
        phaseNumber: 6,
        code: 'P6.1',
        title: 'Test Suites, Test Cases & Test Cycles',
        subtitle: 'Structure test cases across Early Look, Passes, Smoke, Sanity, Regression & UAT.',
        cheatSheet: {
          summary:
            'Organized test suites and repeatable cycles prevent last-minute regressions before release.',
          keyConcepts: [
            'Hierarchy: Test Project → Test Suite → Test Case (TC-001).',
            'Test Cycles: Early Look, 1st Pass, 2nd Pass, Smoke (build health), Sanity (targeted fix), Regression, UAT.',
          ],
          proTip: 'Include negative/edge cases (unauthorized access, empty inputs, network drops) in every suite.',
          exampleIds: ['TC-001', 'TC-002'],
        },
        fields: [
          {
            key: 'test_cycles_completed',
            label: 'Test Cycles Planned / Executed',
            type: 'checklist',
            required: true,
            options: [
              { value: 'early_look', label: 'Early Look & Smoke Testing' },
              { value: 'first_pass', label: '1st Pass Functional Execution' },
              { value: 'second_pass', label: '2nd Pass & Sanity Verification' },
              { value: 'regression', label: 'Full Regression Suite' },
              { value: 'uat', label: 'User Acceptance Testing (UAT)' },
            ],
          },
          {
            key: 'test_cases_summary',
            label: 'Test Suite & Key Test Case Summary',
            type: 'textarea',
            placeholder: 'TC-001 Auth Redirect | TC-002 Strict Gating Lock | Pass Rate: ...',
          },
        ],
      },
      {
        key: 'p6_rtm',
        phaseNumber: 6,
        code: 'P6.2',
        title: 'Requirements Traceability Matrix (RTM)',
        subtitle: 'Verify every UR/FR/NFR is covered by implemented work and passing tests.',
        cheatSheet: {
          summary:
            'An RTM proves zero orphaned requirements and zero untested critical behaviors.',
          keyConcepts: [
            'Map each requirement forward: UR → FR/NFR → WBS Task → Test Case → Defect (if any).',
            'Target 100% test coverage on Critical and High priority requirements before launch.',
          ],
          proTip: 'Highlight any requirement lacking a linked passing test case as a release blocker.',
          exampleIds: ['UR1 -> FR1.1 -> TC-001'],
        },
        fields: [
          {
            key: 'rtm_summary',
            label: 'Traceability Coverage Summary',
            type: 'textarea',
            required: true,
            placeholder: 'UR1 -> FR1.1 -> WBS-1.1 -> TC-001 (Passed)\nCoverage: 100% of Critical FRs verified...',
          },
        ],
      },
      {
        key: 'p6_defects_rpn',
        phaseNumber: 6,
        code: 'P6.3',
        title: 'Defect Tracker & RPN Triage',
        subtitle: 'Prioritize bugs using Risk Priority Number (Severity × Likelihood × Repeatability).',
        cheatSheet: {
          summary:
            'RPN removes guesswork from bug triage by scoring impact, exposure, and reproducibility objectively.',
          keyConcepts: [
            'Formula: RPN = Severity (1–5) × Likelihood (1–5) × Repeatability (1–5), ranging 1 to 125.',
            'Critical RPN (>= 64) or Severity 5 security/data-loss bugs block deployment.',
          ],
          proTip: 'Always link defects back to the failing Test Case ID and Requirement ID.',
          exampleIds: ['DEF-001 (RPN 75)'],
        },
        fields: [
          {
            key: 'defect_triage_log',
            label: 'Defect Log & RPN Assessment',
            type: 'textarea',
            required: true,
            placeholder: 'DEF-001 | Sev: 4 × Lik: 3 × Rep: 5 = RPN 60 | Status: Fixed & Verified...',
          },
        ],
      },
    ],
  },
  {
    number: 7,
    code: 'P7',
    title: 'Deployment & Closure',
    shortTitle: 'Deployment',
    description: 'Select rollout strategy, finalize docs, build 7-slide pitch deck, and log closure.',
    badgeBg: 'bg-rose-50',
    badgeText: 'text-rose-700',
    badgeBorder: 'border-rose-200',
    dotColor: 'bg-rose-500',
    steps: [
      {
        key: 'p7_rollout_docs',
        phaseNumber: 7,
        code: 'P7.1',
        title: 'Rollout Strategy & System/User Documentation',
        subtitle: 'Plan production cutover (Direct, Parallel, Phased) and complete documentation.',
        cheatSheet: {
          summary:
            'Shipping safely requires both a clear cutover/rollback plan and usable docs for operators and end users.',
          keyConcepts: [
            'Direct Cutover: Fast, higher risk. Parallel: Old + new run together. Phased: Canary / cohort rollout.',
            'System Docs: Architecture, env vars, schema runbooks. User Docs: Quickstart, FAQ, troubleshooting.',
          ],
          proTip: 'Always test your database backup/rollback procedure before executing production cutover.',
        },
        fields: [
          {
            key: 'rollout_strategy',
            label: 'Rollout Strategy',
            type: 'select',
            required: true,
            options: [
              { value: 'phased', label: 'Phased / Canary Rollout (Recommended for live users)' },
              { value: 'parallel', label: 'Parallel Run (Legacy + New side by side)' },
              { value: 'direct', label: 'Direct Cutover (Greenfield / Clean launch)' },
            ],
          },
          {
            key: 'documentation_checklist',
            label: 'System & User Documentation Checklist',
            type: 'checklist',
            required: true,
            options: [
              { value: 'env_runbook', label: 'Deployment & environment variable runbook ready' },
              { value: 'system_docs', label: 'System architecture & database schema documented' },
              { value: 'user_guide', label: 'User quickstart / onboarding guide published' },
              { value: 'rollback_plan', label: 'Rollback & smoke verification steps tested' },
            ],
          },
        ],
      },
      {
        key: 'p7_pitch_closure',
        phaseNumber: 7,
        code: 'P7.2',
        title: '7-Slide Pitch Deck & Closure / Postmortem',
        subtitle: 'Synthesize project outcomes into a 7-slide deck and capture lessons learned.',
        cheatSheet: {
          summary:
            'Formal closure turns execution experience into institutional knowledge and stakeholder-ready storytelling.',
          keyConcepts: [
            '7-Slide Deck: 1. Problem, 2. Solution, 3. Target Market/Users, 4. Architecture & Tech, 5. QA & Demo/Traction, 6. Roadmap, 7. Impact & Summary.',
            'Postmortem captures what went well, what slipped, and concrete process improvements.',
          ],
          proTip: 'Keep closure blameless—focus on system/process improvements rather than individuals.',
        },
        fields: [
          {
            key: 'pitch_deck_outline',
            label: '7-Slide Pitch Deck Outline',
            type: 'textarea',
            required: true,
            placeholder: '1. Problem | 2. Solution | 3. Market | 4. Architecture | 5. QA & Metrics | 6. Roadmap | 7. Summary',
          },
          {
            key: 'postmortem_notes',
            label: 'Project Closure & Postmortem Lessons Learned',
            type: 'textarea',
            placeholder: 'What worked well | What to improve | Final stakeholder sign-off...',
          },
        ],
      },
    ],
  },
  {
    number: 8,
    code: 'P8',
    title: 'Maintenance',
    shortTitle: 'Maintenance',
    description: 'Track semantic releases, observability monitors, and v2.0 evolution backlog.',
    badgeBg: 'bg-teal-50',
    badgeText: 'text-teal-700',
    badgeBorder: 'border-teal-200',
    dotColor: 'bg-teal-500',
    steps: [
      {
        key: 'p8_changelog_monitoring',
        phaseNumber: 8,
        code: 'P8.1',
        title: 'Version Changelog & Monitoring Links',
        subtitle: 'Record release history, error tracking, uptime monitors, and SLA targets.',
        cheatSheet: {
          summary:
            'Post-launch reliability depends on observable telemetry and disciplined semantic versioning (MAJOR.MINOR.PATCH).',
          keyConcepts: [
            'Maintain a human-readable CHANGELOG (Added, Changed, Fixed, Security).',
            'Link production health dashboards, log explorers, and error-alerting endpoints.',
          ],
          proTip: 'Pair every hotfix release with a regression test case in Phase 6.',
        },
        fields: [
          {
            key: 'version_changelog',
            label: 'Release Changelog (SemVer)',
            type: 'textarea',
            required: true,
            placeholder: 'v1.0.0 (YYYY-MM-DD): Initial production release...',
          },
          {
            key: 'monitoring_links',
            label: 'Monitoring, Logging & Alerting Links',
            type: 'textarea',
            placeholder: 'Vercel Analytics | Supabase Logs | Uptime Check URL | Alert Channel...',
          },
        ],
      },
      {
        key: 'p8_v2_backlog',
        phaseNumber: 8,
        code: 'P8.2',
        title: 'v2.0 Backlog & Evolution Plan',
        subtitle: 'Prioritize deferred scope, technical debt paydown, and v2.0 roadmap.',
        cheatSheet: {
          summary:
            'Maintenance feeds back into Phase 0–2 as user feedback reveals the next highest-leverage improvements.',
          keyConcepts: [
            'Balance Corrective (bug fixes), Adaptive (OS/API upgrades), Perfective (UX/perf), and Preventive (tech debt) maintenance.',
          ],
          proTip: 'Tag deferred Phase 3 exclusions here so v2.0 scoping starts in minutes.',
        },
        fields: [
          {
            key: 'v2_backlog',
            label: 'v2.0 Feature & Tech Debt Backlog',
            type: 'textarea',
            required: true,
            placeholder: '1. [Perfective] PDF/Markdown full report export\n2. [Adaptive] Upgrade SDK dependencies...',
          },
        ],
      },
    ],
  },
];

export const ALL_STEPS: StepDefinition[] = SDLC_PHASES.flatMap((phase) => phase.steps);

export function getPhaseByNumber(phaseNumber: number): PhaseDefinition | undefined {
  return SDLC_PHASES.find((phase) => phase.number === phaseNumber);
}

export function getStepByKey(stepKey: string): StepDefinition | undefined {
  return ALL_STEPS.find((step) => step.key === stepKey);
}

export function getNextStep(stepKey: string): StepDefinition | undefined {
  const index = ALL_STEPS.findIndex((step) => step.key === stepKey);
  if (index === -1 || index >= ALL_STEPS.length - 1) return undefined;
  return ALL_STEPS[index + 1];
}

export function getPreviousStep(stepKey: string): StepDefinition | undefined {
  const index = ALL_STEPS.findIndex((step) => step.key === stepKey);
  if (index <= 0) return undefined;
  return ALL_STEPS[index - 1];
}

export interface QualityCompassItem {
  id: string;
  label: string;
  description: string;
}

export const QUALITY_ISO_ATTRIBUTES: QualityCompassItem[] = [
  {
    id: 'functional_suitability',
    label: 'Functional Suitability',
    description: 'Features accurately fulfill documented UR/FR requirements without missing edge cases.',
  },
  {
    id: 'performance_efficiency',
    label: 'Performance Efficiency',
    description: 'Queries are indexed, payloads stay lean, and UI responds smoothly under expected load.',
  },
  {
    id: 'compatibility',
    label: 'Compatibility',
    description: 'Clean API contracts, browser compatibility, and interoperable export formats.',
  },
  {
    id: 'interaction_capability',
    label: 'Interaction Capability (Usability)',
    description: 'Clear hierarchy, low cognitive load, accessible controls, and helpful error recovery.',
  },
  {
    id: 'reliability',
    label: 'Reliability',
    description: 'Graceful degradation, persistence integrity, and predictable failure handling.',
  },
  {
    id: 'security',
    label: 'Security',
    description: 'RLS enabled, server-validated auth, least privilege, and zero exposed secrets.',
  },
  {
    id: 'maintainability',
    label: 'Maintainability',
    description: 'Modular architecture, high cohesion, low coupling, and readable documentation.',
  },
  {
    id: 'flexibility',
    label: 'Flexibility (Portability)',
    description: 'Environment-driven configuration and clean separation from vendor lock-in.',
  },
  {
    id: 'safety',
    label: 'Safety',
    description: 'Confirmation guards on destructive actions and protection against data loss.',
  },
];

export const QUALITY_ETHICS_CHECKS: QualityCompassItem[] = [
  {
    id: 'informed_consent',
    label: 'Informed Consent & Transparency',
    description: 'Users clearly understand what data is collected and why before submitting forms/surveys.',
  },
  {
    id: 'data_minimization',
    label: 'Data Minimization',
    description: 'Only essential PII/telemetry is stored; retention and deletion paths are respected.',
  },
  {
    id: 'privacy_by_design',
    label: 'Privacy by Design (RLS & Isolation)',
    description: 'User records are strictly isolated per owner via database-level Row-Level Security.',
  },
  {
    id: 'fairness_accessibility',
    label: 'Fairness & Inclusive Design',
    description: 'No deceptive dark patterns; workflows remain inclusive across devices and abilities.',
  },
];

export interface SeedProjectStepInput {
  project_id: string;
  phase_number: number;
  step_key: string;
  status: StepStatus;
  data_payload: StepDataPayload;
  artifact_url: string | null;
}

export function buildSeedSteps(
  projectId: string,
  initial: {
    tagline?: string;
    problemStatement?: string;
    targetAudience?: string;
    hasLogo?: boolean;
  } = {}
): SeedProjectStepInput[] {
  const hasProblem = Boolean(initial.problemStatement?.trim() && initial.targetAudience?.trim());

  return ALL_STEPS.map((step): SeedProjectStepInput => {
    if (step.key === 'p0_identity') {
      return {
        project_id: projectId,
        phase_number: step.phaseNumber,
        step_key: step.key,
        status: 'completed',
        data_payload: {
          fields: {
            project_summary: initial.tagline?.trim() || 'Initial project workspace created.',
            brand_direction: initial.hasLogo
              ? 'Custom project logo uploaded during Phase 0 setup.'
              : '',
          },
          notes: '',
        },
        artifact_url: null,
      };
    }

    if (step.key === 'p0_problem_audience') {
      return {
        project_id: projectId,
        phase_number: step.phaseNumber,
        step_key: step.key,
        status: hasProblem ? 'completed' : 'not_started',
        data_payload: {
          fields: {
            problem_statement: initial.problemStatement?.trim() || '',
            target_audience: initial.targetAudience?.trim() || '',
          },
          notes: '',
        },
        artifact_url: null,
      };
    }

    return {
      project_id: projectId,
      phase_number: step.phaseNumber,
      step_key: step.key,
      status: 'not_started',
      data_payload: {
        fields: {},
        notes: '',
      },
      artifact_url: null,
    };
  });
}
