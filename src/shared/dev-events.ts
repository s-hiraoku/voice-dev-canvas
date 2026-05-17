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
