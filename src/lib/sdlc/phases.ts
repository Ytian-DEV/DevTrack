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
        title: 'Driving Force & Strategic Fit',
        subtitle: 'Classify project motivation, build a 4-quadrant SWOT Matrix, and score alternatives.',
        cheatSheet: {
          summary:
            'Initiation justifies why this project deserves time and budget compared to alternative investments.',
          keyConcepts: [
            'Driving Force: Resolve a Problem, Conform to a Directive, or Respond to an Opportunity.',
            'SWOT maps internal Strengths/Weaknesses and external Opportunities/Threats.',
            'Weighted Scoring evaluates criteria weights summing to 100% across 0–100 scores.',
          ],
          proTip: 'Aim for criterion weights that total exactly 100% so your Weighted Total represents a clean 0–100 score.',
        },
        fields: [],
      },
      {
        key: 'p1_steeple',
        phaseNumber: 1,
        code: 'P1.2',
        title: 'STEEPLE & 6-Area Feasibility',
        subtitle: 'Assess 7 macro-environmental dimensions and 6 operational/technical feasibility areas.',
        cheatSheet: {
          summary:
            'STEEPLE widens your lens beyond code while 6-Area Feasibility tests whether you can deliver and sustain the system.',
          keyConcepts: [
            'STEEPLE: Social, Technological, Economic, Environmental, Political, Legal, Ethical.',
            '6 Feasibility Areas: Operational, Technical, Resource, Schedule, Legal, Economic.',
          ],
          proTip: 'Any STEEPLE item marked Risk or Feasibility area marked At Risk should become a constraint or mitigation in Phase 2–3.',
        },
        fields: [],
      },
      {
        key: 'p1_feasibility',
        phaseNumber: 1,
        code: 'P1.3',
        title: '5-Year Cost-Benefit Calculator',
        subtitle: 'Model Cash Inflows/Outflows, Net Cash Flow, Payback Period, and NPV.',
        cheatSheet: {
          summary:
            'Economic feasibility validates whether projected inflows recover initial and ongoing costs over a 5-year horizon.',
          keyConcepts: [
            'Net Cash Flow (NCF) = Total Inflows − Total Outflows per year.',
            'Payback Period = n + |a| / b, where n is the last negative cumulative year, |a| its deficit, and b next year NCF.',
            'Net Present Value (NPV) sums discounted Present Values PV = NCF / (1 + r)^t; NPV > 0 signals positive value.',
          ],
          proTip: 'Include Year 0 upfront build/tooling costs and realistic Years 1–5 hosting and API expenses.',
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
        title: 'Stakeholder Registry & Survey Builder',
        subtitle: 'Catalog stakeholders and export a Data Privacy Act compliant 1–5 rating survey.',
        cheatSheet: {
          summary:
            'Missing a key stakeholder guarantees late-stage scope shock. Pair stakeholder mapping with ethical discovery.',
          keyConcepts: [
            'Classify stakeholders by Type (Client, Customer, End-User, Regulatory), Availability, and Influence.',
            'Surveys must begin with an explicit Data Privacy Act Consent notice.',
            'Use 1–5 Likert scales for feature priority ratings so responses aggregate cleanly.',
          ],
          proTip: 'Copy the generated Markdown survey directly into Google Forms, Notion, or GitHub Discussions.',
        },
        fields: [],
      },
      {
        key: 'p2_ur_fr_mapping',
        phaseNumber: 2,
        code: 'P2.2',
        title: 'Interactive UR → FR / NFR Mapping',
        subtitle: 'Create traceable User, Functional, and Non-Functional requirements in Supabase.',
        cheatSheet: {
          summary:
            'Every Functional (FR) and Non-Functional (NFR) requirement should trace back to a real User Requirement (UR).',
          keyConcepts: [
            'User Requirements (UR1, UR2) state high-level user goals in plain language.',
            'Functional Requirements (FR 1.1, FR 1.2) specify observable system behaviors linked to a UR.',
            'Non-Functional Requirements (NFR 1) quantify Performance, Security, Usability, Reliability, Compatibility, and Maintainability.',
          ],
          proTip: 'Make every NFR measurable—replace "fast" with "p95 API latency < 250ms".',
          exampleIds: ['UR1', 'FR 1.1', 'NFR 1'],
        },
        fields: [],
      },
      {
        key: 'p2_rdm_changelog',
        phaseNumber: 2,
        code: 'P2.3',
        title: 'RDM Sign-Off & Change Log',
        subtitle: 'Complete the 6-step RDM baseline checklist and log requirement changes.',
        cheatSheet: {
          summary:
            'Requirements Development Methodology (RDM) establishes a reviewed baseline before scope lock and tracks every change.',
          keyConcepts: [
            '6 RDM Steps: Identify Stakeholders → Determine Requirements → Check Completeness → Document → Review & Sign-Off → Manage Changes.',
            'Log every post-baseline adjustment with Editor Name, Section Changed, and Rationale.',
          ],
          proTip: 'Record baseline v1.0 sign-off once all critical UR → FR mappings are reviewed.',
          exampleIds: ['RDM v1.0', 'CHG-01'],
        },
        fields: [],
      },
      {
        key: 'p2_analysis_models',
        phaseNumber: 2,
        code: 'P2.4',
        title: 'Analysis Models (Use Cases & Data Dictionary)',
        subtitle: 'Define actors, Verb + Object use cases, and a structured Data Dictionary.',
        cheatSheet: {
          summary:
            'Structured analysis models catch ambiguous requirements before database design and coding begin.',
          keyConcepts: [
            'Use Case naming rule: strictly Verb + Object (e.g., "Create Project", "Log Defect") — never start with "User" or "System".',
            'Data Dictionary defines each field’s Data Type, Size, Required/Unique constraints, Default, and Description.',
          ],
          proTip: 'Keep Use Case names 2–5 words starting with an active verb like Create, Update, Verify, or Export.',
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
        title: 'Scope Statement Builder',
        subtitle: 'Define Scope Description, Acceptance Criteria, Deliverables, Exclusions & Constraints.',
        cheatSheet: {
          summary:
            'What you explicitly exclude is just as important as what you include—exclusions prevent scope creep.',
          keyConcepts: [
            '5 Pillars: Scope Description, Acceptance Criteria, Deliverables, Assumptions/Exclusions, Constraints.',
            'Acceptance Criteria define objective "Done" conditions for each major deliverable.',
          ],
          proTip: 'Write at least 3 explicit Out-of-Scope exclusions for v1.0 so feature creep has nowhere to hide.',
        },
        fields: [],
      },
      {
        key: 'p3_fpa_effort',
        phaseNumber: 3,
        code: 'P3.2',
        title: 'Function Point Analysis (FPA) & Effort Estimator',
        subtitle: 'Size software complexity using EI, EO, EQ, ILF, EIF, VAF, and COCOMO effort.',
        cheatSheet: {
          summary:
            'Function Point Analysis estimates software size from user-facing functionality rather than raw lines of code.',
          keyConcepts: [
            '5 Components: External Inputs (EI), External Outputs (EO), External Inquiries (EQ), Internal Logical Files (ILF), External Interface Files (EIF).',
            'PERT Expected Count = (Optimistic + 4 × Likely + Pessimistic) / 6; Adjusted FP = UFP × (0.65 + 0.01 × TDI).',
            'Basic COCOMO Effort: E = a × (KLOC^b) in Person-Months.',
          ],
          proTip: 'Use low/average/high complexity weights consistently and validate against historical sprint velocity.',
        },
        fields: [],
      },
      {
        key: 'p3_wbs_gantt',
        phaseNumber: 3,
        code: 'P3.3',
        title: 'WBS & Interactive Gantt Chart',
        subtitle: 'Decompose deliverables into hierarchical WBS tasks and visualize the Gantt timeline.',
        cheatSheet: {
          summary:
            'A Work Breakdown Structure (WBS) follows the 100% Rule: child tasks must account for 100% of the deliverable.',
          keyConcepts: [
            'Organize by Deliverable or SDLC Phase using hierarchical IDs (1, 1.1, 1.2, 2, 2.1).',
            'Each WBS work package specifies owner/assignee, start & end dates, and % progress.',
            'Visual Gantt timeline surfaces overlaps, milestones, and schedule slippage.',
          ],
          proTip: 'Size leaf work packages using the 8/80 rule—between 8 and 80 hours of effort.',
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
        title: 'Data Design & Normalization Checklist',
        subtitle: 'Select database paradigm, verify 1NF–5NF / BCNF compliance, and document denormalization.',
        cheatSheet: {
          summary:
            'Solid data modeling prevents data anomalies, broken cascades, and painful mid-sprint migrations.',
          keyConcepts: [
            '1NF: Atomic columns, no repeating groups. 2NF: No partial dependencies. 3NF: No transitive dependencies.',
            'BCNF / 4NF / 5NF resolve overlapping candidate keys and multi-valued/join anomalies.',
            'Justify RDBMS (ACID, joins, RLS) vs. NoSQL (schemaless/document scale) or Hybrid.',
          ],
          proTip: 'Always index every foreign key column and enforce RLS policies on user-owned tables.',
        },
        fields: [],
      },
      {
        key: 'p4_architecture',
        phaseNumber: 4,
        code: 'P4.2',
        title: 'Architectural Design Selector',
        subtitle: 'Choose Software & System Architecture patterns and capture architecture decisions.',
        cheatSheet: {
          summary:
            'Software Architecture structures modules in code; System Architecture maps runtime services, storage, networks, and cloud targets.',
          keyConcepts: [
            'Software Patterns: Layered, Modular Monolith, Microservices, Event-Driven, Pipe & Filter.',
            'System Topologies: Web System, Client-Server, N-Tier, Distributed.',
          ],
          proTip: 'Start with a Modular Monolith unless independent team scaling or isolation clearly demands microservices.',
        },
        fields: [],
      },
      {
        key: 'p4_uiux_audit',
        phaseNumber: 4,
        code: 'P4.3',
        title: 'UI/UX Design Audit (ISO 25010 & Laws of UX)',
        subtitle: 'Score usability, accessibility, aesthetics, error protection, and cognitive load laws.',
        cheatSheet: {
          summary:
            'Great developer tools minimize cognitive friction using time-tested UX laws and ISO interaction quality standards.',
          keyConcepts: [
            "Jakob's Law, Hick's Law, Miller's Law, Fitts's Law, Murphy's Law, and Affordances & Signifiers.",
            'ISO/IEC 25010:2023: Usability, Accessibility, Aesthetics, User Error Protection.',
          ],
          proTip: 'Check keyboard focus rings, color contrast (>= 4.5:1), and clear empty/error states.',
        },
        fields: [],
      },
      {
        key: 'p4_component_design',
        phaseNumber: 4,
        code: 'P4.4',
        title: 'Component-Level Design & Patterns',
        subtitle: 'Tag Creational, Structural & Behavioral design patterns and review cohesion/coupling.',
        cheatSheet: {
          summary:
            'Component-level design translates architecture boxes into clean interfaces, patterns, and reusable modules.',
          keyConcepts: [
            'Aim for High Cohesion (each module has one clear responsibility) and Low Coupling (minimal cross-module assumptions).',
            'Tag GoF patterns (Factory, Adapter, Facade, Strategy, Observer) where they genuinely simplify extension.',
          ],
          proTip: 'Define TypeScript interfaces at boundaries before implementing components.',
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
        title: 'Agile Kanban Board & Burndown Chart',
        subtitle: 'Manage User Stories across Kanban columns and track Ideal vs. Actual Story Point burndown.',
        cheatSheet: {
          summary:
            'Consistent work-item hierarchy keeps daily implementation tied back to Phase 2 requirements and Phase 3 WBS.',
          keyConcepts: [
            'User Story format: "As a <user>, I want to <goal> so that <reason>".',
            'Kanban Flow: Open → In Progress → Code Review → Done.',
            'Burndown plots Ideal Remaining Story Points vs. Actual Remaining Points over sprint milestones.',
          ],
          proTip: 'Limit Work In Progress (WIP) in "In Progress" to 2–3 items so stories reach "Done" faster.',
        },
        fields: [],
      },
      {
        key: 'p5_defensive_cicd',
        phaseNumber: 5,
        code: 'P5.2',
        title: 'Defensive Programming & CI/CD Checklist',
        subtitle: 'Enforce Type Checking, RegEx Input Validation, Assertions, Output Encoding, Git Flow & CI/CD.',
        cheatSheet: {
          summary:
            'Defensive coding assumes invalid inputs, network failures, and edge cases will happen in production.',
          keyConcepts: [
            'Verify Type Checking, RegEx Input Validation, Runtime Assertions, Output Encoding, and Error Recovery.',
            'Enforce Git Flow (protected main, develop, feature/*) and automated CI gates (tsc, lint, build).',
          ],
          proTip: 'Run typecheck + lint + build locally before every feature commit.',
        },
        fields: [],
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
        title: 'Test Case Manager & Auto-RTM',
        subtitle: 'Create requirement-linked test cases and review live Requirements Traceability Matrix.',
        cheatSheet: {
          summary:
            'Organized test suites and automated Requirements Traceability ensure every Functional Requirement is verified before release.',
          keyConcepts: [
            'Hierarchy: Test Suite → Test Case (TC-001) → Action & Expected Result steps.',
            'Link each Test Case to a Functional Requirement so RTM Coverage % and Pass Rate % compute automatically.',
          ],
          proTip: 'Include negative/edge cases (unauthorized access, empty inputs, network drops) in every suite.',
          exampleIds: ['TC-001', 'FR 1.1'],
        },
        fields: [],
      },
      {
        key: 'p6_rtm',
        phaseNumber: 6,
        code: 'P6.2',
        title: 'Test Execution & Cycles',
        subtitle: 'Track Early Look, First/Second Pass, Regression, Smoke, Sanity, and UAT (Alpha/Beta).',
        cheatSheet: {
          summary:
            'Structured test cycles catch regressions early and formalize User Acceptance Testing before production launch.',
          keyConcepts: [
            'Early Look & Smoke verify build stability; 1st/2nd Pass validate full feature parity.',
            'Sanity confirms targeted bug fixes; Regression ensures existing flows stay green; UAT gathers Alpha/Beta sign-off.',
          ],
          proTip: 'Run Smoke + Sanity immediately after fixing high-RPN defects before running full Regression.',
        },
        fields: [],
      },
      {
        key: 'p6_defects_rpn',
        phaseNumber: 6,
        code: 'P6.3',
        title: 'Defect Management & RPN Tracker',
        subtitle: 'Log bugs and prioritize by Risk Priority Number (Severity × Likelihood × Repeatability).',
        cheatSheet: {
          summary:
            'RPN removes guesswork from bug triage by scoring impact, exposure, and reproducibility objectively on a 1–10 scale.',
          keyConcepts: [
            'Formula: RPN = Severity (1–10) × Likelihood (1–10) × Repeatability (1–10), ranging 1 to 1,000.',
            'Critical RPN (>= 300) or high-severity security/data-loss bugs block deployment.',
          ],
          proTip: 'Always link defects back to the failing Test Case so regression re-testing is effortless.',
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
        title: 'Rollout Strategy & Documentation',
        subtitle: 'Choose Direct, Parallel, or Phased installation and verify System & User docs.',
        cheatSheet: {
          summary:
            'Shipping safely requires both a clear installation/cutover strategy and complete documentation for operators and users.',
          keyConcepts: [
            'Direct Cutover: Fast, higher risk. Parallel: Old + new run together. Phased: Canary / cohort rollout.',
            'System Docs cover architecture, APIs, DB schema; User Docs cover Out-of-the-Box setup, I/O operations, error handling & training.',
          ],
          proTip: 'Always test your database backup/rollback procedure before executing production cutover.',
        },
        fields: [],
      },
      {
        key: 'p7_pitch_closure',
        phaseNumber: 7,
        code: 'P7.2',
        title: '7-Slide Pitch Deck Builder',
        subtitle: 'Craft and preview a 7-slide stakeholder & demo presentation.',
        cheatSheet: {
          summary:
            'A concise 7-slide narrative distills months of engineering into clear problem, solution, market, and call-to-action slides.',
          keyConcepts: [
            '7 Slides: 1. Project Name & Tagline, 2. Problem, 3. Solution, 4. Market Opportunity, 5. Business Model, 6. Team, 7. Call to Action.',
          ],
          proTip: 'Use "Preview Slides" to rehearse your live demo flow in under 5 minutes.',
        },
        fields: [],
      },
      {
        key: 'p7_closure',
        phaseNumber: 7,
        code: 'P7.3',
        title: 'Project Closure & Postmortem',
        subtitle: 'Complete formal handoff checklist and capture blameless lessons learned.',
        cheatSheet: {
          summary:
            'Formal closure turns execution experience into institutional knowledge and cleanly releases project resources.',
          keyConcepts: [
            '4 Closure Steps: Finalize Deliverables, Archive Documents, Communicate Closure, Release Resources.',
            'Postmortem captures What Went Well, What Didn’t, and Key Takeaways.',
          ],
          proTip: 'Keep postmortems blameless—focus on process and tooling improvements.',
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
        title: 'Post-Launch Changelog & Monitoring',
        subtitle: 'Record semantic version releases and live production observability links.',
        cheatSheet: {
          summary:
            'Post-launch reliability depends on observable telemetry and disciplined semantic versioning (MAJOR.MINOR.PATCH).',
          keyConcepts: [
            'Maintain a human-readable CHANGELOG (Added, Changed, Fixed, Security).',
            'Link production dashboards (Vercel, Supabase, Error Tracking, Uptime checks).',
          ],
          proTip: 'Pair every hotfix release with a regression test case in Phase 6.',
        },
        fields: [],
      },
      {
        key: 'p8_v2_backlog',
        phaseNumber: 8,
        code: 'P8.2',
        title: 'v2.0 Feature & Maintenance Backlog',
        subtitle: 'Prioritize Corrective, Adaptive, Perfective, and Preventive maintenance items.',
        cheatSheet: {
          summary:
            'Maintenance feeds back into Phase 0–2 as user feedback reveals the next highest-leverage improvements.',
          keyConcepts: [
            'Balance Corrective (bug fixes), Adaptive (OS/API upgrades), Perfective (UX/perf), and Preventive (tech debt) maintenance.',
          ],
          proTip: 'Tag deferred Phase 3 exclusions here so v2.0 scoping starts in minutes.',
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
