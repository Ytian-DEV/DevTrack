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
    title: 'Solo / Indie',
    badge: 'Soft Gating',
    description: 'Flexible flow for solo builds. No hard locks.',
    highlights: [
      'Next Step pointer & progress %',
      'Jump to any phase',
      'Skip steps as N/A',
    ],
  },
  {
    value: 'full_se',
    title: 'Full SE Standard',
    badge: 'Strict Gating',
    description: 'Sequential IEEE / PMBOK / ISO phase locks.',
    highlights: [
      'Phases unlock in order',
      'Inputs or artifacts required per step',
      'Audit-ready documentation',
    ],
  },
];

export const LIFECYCLE_OPTIONS: { value: LifecycleModel; label: string; hint: string }[] = [
  { value: 'agile', label: 'Agile', hint: 'Iterative sprints' },
  { value: 'waterfall', label: 'Waterfall', hint: 'Sequential sign-off' },
  { value: 'spiral', label: 'Spiral', hint: 'Risk-driven cycles' },
  { value: 'v_model', label: 'V-Model', hint: 'Paired verification' },
];

export const CATEGORY_OPTIONS: { value: SoftwareCategory; label: string; hint: string }[] = [
  { value: 'saas', label: 'SaaS', hint: 'Multi-tenant web app' },
  { value: 'product', label: 'Product', hint: 'Packaged software' },
  { value: 'generic', label: 'Generic Software', hint: 'Off-the-shelf tool' },
  { value: 'customized', label: 'Customized', hint: 'Client-specific build' },
];

export const SDLC_PHASES: PhaseDefinition[] = [
  {
    number: 0,
    code: 'P0',
    title: 'Ideation & Branding',
    shortTitle: 'Ideation',
    description: 'Name, problem, audience, and stack.',
    badgeBg: 'bg-[var(--bg-subtle)]',
    badgeText: 'text-[var(--text-primary)]',
    badgeBorder: 'border-[var(--border-default)]',
    dotColor: 'bg-[var(--text-primary)]',
    steps: [
      {
        key: 'p0_identity',
        phaseNumber: 0,
        code: 'P0.1',
        title: 'Project Identity & Stack',
        subtitle: 'Name, category, lifecycle model, and tech stack.',
        cheatSheet: {
          summary: 'Set project boundaries, lifecycle model, and stack before planning.',
          keyConcepts: [
            'Generic vs. Customized determines client sign-off needs.',
            'Agile fits changing scopes; Waterfall/V-Model fit fixed specs.',
          ],
          proTip: 'Start with a lean stack and proven tools.',
        },
        fields: [
          {
            key: 'project_summary',
            label: 'Elevator Pitch',
            type: 'textarea',
            required: true,
            placeholder: 'What the software does and why...',
          },
          {
            key: 'brand_direction',
            label: 'Brand Style',
            type: 'text',
            placeholder: 'e.g., Minimal, docs-first',
          },
        ],
      },
      {
        key: 'p0_problem_audience',
        phaseNumber: 0,
        code: 'P0.2',
        title: 'Problem & Audience',
        subtitle: 'Core pain point and primary users.',
        cheatSheet: {
          summary: 'Define the broken workflow before jumping to features.',
          keyConcepts: [
            'Who / Pain / Impact: who has the problem and what it costs.',
            'Separate primary users from secondary stakeholders.',
          ],
          proTip: 'Describe the problem without naming your solution yet.',
        },
        fields: [
          {
            key: 'problem_statement',
            label: 'Problem',
            type: 'textarea',
            required: true,
            placeholder: 'Core problem and current workarounds...',
          },
          {
            key: 'target_audience',
            label: 'Target Audience',
            type: 'textarea',
            required: true,
            placeholder: 'Primary users and teams...',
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
    description: 'Driving force, SWOT, STEEPLE, feasibility, and NPV.',
    badgeBg: 'bg-[var(--bg-subtle)]',
    badgeText: 'text-[var(--text-primary)]',
    badgeBorder: 'border-[var(--border-default)]',
    dotColor: 'bg-[var(--text-primary)]',
    steps: [
      {
        key: 'p1_driving_force',
        phaseNumber: 1,
        code: 'P1.1',
        title: 'Driving Force & SWOT',
        subtitle: 'Motivation, 4-quadrant SWOT, and weighted scoring.',
        cheatSheet: {
          summary: 'Justify why the project is worth building.',
          keyConcepts: [
            'Driving Force: Problem, Directive, or Opportunity.',
            'SWOT: internal Strengths/Weaknesses, external Opportunities/Threats.',
            'Weighted Scoring: criteria weights summing to 100%.',
          ],
          proTip: 'Keep weights totaling 100% for a clean 0–100 score.',
        },
        fields: [],
      },
      {
        key: 'p1_steeple',
        phaseNumber: 1,
        code: 'P1.2',
        title: 'STEEPLE & Feasibility',
        subtitle: '7 macro factors and 6 feasibility checks.',
        cheatSheet: {
          summary: 'Check non-technical risks and delivery viability early.',
          keyConcepts: [
            'STEEPLE: Social, Technological, Economic, Environmental, Political, Legal, Ethical.',
            '6 Areas: Operational, Technical, Resource, Schedule, Legal, Economic.',
          ],
          proTip: 'Turn any Risk item into a constraint or mitigation in P2–P3.',
        },
        fields: [],
      },
      {
        key: 'p1_feasibility',
        phaseNumber: 1,
        code: 'P1.3',
        title: '5-Year Cost-Benefit',
        subtitle: 'Cash inflows/outflows, NCF, Payback, and NPV.',
        cheatSheet: {
          summary: 'Check if 5-year benefits recover upfront and ongoing costs.',
          keyConcepts: [
            'NCF = Total Inflows − Total Outflows.',
            'Payback = n + |a| / b.',
            'NPV = Σ NCF / (1 + r)^t; NPV > 0 is viable.',
          ],
          proTip: 'Include Year 0 build costs and Years 1–5 hosting/API costs.',
        },
        fields: [],
      },
    ],
  },
  {
    number: 2,
    code: 'P2',
    title: 'Requirements & Analysis',
    shortTitle: 'Requirements',
    description: 'Stakeholders, UR → FR/NFR, RDM, and models.',
    badgeBg: 'bg-[var(--bg-subtle)]',
    badgeText: 'text-[var(--text-primary)]',
    badgeBorder: 'border-[var(--border-default)]',
    dotColor: 'bg-[var(--text-primary)]',
    steps: [
      {
        key: 'p2_stakeholders_survey',
        phaseNumber: 2,
        code: 'P2.1',
        title: 'Stakeholders & Survey',
        subtitle: 'Stakeholder registry and 1–5 priority survey.',
        cheatSheet: {
          summary: 'Identify everyone impacted before writing requirements.',
          keyConcepts: [
            'Tag Type, Availability, and Influence.',
            'Include a Data Privacy notice at the top of surveys.',
            'Use 1–5 Likert ratings for feature priority.',
          ],
          proTip: 'Copy the Markdown survey into Google Forms or Notion.',
        },
        fields: [],
      },
      {
        key: 'p2_ur_fr_mapping',
        phaseNumber: 2,
        code: 'P2.2',
        title: 'UR → FR / NFR Mapping',
        subtitle: 'User, Functional, and Non-Functional requirements.',
        cheatSheet: {
          summary: 'Trace every system requirement back to a user goal.',
          keyConcepts: [
            'UR (UR1): high-level user goal.',
            'FR (FR 1.1): observable system behavior.',
            'NFR (NFR 1): measurable performance, security, or UX rule.',
          ],
          proTip: 'Make NFRs measurable (e.g. "p95 < 250ms", not "fast").',
          exampleIds: ['UR1', 'FR 1.1', 'NFR 1'],
        },
        fields: [],
      },
      {
        key: 'p2_rdm_changelog',
        phaseNumber: 2,
        code: 'P2.3',
        title: 'RDM & Change Log',
        subtitle: '6-step RDM baseline and requirement changes.',
        cheatSheet: {
          summary: 'Sign off the requirements baseline and log any later edits.',
          keyConcepts: [
            '6 RDM Steps: Stakeholders → Requirements → Check → Document → Sign-Off → Changes.',
            'Log Editor, Section, Version, and Rationale per change.',
          ],
          proTip: 'Sign off v1.0 once core UR → FR links are reviewed.',
          exampleIds: ['RDM v1.0', 'CHG-01'],
        },
        fields: [],
      },
      {
        key: 'p2_analysis_models',
        phaseNumber: 2,
        code: 'P2.4',
        title: 'Analysis Models',
        subtitle: 'Actors, Verb + Object use cases, and Data Dictionary.',
        cheatSheet: {
          summary: 'Clarify system behavior and data types before designing tables.',
          keyConcepts: [
            'Use Case rule: Verb + Object (e.g., "Create Project").',
            'Data Dictionary: Type, Size, Required, Unique, Default.',
          ],
          proTip: 'Keep use case names 2–5 words starting with an action verb.',
          exampleIds: ['UC-01', 'Verb + Object'],
        },
        fields: [],
      },
    ],
  },
  {
    number: 3,
    code: 'P3',
    title: 'Scope & Planning',
    shortTitle: 'Planning',
    description: 'Scope, Function Points, and WBS/Gantt.',
    badgeBg: 'bg-[var(--bg-subtle)]',
    badgeText: 'text-[var(--text-primary)]',
    badgeBorder: 'border-[var(--border-default)]',
    dotColor: 'bg-[var(--text-primary)]',
    steps: [
      {
        key: 'p3_scope_statement',
        phaseNumber: 3,
        code: 'P3.1',
        title: 'Scope Statement',
        subtitle: 'Boundaries, criteria, deliverables, and exclusions.',
        cheatSheet: {
          summary: 'Define what is out of scope to stop feature creep.',
          keyConcepts: [
            'Cover Description, Acceptance Criteria, Deliverables, Exclusions, Constraints.',
            'Acceptance Criteria state objective done conditions.',
          ],
          proTip: 'List at least 3 explicit v1.0 exclusions.',
        },
        fields: [],
      },
      {
        key: 'p3_fpa_effort',
        phaseNumber: 3,
        code: 'P3.2',
        title: 'FPA & Effort',
        subtitle: 'Size complexity via EI, EO, EQ, ILF, EIF, and COCOMO.',
        cheatSheet: {
          summary: 'Estimate effort from functional size instead of raw LOC.',
          keyConcepts: [
            '5 Types: EI, EO, EQ, ILF, EIF.',
            'PERT = (O + 4M + P) / 6; Adjusted FP = UFP × (0.65 + 0.01 × TDI).',
            'COCOMO: E = a × (KLOC^b) Person-Months.',
          ],
          proTip: 'Use consistent complexity ratings across features.',
        },
        fields: [],
      },
      {
        key: 'p3_wbs_gantt',
        phaseNumber: 3,
        code: 'P3.3',
        title: 'WBS & Gantt',
        subtitle: 'Hierarchical tasks and timeline schedule.',
        cheatSheet: {
          summary: 'Break deliverables into tracked tasks (100% Rule).',
          keyConcepts: [
            'Use hierarchical codes (1, 1.1, 1.2).',
            'Set owner, start/end dates, and % progress.',
          ],
          proTip: 'Keep leaf tasks between 8 and 80 hours of work.',
          exampleIds: ['1.1', '1.2', '2.1'],
        },
        fields: [],
      },
    ],
  },
  {
    number: 4,
    code: 'P4',
    title: 'Software Design',
    shortTitle: 'Design',
    description: 'Database, architecture, UI/UX audit, and components.',
    badgeBg: 'bg-[var(--bg-subtle)]',
    badgeText: 'text-[var(--text-primary)]',
    badgeBorder: 'border-[var(--border-default)]',
    dotColor: 'bg-[var(--text-primary)]',
    steps: [
      {
        key: 'p4_data_design',
        phaseNumber: 4,
        code: 'P4.1',
        title: 'Data Design',
        subtitle: 'Database choice and 1NF–5NF / BCNF checks.',
        cheatSheet: {
          summary: 'Prevent data anomalies and messy migrations early.',
          keyConcepts: [
            '1NF: atomic values. 2NF: no partial keys. 3NF: no transitive deps.',
            'BCNF / 4NF / 5NF handle overlapping keys and multi-valued deps.',
          ],
          proTip: 'Index foreign keys and enable RLS on user tables.',
        },
        fields: [],
      },
      {
        key: 'p4_architecture',
        phaseNumber: 4,
        code: 'P4.2',
        title: 'Architecture',
        subtitle: 'Software patterns and system topology.',
        cheatSheet: {
          summary: 'Map code layers and runtime infrastructure.',
          keyConcepts: [
            'Software: Layered, Modular Monolith, Microservices, Event-Driven, Pipe & Filter.',
            'System: Web System, Client-Server, N-Tier, Distributed.',
          ],
          proTip: 'Default to a Modular Monolith unless scale requires split services.',
        },
        fields: [],
      },
      {
        key: 'p4_uiux_audit',
        phaseNumber: 4,
        code: 'P4.3',
        title: 'UI/UX Audit',
        subtitle: 'ISO 25010 and Laws of UX checklist.',
        cheatSheet: {
          summary: 'Check usability, contrast, and error protection.',
          keyConcepts: [
            "Laws: Jakob's, Hick's, Miller's, Fitts's, Murphy's, Affordances.",
            'ISO 25010: Usability, Accessibility, Aesthetics, Error Protection.',
          ],
          proTip: 'Verify keyboard focus, >= 4.5:1 contrast, and empty states.',
        },
        fields: [],
      },
      {
        key: 'p4_component_design',
        phaseNumber: 4,
        code: 'P4.4',
        title: 'Component Design',
        subtitle: 'GoF patterns and cohesion/coupling review.',
        cheatSheet: {
          summary: 'Keep modules focused with clean interfaces.',
          keyConcepts: [
            'High Cohesion: one clear responsibility per module.',
            'Low Coupling: narrow props and typed boundaries.',
          ],
          proTip: 'Define TypeScript interfaces before writing component bodies.',
        },
        fields: [],
      },
    ],
  },
  {
    number: 5,
    code: 'P5',
    title: 'Implementation',
    shortTitle: 'Build',
    description: 'Kanban board, burndown, defensive code, and CI/CD.',
    badgeBg: 'bg-[var(--bg-subtle)]',
    badgeText: 'text-[var(--text-primary)]',
    badgeBorder: 'border-[var(--border-default)]',
    dotColor: 'bg-[var(--text-primary)]',
    steps: [
      {
        key: 'p5_agile_board',
        phaseNumber: 5,
        code: 'P5.1',
        title: 'Kanban & Burndown',
        subtitle: 'Track stories across columns and story point burndown.',
        cheatSheet: {
          summary: 'Keep sprint work tied to WBS tasks and story points.',
          keyConcepts: [
            'User Story: "As a <user>, I want <goal> so that <reason>".',
            'Flow: Open → In Progress → Code Review → Done.',
          ],
          proTip: 'Cap In Progress to 2–3 items at a time.',
        },
        fields: [],
      },
      {
        key: 'p5_defensive_cicd',
        phaseNumber: 5,
        code: 'P5.2',
        title: 'Defensive Code & CI/CD',
        subtitle: 'Type checks, validation, assertions, Git Flow, and CI.',
        cheatSheet: {
          summary: 'Guard boundaries against bad input and failed requests.',
          keyConcepts: [
            'Check types, input validation, assertions, encoding, and error recovery.',
            'Use Git Flow (main, develop, feature/*) and CI gates.',
          ],
          proTip: 'Run tsc, lint, and build before committing.',
        },
        fields: [],
      },
    ],
  },
  {
    number: 6,
    code: 'P6',
    title: 'QA & Testing',
    shortTitle: 'QA & Testing',
    description: 'Test cases, RTM, test cycles, and RPN bugs.',
    badgeBg: 'bg-[var(--bg-subtle)]',
    badgeText: 'text-[var(--text-primary)]',
    badgeBorder: 'border-[var(--border-default)]',
    dotColor: 'bg-[var(--text-primary)]',
    steps: [
      {
        key: 'p6_test_plan',
        phaseNumber: 6,
        code: 'P6.1',
        title: 'Test Cases & RTM',
        subtitle: 'Link test cases to requirements and check coverage.',
        cheatSheet: {
          summary: 'Verify every Functional Requirement with linked tests.',
          keyConcepts: [
            'Suite → Test Case (TC-001) → Action & Expected Result.',
            'Link each case to an FR to compute RTM coverage.',
          ],
          proTip: 'Add negative and edge-case tests for every suite.',
          exampleIds: ['TC-001', 'FR 1.1'],
        },
        fields: [],
      },
      {
        key: 'p6_rtm',
        phaseNumber: 6,
        code: 'P6.2',
        title: 'Test Cycles',
        subtitle: 'Early Look, Pass 1/2, Smoke, Sanity, Regression, and UAT.',
        cheatSheet: {
          summary: 'Run structured passes before production release.',
          keyConcepts: [
            'Smoke checks build health; 1st/2nd Pass check full parity.',
            'Sanity checks bug fixes; Regression checks old flows; UAT signs off.',
          ],
          proTip: 'Run Smoke + Sanity after fixing high-RPN bugs.',
        },
        fields: [],
      },
      {
        key: 'p6_defects_rpn',
        phaseNumber: 6,
        code: 'P6.3',
        title: 'Defects & RPN',
        subtitle: 'Triage bugs by RPN (Severity × Likelihood × Repeatability).',
        cheatSheet: {
          summary: 'Prioritize bugs objectively on a 1–1,000 RPN scale.',
          keyConcepts: [
            'RPN = Severity (1–10) × Likelihood (1–10) × Repeatability (1–10).',
            'Critical RPN (>= 300) blocks release.',
          ],
          proTip: 'Link bugs to the failing test case for faster re-testing.',
          exampleIds: ['BUG-001', 'RPN'],
        },
        fields: [],
      },
    ],
  },
  {
    number: 7,
    code: 'P7',
    title: 'Deployment & Closure',
    shortTitle: 'Deployment',
    description: 'Rollout plan, docs, pitch deck, and closure.',
    badgeBg: 'bg-[var(--bg-subtle)]',
    badgeText: 'text-[var(--text-primary)]',
    badgeBorder: 'border-[var(--border-default)]',
    dotColor: 'bg-[var(--text-primary)]',
    steps: [
      {
        key: 'p7_rollout_docs',
        phaseNumber: 7,
        code: 'P7.1',
        title: 'Rollout & Docs',
        subtitle: 'Direct, Parallel, or Phased rollout and docs.',
        cheatSheet: {
          summary: 'Pair a rollout plan with system and user docs.',
          keyConcepts: [
            'Direct: instant cutover. Parallel: both run. Phased: gradual.',
            'Cover architecture/API/DB (System) and setup/guides (User).',
          ],
          proTip: 'Test database backup and rollback before cutover.',
        },
        fields: [],
      },
      {
        key: 'p7_pitch_closure',
        phaseNumber: 7,
        code: 'P7.2',
        title: '7-Slide Pitch Deck',
        subtitle: '7-slide demo and stakeholder deck.',
        cheatSheet: {
          summary: 'Summarize problem, solution, market, and ask in 7 slides.',
          keyConcepts: [
            'Slides: 1. Name, 2. Problem, 3. Solution, 4. Market, 5. Business Model, 6. Team, 7. CTA.',
          ],
          proTip: 'Use Preview Slides to rehearse under 5 minutes.',
        },
        fields: [],
      },
      {
        key: 'p7_closure',
        phaseNumber: 7,
        code: 'P7.3',
        title: 'Closure & Postmortem',
        subtitle: 'Handoff checklist and lessons learned.',
        cheatSheet: {
          summary: 'Sign off deliverables and document lessons learned.',
          keyConcepts: [
            'Finalize Deliverables, Archive Docs, Communicate Closure, Release Resources.',
            'Capture What Went Well, What Didn’t, and Takeaways.',
          ],
          proTip: 'Focus postmortems on process and tooling, not blame.',
        },
        fields: [],
      },
    ],
  },
  {
    number: 8,
    code: 'P8',
    title: 'Maintenance',
    shortTitle: 'Maintenance',
    description: 'Releases, monitoring, and v2.0 backlog.',
    badgeBg: 'bg-[var(--bg-subtle)]',
    badgeText: 'text-[var(--text-primary)]',
    badgeBorder: 'border-[var(--border-default)]',
    dotColor: 'bg-[var(--text-primary)]',
    steps: [
      {
        key: 'p8_changelog_monitoring',
        phaseNumber: 8,
        code: 'P8.1',
        title: 'Changelog & Monitoring',
        subtitle: 'SemVer releases and production monitoring links.',
        cheatSheet: {
          summary: 'Track post-launch releases and observability dashboards.',
          keyConcepts: [
            'Log SemVer releases (Added, Changed, Fixed, Security).',
            'Link hosting, database, error tracking, and uptime pages.',
          ],
          proTip: 'Add a Phase 6 regression test for every hotfix.',
        },
        fields: [],
      },
      {
        key: 'p8_v2_backlog',
        phaseNumber: 8,
        code: 'P8.2',
        title: 'v2.0 Backlog',
        subtitle: 'Corrective, Adaptive, Perfective, and Preventive items.',
        cheatSheet: {
          summary: 'Prioritize post-launch fixes and v2.0 features.',
          keyConcepts: [
            'Types: Corrective (bugs), Adaptive (upgrades), Perfective (UX/perf), Preventive (tech debt).',
          ],
          proTip: 'Move Phase 3 exclusions here for v2.0 scoping.',
        },
        fields: [],
      },
    ],
  },
];

export function getLifecycleLabel(model: LifecycleModel): string {
  switch (model) {
    case 'agile':
      return 'Agile';
    case 'waterfall':
      return 'Waterfall';
    case 'spiral':
      return 'Spiral';
    case 'v_model':
      return 'V-Model';
  }
}

export function getCategoryLabel(category: SoftwareCategory): string {
  return (
    CATEGORY_OPTIONS.find((opt) => opt.value === category)?.label ?? category
  );
}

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
    description: 'Features fulfill UR/FR requirements and edge cases.',
  },
  {
    id: 'performance_efficiency',
    label: 'Performance Efficiency',
    description: 'Indexed queries, lean payloads, fast UI.',
  },
  {
    id: 'compatibility',
    label: 'Compatibility',
    description: 'Clean APIs, browser support, standard exports.',
  },
  {
    id: 'interaction_capability',
    label: 'Usability',
    description: 'Clear hierarchy, accessible controls, simple recovery.',
  },
  {
    id: 'reliability',
    label: 'Reliability',
    description: 'Predictable errors and persistent state.',
  },
  {
    id: 'security',
    label: 'Security',
    description: 'RLS enabled, auth checked, no exposed secrets.',
  },
  {
    id: 'maintainability',
    label: 'Maintainability',
    description: 'Modular code, low coupling, clear docs.',
  },
  {
    id: 'flexibility',
    label: 'Portability',
    description: 'Env-driven config without vendor lock-in.',
  },
  {
    id: 'safety',
    label: 'Safety',
    description: 'Confirm guards on destructive actions.',
  },
];

export const QUALITY_ETHICS_CHECKS: QualityCompassItem[] = [
  {
    id: 'informed_consent',
    label: 'Informed Consent',
    description: 'Explain what data is collected and why.',
  },
  {
    id: 'data_minimization',
    label: 'Data Minimization',
    description: 'Store only required PII; support deletion.',
  },
  {
    id: 'privacy_by_design',
    label: 'Privacy by Design',
    description: 'Isolate user records with database RLS.',
  },
  {
    id: 'fairness_accessibility',
    label: 'Inclusive Design',
    description: 'No dark patterns; accessible across devices.',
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
            project_summary: initial.tagline?.trim() || 'Project created.',
            brand_direction: initial.hasLogo
              ? 'Logo uploaded.'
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
