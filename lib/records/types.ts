export type ReviewPriority = "immediate" | "priority" | "routine";

export type RiskIndicator = {
  id: string;
  domain: string;
  title: string;
  evidence: string;
  reason: string;
  priority: ReviewPriority;
  action: string;
};

export type AssessmentSuggestion = {
  scaleId: string;
  name: string;
  abbreviation: string;
  population: string;
  domain: string;
  reason: string;
  administration: string;
  aiBoundary: string;
  localization: string;
  officialUrl: string;
};

export type RiskAssessment = {
  catalogName: string;
  catalogVerifiedOn: string;
  status: "human_review_required" | "assessment_suggested" | "no_obvious_signal";
  summary: string;
  indicators: RiskIndicator[];
  suggestedAssessments: AssessmentSuggestion[];
  nonScalePrompts: string[];
  limitations: string[];
};

export type SupervisionSource = {
  id: string;
  title: string;
  authority: string;
  citation: string;
  url?: string;
  contentLevel: "catalog_summary" | "metadata_only" | "full_text_verified" | "teaching_synthesis";
};

export type SupervisionAdvice = {
  answer: string;
  note: string;
  sources: SupervisionSource[];
  mode: "rag" | "local_retrieval" | "catalog_demo" | "emergency_handoff" | "reflection_withheld";
  provider: "deepseek" | "local" | "none";
  highRisk: boolean;
  reflection?: import("@/lib/rag/reflection").AdviceReflection;
  generatedAt: string;
};

export type RecordDraft = {
  caseTitle: string;
  interviewSummary: string;
  clientStatements: string[];
  socialWorkerObservations: string[];
  needs: string[];
  strengthsResources: string[];
  actionsTaken: string[];
  nextPlan: string[];
  itemsToVerify: string[];
  riskReviewRequired: boolean;
  riskAssessment: RiskAssessment;
  supervisionAdvice?: SupervisionAdvice;
};

export type SavedCaseRecord = {
  version: 1;
  id: string;
  folderId: string | null;
  sourceFile: string;
  savedAt: string;
  status: "ai_draft_pending_review";
  draft: RecordDraft;
};

export type UserCaseFolder = {
  version: 1;
  id: string;
  name: string;
  parentId: string | null;
  kind: "community" | "building" | "unit" | "room" | "case";
  createdAt: string;
  closedAt?: string;
};
