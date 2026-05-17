export type DevEventKind =
  | "task.started"
  | "task.progress"
  | "approval.requested"
  | "diff.updated"
  | "test.completed"
  | "task.completed";

export type DevEvent = {
  id: string;
  kind: DevEventKind;
  title: string;
  detail: string;
  createdAt: string;
  severity?: "info" | "warning" | "danger" | "success";
  metadata?: Record<string, unknown>;
};

export type DevCanvasSection =
  | {
      type: "taskTimeline";
      title: string;
      events: DevEvent[];
    }
  | {
      type: "approvalCard";
      title: string;
      command: string;
      reason: string;
      risk: "low" | "medium" | "high";
    }
  | {
      type: "patchReview";
      title: string;
      files: Array<{
        path: string;
        summary: string;
        additions: number;
        deletions: number;
      }>;
    }
  | {
      type: "testResultPanel";
      title: string;
      status: "passed" | "failed" | "not_run";
      summary: string;
    }
  | {
      type: "nextActionList";
      title: string;
      actions: string[];
    };

export type DevCanvasModel = {
  spokenSummary: string;
  sections: DevCanvasSection[];
};

