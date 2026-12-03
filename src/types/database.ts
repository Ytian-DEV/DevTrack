export type ProjectMode = 'solo' | 'full_se';

export type LifecycleModel = 'agile' | 'waterfall' | 'spiral' | 'v_model';

export type SoftwareCategory = 'generic' | 'customized' | 'product' | 'saas';

export type StepStatus = 'not_started' | 'in_progress' | 'completed' | 'skipped';

export interface QualityCompassState {
  isoAttributes?: Record<string, boolean>;
  ethicsChecks?: Record<string, boolean>;
  notes?: string;
  updatedAt?: string;
}

export interface Project {
  id: string;
  user_id: string;
  name: string;
  tagline: string;
  logo_url: string | null;
  mode: ProjectMode;
  lifecycle_model: LifecycleModel;
  software_category: SoftwareCategory;
  tech_stack: string[];
  quality_compass: QualityCompassState;
  current_phase: number;
  created_at: string;
  updated_at: string;
}

export interface UploadedArtifactMeta {
  url: string;
  storagePath?: string;
  name: string;
  mimeType: string;
  size: number;
  uploadedAt: string;
}

export type DrivingForceType = 'problem' | 'directive' | 'opportunity';

export interface WeightedCriterion {
  id: string;
  name: string;
  weight: number;
  score: number;
}

export interface DrivingForcePayload {
  drivingForce: DrivingForceType | '';
  swot: {
    strengths: string;
    weaknesses: string;
    opportunities: string;
    threats: string;
  };
  criteria: WeightedCriterion[];
}

export type SteepleDimensionKey =
  | 'social'
  | 'technological'
  | 'economic'
  | 'environmental'
  | 'political'
  | 'legal'
  | 'ethical';

export type SteepleStatus = 'favorable' | 'monitor' | 'risk';

export type FeasibilityAreaKey =
  | 'operational'
  | 'technical'
  | 'resource'
  | 'schedule'
  | 'legal'
  | 'economic';

export type FeasibilityStatus = 'feasible' | 'at_risk' | 'not_feasible';

export interface SteepleFeasibilityPayload {
  steeple: Record<
    SteepleDimensionKey,
    {
      notes: string;
      status: SteepleStatus;
    }
  >;
  feasibility: Record<
    FeasibilityAreaKey,
    {
      status: FeasibilityStatus;
      notes: string;
    }
  >;
}

export interface CashFlowItem {
  id: string;
  label: string;
  years: [number, number, number, number, number, number];
}

export interface CostBenefitPayload {
  discountRate: number;
  inflows: CashFlowItem[];
  outflows: CashFlowItem[];
}

export type StakeholderType = 'Client' | 'Customer' | 'End-User' | 'Regulatory';
export type InfluenceLevel = 'High' | 'Medium' | 'Low';

export interface StakeholderEntry {
  id: string;
  nameRole: string;
  type: StakeholderType;
  availability: string;
  influence: InfluenceLevel;
}

export interface SurveyRatingItem {
  id: string;
  feature: string;
  prompt: string;
}

export interface StakeholdersSurveyPayload {
  stakeholders: StakeholderEntry[];
  privacyConsentHeader: string;
  surveyTitle: string;
  ratingItems: SurveyRatingItem[];
}

export interface RdmChecklistPayload {
  completedSteps: string[];
  signOffBy: string;
  signOffDate: string;
  baselineVersion: string;
}

export interface ActorEntry {
  id: string;
  name: string;
  kind: 'Primary' | 'Secondary';
  description: string;
}

export interface UseCaseEntry {
  id: string;
  code: string;
  name: string;
  actor: string;
  summary: string;
}

export interface DataDictionaryEntry {
  id: string;
  fieldName: string;
  dataType: string;
  size: string;
  required: boolean;
  unique: boolean;
  defaultValue: string;
  description: string;
}

export interface AnalysisModelsPayload {
  actors: ActorEntry[];
  useCases: UseCaseEntry[];
  dataDictionary: DataDictionaryEntry[];
}

// Sprint 3 Payloads
export interface ScopeListItem {
  id: string;
  text: string;
}

export interface ScopeStatementPayload {
  description: string;
  acceptanceCriteria: ScopeListItem[];
  deliverables: ScopeListItem[];
  assumptions: string;
  exclusions: string;
  constraints: string;
}

export type FpaComponentKey = 'ei' | 'eo' | 'eq' | 'ilf' | 'eif';
export type FpaComplexity = 'low' | 'average' | 'high';
export type CocomoMode = 'organic' | 'semi_detached' | 'embedded';

export interface FpaRow {
  key: FpaComponentKey;
  optimistic: number;
  likely: number;
  pessimistic: number;
  complexity: FpaComplexity;
}

export interface FpaEstimatorPayload {
  rows: FpaRow[];
  tdi: number;
  hoursPerFp: number;
  cocomoMode: CocomoMode;
  locPerFp: number;
}

export type DatabaseParadigm = 'rdbms' | 'nosql' | 'hybrid';
export type NormalFormKey = '1nf' | '2nf' | '3nf' | 'bcnf' | '4nf' | '5nf';

export interface DataDesignPayload {
  databaseType: DatabaseParadigm;
  normalForms: Record<NormalFormKey, boolean>;
  erdNotes: string;
  denormalizationNotes: string;
}

export interface ArchitectureDesignPayload {
  softwarePattern: string;
  systemArchitecture: string;
  decisionNotes: string;
  tradeOffNotes: string;
}

export interface UiUxAuditPayload {
  checks: Record<string, boolean>;
  notes: string;
}

export interface ComponentDesignPayload {
  patterns: string[];
  cohesionCouplingChecks: string[];
  reviewNotes: string;
}

export interface DefensiveCicdPayload {
  checks: Record<string, boolean>;
  repoUrl: string;
  pipelineNotes: string;
}

// Sprint 4 Payloads
export type TestCycleProgressStatus = 'not_started' | 'in_progress' | 'passed' | 'failed';

export interface TestExecutionCycleEntry {
  key: string;
  label: string;
  description: string;
  status: TestCycleProgressStatus;
  executedDate: string;
  notes: string;
}

export interface TestExecutionPayload {
  cycles: TestExecutionCycleEntry[];
}

export interface DefectMetaPayload {
  zeroDefectsConfirmed?: boolean;
}

export type RolloutStrategyType = 'direct' | 'parallel' | 'phased';

export interface RolloutDocsPayload {
  strategy: RolloutStrategyType;
  tradeOffNotes: string;
  systemDocs: Record<string, boolean>;
  userDocs: Record<string, boolean>;
}

export interface PitchSlide {
  number: number;
  key: string;
  title: string;
  subtitle: string;
  content: string;
}

export interface PitchDeckPayload {
  slides: PitchSlide[];
}

export interface ClosurePostmortemPayload {
  checklist: Record<string, boolean>;
  signOffBy: string;
  signOffDate: string;
  wentWell: string;
  didntGoWell: string;
  keyTakeaways: string;
}

export interface ReleaseEntry {
  id: string;
  version: string;
  releaseDate: string;
  summary: string;
}

export interface MonitoringLinks {
  vercelUrl: string;
  supabaseUrl: string;
  errorTrackingUrl: string;
  uptimeUrl: string;
}

export interface MaintenancePayload {
  releases: ReleaseEntry[];
  monitoring: MonitoringLinks;
}

export type MaintenanceCategory = 'Corrective' | 'Adaptive' | 'Perfective' | 'Preventive';
export type BacklogItemStatus = 'proposed' | 'planned' | 'deferred';

export interface V2BacklogItem {
  id: string;
  code: string;
  title: string;
  category: MaintenanceCategory;
  priority: 'low' | 'medium' | 'high';
  status: BacklogItemStatus;
  notes: string;
}

export interface V2BacklogPayload {
  items: V2BacklogItem[];
}

export interface StepDataPayload {
  fields?: Record<string, string | string[]>;
  notes?: string;
  artifact_name?: string;
  uploaded_artifact?: UploadedArtifactMeta | null;
  drivingForce?: DrivingForcePayload;
  steepleFeasibility?: SteepleFeasibilityPayload;
  costBenefit?: CostBenefitPayload;
  stakeholdersSurvey?: StakeholdersSurveyPayload;
  rdmChecklist?: RdmChecklistPayload;
  analysisModels?: AnalysisModelsPayload;
  scopeStatement?: ScopeStatementPayload;
  fpaEstimator?: FpaEstimatorPayload;
  dataDesign?: DataDesignPayload;
  architectureDesign?: ArchitectureDesignPayload;
  uiUxAudit?: UiUxAuditPayload;
  componentDesign?: ComponentDesignPayload;
  defensiveCicd?: DefensiveCicdPayload;
  testExecution?: TestExecutionPayload;
  defectMeta?: DefectMetaPayload;
  rolloutDocs?: RolloutDocsPayload;
  pitchDeck?: PitchDeckPayload;
  closurePostmortem?: ClosurePostmortemPayload;
  maintenance?: MaintenancePayload;
  v2Backlog?: V2BacklogPayload;
}

export interface ProjectStep {
  id: string;
  project_id: string;
  phase_number: number;
  step_key: string;
  status: StepStatus;
  data_payload: StepDataPayload;
  artifact_url: string | null;
  updated_at: string;
}

export type RequirementType = 'user' | 'functional' | 'non_functional';
export type RequirementPriority = 'low' | 'medium' | 'high' | 'critical';
export type RequirementStatus = 'draft' | 'approved' | 'implemented' | 'verified';

export interface RequirementRow {
  id: string;
  project_id: string;
  req_code: string;
  req_type: RequirementType;
  parent_requirement_id: string | null;
  title: string;
  description: string;
  priority: RequirementPriority;
  status: RequirementStatus;
  created_at: string;
  updated_at: string;
}

export type WbsTaskLevel = 'initiative' | 'epic' | 'story' | 'task' | 'deliverable';
export type KanbanStatus = 'open' | 'in_progress' | 'code_review' | 'done';

export interface WbsTaskRow {
  id: string;
  project_id: string;
  parent_task_id: string | null;
  wbs_code: string;
  task_level: WbsTaskLevel;
  title: string;
  description: string;
  kanban_status: KanbanStatus;
  start_date: string | null;
  end_date: string | null;
  estimated_hours: number | null;
  story_points: number | null;
  assignee?: string;
  progress_pct?: number;
  requirement_id: string | null;
  created_at: string;
  updated_at: string;
}

export type ChangeLogType = 'requirement' | 'scope' | 'design' | 'release' | 'postmortem';

export interface ChangeLogRow {
  id: string;
  project_id: string;
  phase_number: number;
  version: string;
  change_type: ChangeLogType;
  summary: string;
  rationale: string;
  approved_by: string | null;
  created_at: string;
}

export type TestCaseCycle =
  | 'early_look'
  | 'first_pass'
  | 'second_pass'
  | 'regression'
  | 'smoke'
  | 'sanity'
  | 'uat';

export type TestCaseStatus = 'pending' | 'passed' | 'failed' | 'blocked' | 'skipped';

export interface TestCaseStepItem {
  id: string;
  action: string;
  expected: string;
}

export interface TestCaseRow {
  id: string;
  project_id: string;
  requirement_id: string | null;
  test_code: string;
  suite_name: string;
  test_cycle: TestCaseCycle;
  title: string;
  preconditions: string;
  steps: string;
  expected_result: string;
  actual_result: string;
  status: TestCaseStatus;
  created_at: string;
  updated_at: string;
}

export type DefectStatus = 'open' | 'in_progress' | 'fixed' | 'verified' | 'wont_fix';

export interface DefectRow {
  id: string;
  project_id: string;
  test_case_id: string | null;
  requirement_id: string | null;
  defect_code: string;
  title: string;
  description: string;
  severity: number;
  likelihood: number;
  repeatability: number;
  rpn: number;
  status: DefectStatus;
  created_at: string;
  updated_at: string;
}
