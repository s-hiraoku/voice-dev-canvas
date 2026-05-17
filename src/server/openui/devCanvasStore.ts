import type { CodexApprovalRequest, ProjectConfig } from "../../shared/contracts.js";
import type { DevEvent } from "../../shared/dev-events.js";
import type { CanvasIntent, GeneratedDevUI } from "../../shared/generated-ui.js";
import { composeGeneratedDevUI } from "../ui-composer/index.js";

type DevEventInput = Omit<DevEvent, "id" | "createdAt">;

const MAX_EVENTS = 100;

export class DevCanvasStore {
  private nextId = 1;
  private readonly events: DevEvent[] = [
    {
      id: "event-0",
      kind: "task.progress",
      title: "Dev Canvas ready",
      detail: "Voice, Codex, approvals, diffs, and tests will be routed through the UI Composer.",
      createdAt: new Date().toISOString(),
      severity: "success"
    }
  ];

  add(input: DevEventInput) {
    const event: DevEvent = {
      ...input,
      id: `event-${this.nextId++}`,
      createdAt: new Date().toISOString()
    };
    this.events.push(event);
    if (this.events.length > MAX_EVENTS) {
      this.events.splice(0, this.events.length - MAX_EVENTS);
    }
    return event;
  }

  list() {
    return [...this.events];
  }

  compose(
    activeProject: ProjectConfig | null,
    approvals: CodexApprovalRequest[] = [],
    requestedIntent: CanvasIntent | null = null
  ): GeneratedDevUI {
    return composeGeneratedDevUI({
      events: this.events,
      approvals,
      activeProject,
      requestedIntent
    });
  }
}
