export interface Resume {
  id: string;
  fileName: string;
  fileUrl: string;
  atsScore: number | null;
  missingSkills: string[];
  grammarIssues: { message: string; suggestion: string }[];
  keywords: string[];
  suggestions: string[];
  views: number;
  createdAt: string;
}

export type ApplicationStage = "APPLIED" | "ASSESSMENT" | "INTERVIEW" | "OFFER" | "REJECTED";

export interface Application {
  id: string;
  companyName: string;
  roleTitle: string;
  stage: ApplicationStage;
  notes?: string | null;
  appliedAt: string;
  updatedAt: string;
}

export type KanbanBoard = Record<ApplicationStage, Application[]>;

export interface MentorMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

export interface DashboardStats {
  applicationsSent: number;
  oaSuccessRate: number;
  interviewRate: number;
  offerRate: number;
  stageBreakdown: Record<ApplicationStage, number>;
  resumeViews: number;
  latestAtsScore: number | null;
  codingStreak: number;
  problemsSolved: number;
  skillsProgress: { targetRole: string; progressPercent: number }[];
}
