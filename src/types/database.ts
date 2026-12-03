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

export interface StepDataPayload {
  fields?: Record<string, string | string[]>;
  notes?: string;
  artifact_name?: string;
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
