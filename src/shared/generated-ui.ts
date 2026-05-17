import type { CodexApprovalRequest, ProjectConfig } from "./contracts";
import type { DevEvent } from "./dev-events";

export type CanvasIntent =
  | "overview"
  | "show_diff"
  | "show_approval"
  | "show_tests"
  | "show_risks"
  | "choose_next_action"
  | "compose_pr";

export type DiffFileSummary = {
  path: string;
  summary: string;
  additions: number;
  deletions: number;
};

export type RiskItem = {
  label: string;
  severity: "low" | "medium" | "high";
  detail: string;
};

export type DisplayInstruction = {
  id: string;
  intent: CanvasIntent;
  reason: string;
  source: "codex_app_server" | "tool_route" | "user_override";
  createdAt: string;
  metadata?: Record<string, unknown>;
};

export type GeneratedDevComponent =
  | {
      type: "OverviewDashboard";
      title: string;
      project: ProjectConfig | null;
      timeline: DevEvent[];
      stats: Array<{ label: string; value: string; tone: "neutral" | "good" | "warn" | "bad" }>;
    }
  | {
      type: "ApprovalFocus";
      title: string;
      approval: CodexApprovalRequest | null;
      queueSize: number;
      risk: "low" | "medium" | "high";
    }
  | {
      type: "DiffInspector";
      title: string;
      files: DiffFileSummary[];
      rawDiff: string | null;
    }
  | {
      type: "TestFailureBoard";
      title: string;
      status: "passed" | "failed" | "not_run";
      summary: string;
      failures: string[];
    }
  | {
      type: "RiskMatrix";
      title: string;
      risks: RiskItem[];
    }
  | {
      type: "NextActionDecision";
      title: string;
      actions: Array<{ label: string; detail: string; intent: CanvasIntent }>;
    }
  | {
      type: "PRSummaryComposer";
      title: string;
      summary: string;
      bullets: string[];
      testStatus: "passed" | "failed" | "not_run";
    };

export type GeneratedDevUI = {
  schemaVersion: 1;
  intent: CanvasIntent;
  title: string;
  spokenSummary: string;
  displayInstruction: DisplayInstruction | null;
  primary: GeneratedDevComponent;
  secondary: GeneratedDevComponent[];
  generatedAt: string;
};
