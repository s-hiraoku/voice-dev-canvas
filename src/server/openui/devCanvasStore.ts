import type { CodexApprovalRequest } from "../../shared/contracts.js";
import type { DevCanvasModel, DevEvent } from "../../shared/dev-events.js";
import { composeDevCanvas } from "./composeDevCanvas.js";

type DevEventInput = Omit<DevEvent, "id" | "createdAt">;

const MAX_EVENTS = 100;

export class DevCanvasStore {
  private nextId = 1;
  private readonly events: DevEvent[] = [
    {
      id: "event-0",
      kind: "task.progress",
      title: "Dev Canvas ready",
      detail: "Voice, Codex, approvals, diffs, and tests will be rendered as developer UI sections.",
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

  compose(approvals: CodexApprovalRequest[] = []): DevCanvasModel {
    return composeDevCanvas(this.events, approvals);
  }
}

