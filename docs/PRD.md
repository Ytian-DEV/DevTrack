# DevTrack — Product Requirements Document (PRD)

**Version:** 1.0  
**Status:** Active — Sprint 1  
**Target Stack:** Next.js (App Router) + TypeScript + Tailwind CSS + `shadcn/ui` + Supabase (PostgreSQL, Auth, Storage) + Vercel  

---

## 1. Product Overview & Problem Statement

### 1.1 Vision
**DevTrack** is a guided, phase-gated Software Development Life Cycle (SDLC) web application built so solo developers, engineering teams, and computer science students never lose track of what comes next in a software project.

### 1.2 Problem Statement
Software projects—whether indie side projects, university capstones, or enterprise initiatives—frequently fail or stall due to skipped engineering fundamentals: unclear problem framing, untracked requirements, unestimated scope, ad-hoc testing, or missing deployment checklists. Existing tools are either too rigid (enterprise ALM suites) or completely unstructured (blank Kanban boards or scattered docs) with zero built-in Software Engineering (SE) guidance.

### 1.3 Target Personas
1. **Solo / Indie Developers:** Need lightweight structure, quick skipping of irrelevant enterprise ceremony, and clear "Next Step" momentum without losing engineering discipline.
2. **Engineering Teams:** Need shared traceability across requirements, WBS tasks, test cases, defects, and release checklists.
3. **CS / Software Engineering Students:** Need strict academic/industry-standard gating (IEEE / PMBOK / ISO), built-in SE Cheat Sheets, and calculation helpers (NPV, FPA, RPN, Normalization) to produce audit-ready deliverables.

---

## 2. Design System ("Clean Workspace" — Notion Style)

| Token / Rule | Specification |
| --- | --- |
| **Theme** | Bright, airy light mode (`#FFFFFF` canvas, `#F7F7F5` sidebar & secondary surfaces, `#E5E5E3` subtle borders, `#1F1F1F` crisp dark text, `#6B6B68` muted text). |
| **Typography** | Clean sans-serif (`Inter`) for prose and UI; monospace (`JetBrains Mono`) for requirement, task, and test identifiers (`UR1`, `FR1.1`, `WBS-1.2`, `TC-001`, `DEF-004`). |
| **Phase Pills** | Subtle, color-coded pill badges distinguishing Phases 0 through 8 (`P0`–`P8`) without overwhelming the neutral workspace. |
| **UX Principles** | **Jakob's Law:** Familiar left-hand phase stepper sidebar + top overall progress bar. **Miller's Law:** Complex SDLC phases are chunked into 2–4 focused, bite-sized step cards. |

---

## 3. Core Architecture & Gating Rules

Every DevTrack project selects one of two workflow modes at creation:

1. **Solo / Indie Mode (`solo` — Soft Gating)**
   - Phases 0–8 are ordered sequentially with a clear **"Next Step"** indicator and overall completion percentage.
   - All phases remain unlocked so users can jump ahead or revisit earlier steps freely.
   - Any step can be marked as `Skipped / N/A` (`skipped`), which counts toward progress.

2. **Full SE Standard Mode (`full_se` — Strict Gating)**
   - Enforces complete academic/enterprise workflow discipline (IEEE / PMBOK / ISO).
   - Phase $N$ remains **locked** until every step in Phase $N-1$ is marked `Completed`.
   - Marking a step `Completed` (or using **Save & Continue to Next Step**) requires either filling all required fields in the step card **or** attaching an Artifact URL / uploaded deliverable.
   - `Skipped / N/A` is disabled in Strict Gating mode.

---

## 4. The 9-Phase Guided SDLC Workflow (Full Blueprint)

Every step card inside `/projects/[id]` presents:
1. **Collapsible Built-in SE Cheat Sheet** (concise concepts, ID conventions, and practical tips)
2. **Interactive Form / Checklist** (auto-saving JSONB `data_payload`)
3. **Artifact Link / File Upload** (URL or Supabase Storage upload to `project-assets`)

### Phase 0 — Ideation & Branding (`P0`)
- **`P0.1` Project Identity & Tech Stack:** Project Name, Tagline, Logo upload, Software Category (`Generic`, `Customized`, `Product`, `SaaS`), Lifecycle Model (`Agile`, `Waterfall`, `Spiral`, `V-Model`), and Tech Stack picker.
- **`P0.2` Problem Statement & Target Audience:** Crisp problem framing, primary users/personas, and core value proposition.

### Phase 1 — Initiation & Feasibility (`P1`)
- **`P1.1` Driving Force, SWOT & Weighted Scoring:** Driving Force (`Problem`, `Directive`, `Opportunity`), SWOT matrix, and Weighted Scoring rationale.
- **`P1.2` 7-Point STEEPLE Analysis:** Social, Technological, Economic, Environmental, Political, Legal, and Ethical factors.
- **`P1.3` 6-Area Feasibility & 5-Year Cost-Benefit (NPV):** Operational, Technical, Resource, Schedule, Legal, and Economic feasibility plus 5-year Net Cash Flow, Payback Period, and NPV summary.

### Phase 2 — Requirements & Analysis (`P2`)
- **`P2.1` Stakeholder Registry & Privacy-Aware Survey:** Stakeholder matrix and Survey Questionnaire template (with Data Privacy consent & 1–5 rating prompts).
- **`P2.2` UR → FR / NFR Mapping & RDM Sign-off:** Interactive User Requirements (`UR1`) → Functional (`FR1.1`) & Non-Functional (`NFR1.1`) mapping, Requirements Definition Matrix sign-off, and Change Log notes.
- **`P2.3` Analysis Models:** Use Case verification (`Verb + Object` naming check), Context / Level 1 DFD notes, Data Dictionary, and State Transition model.

### Phase 3 — Scope & Planning (`P3`)
- **`P3.1` Scope Statement & Acceptance Criteria:** Scope description, acceptance criteria, deliverables, explicit exclusions, and constraints.
- **`P3.2` Function Point Analysis (FPA) & Effort Estimator:** Unadjusted/Adjusted Function Points (EI, EO, EQ, ILF, EIF), Complexity Adjustment Factor, and person-month effort estimate.
- **`P3.3` WBS, WBS Dictionary & Gantt Schedule:** Deliverable/Phase-based Work Breakdown Structure (`WBS-1.1`), WBS Dictionary definitions, and milestone timeline.

### Phase 4 — Software Design (`P4`)
- **`P4.1` Data Design & Normalization:** ERD blueprint, 1NF–5NF / BCNF normalization checklist, and RDBMS vs. NoSQL justification.
- **`P4.2` Software & System Architecture:** Layered/modular software architecture, deployment topology, and API boundaries.
- **`P4.3` UI/UX Audit (ISO/IEC 25010:2023 & Laws of UX):** Usability, accessibility, aesthetics, Jakob's Law, Miller's Law, Hick's Law, and Fitts's Law checks.
- **`P4.4` Component-Level Design:** Design patterns, module cohesion/coupling review, and interface contracts.

### Phase 5 — Implementation (`P5`)
- **`P5.1` Agile Execution Board & Burndown:** Initiative → Epic → User Story breakdown, Kanban workflow (`Open → In Progress → Code Review → Done`), and sprint burndown tracking.
- **`P5.2` Defensive Programming & CI/CD Checklist:** Input validation, error handling, secret hygiene, automated lint/typecheck/build pipelines, and branch protection.

### Phase 6 — QA & Test Engineering (`P6`)
- **`P6.1` Test Suites, Cases & Test Cycles:** Test Project → Test Suite → Test Case (`TC-001`) builder across Early Look, 1st/2nd Pass, Regression, Smoke, Sanity, and UAT cycles.
- **`P6.2` Requirements Traceability Matrix (RTM):** End-to-end linkage across `UR → FR → WBS → TC` ensuring 100% coverage of critical requirements.
- **`P6.3` Defect Tracker & RPN Triage:** Defect logging with auto-calculated Risk Priority Number (`RPN = Severity × Likelihood × Repeatability`, 1–125 scale).

### Phase 7 — Deployment & Closure (`P7`)
- **`P7.1` Rollout Strategy & Documentation:** Cutover strategy (`Direct`, `Parallel`, `Phased`) and System/User documentation checklists.
- **`P7.2` 7-Slide Pitch Deck & Project Closure:** 7-Slide Pitch Deck builder (Problem, Solution, Market, Architecture, Traction/QA, Roadmap, Ask/Summary) and Postmortem log.

### Phase 8 — Maintenance (`P8`)
- **`P8.1` Version Changelog & Monitoring:** Semantic versioning changelog, uptime/observability links, and incident runbooks.
- **`P8.2` v2.0 Backlog & Evolution Plan:** Technical debt backlog, user feedback triage, and v2.0 roadmap.

### Cross-Cutting Guardrail — "Quality in Mind" Compass & Ethics Check
Accessible from a persistent trigger in the workspace sidebar across every phase, covering:
- **ISO/IEC 25010:2023 Quality Characteristics:** Functional Suitability, Performance Efficiency, Compatibility, Interaction Capability (Usability), Reliability, Security, Maintainability, Flexibility, Safety.
- **Ethics & Data Privacy Check:** Informed consent, data minimization, PII encryption/RLS enforcement, algorithmic fairness, and transparency.

---

## 5. Database Architecture (3NF PostgreSQL + RLS)

Normalized schema defined in `supabase/schema.sql`:
- `projects`: Core project metadata, mode, lifecycle, category, `tech_stack` JSONB, `quality_compass` JSONB, and `current_phase`.
- `project_steps`: Guided workflow state per project (`phase_number`, `step_key`, `status`, `data_payload` JSONB, `artifact_url`).
- `requirements`: Hierarchical requirements (`user`, `functional`, `non_functional`) with self-referential `parent_requirement_id`.
- `wbs_tasks`: Hierarchical WBS / Agile items (`initiative`, `epic`, `story`, `task`, `deliverable`) with `kanban_status` and optional `requirement_id` link.
- `test_cases`: Test cases linked to `requirements` with `test_cycle` and execution status.
- `defects`: Defects linked to `test_cases` and `requirements`, including PostgreSQL generated `rpn` column (`severity * likelihood * repeatability`).
- `change_logs`: Audit trail for requirement, scope, design, release, and postmortem changes.
- **Security:** Every table enforces Row-Level Security (`to authenticated`) scoped to project ownership (`(select auth.uid()) = user_id`), with indexes on all foreign key columns and RLS predicates.

---

## 6. 4-Sprint Delivery Roadmap

| Sprint | Scope | Key Deliverables |
| --- | --- | --- |
| **Sprint 1 (Current — MVP v0.1)** | Core Shell & Guided Flow | Git Flow setup, `docs/PRD.md`, `supabase/schema.sql`, Auth (`/login`, `/signup` with Email + GitHub/Google OAuth), `/dashboard`, Phase 0 Creation Wizard (`/projects/new` + Storage logo upload), Guided 9-Phase Workspace (`/projects/[id]`) with Soft/Strict Gating, SE Cheat Sheets, Auto-Save, Artifact Upload, and "Quality in Mind" Compass. |
| **Sprint 2** | Planning, Requirements & Calculators | Dedicated UR → FR/NFR interactive table backed by `requirements`, 5-Year Cost-Benefit / NPV calculator, Function Point Analysis (FPA) calculator, STEEPLE & SWOT structured builders, and `change_logs` viewer. |
| **Sprint 3** | WBS / Gantt & Agile Kanban | Interactive Deliverable/Phase WBS tree + WBS Dictionary backed by `wbs_tasks`, visual Gantt timeline, Drag-and-drop Agile Kanban board (`Open → In Progress → Code Review → Done`), and Sprint Burndown chart. |
| **Sprint 4** | QA / RTM, Defects & Export | Interactive Test Case & Test Cycle runner (`test_cases`), auto-generated Requirements Traceability Matrix (RTM), Defect Tracker with live RPN sorting (`defects`), 7-Slide Pitch Deck exporter, and full Project Markdown / PDF report export. |
