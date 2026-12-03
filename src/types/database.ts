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
