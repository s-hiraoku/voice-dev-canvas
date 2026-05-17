import type { CodexApprovalRequest, ProjectConfig } from "../../shared/contracts.js";
import type { DevEvent } from "../../shared/dev-events.js";
import type { CanvasIntent, DisplayInstruction, GeneratedDevUI } from "../../shared/generated-ui.js";
import { composeGeneratedDevUI } from "../ui-composer/index.js";

type DevEventInput = Omit<DevEvent, "id" | "createdAt">;
type DisplayInstructionInput = Omit<DisplayInstruction, "id" | "createdAt">;

const MAX_EVENTS = 100;
const MAX_DISPLAY_INSTRUCTIONS = 20;

export class DevCanvasStore {
  private nextId = 1;
  private nextDisplayInstructionId = 1;
  private readonly displayInstructions: DisplayInstruction[] = [];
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

  requestDisplay(input: DisplayInstructionInput) {
    const instruction: DisplayInstruction = {
      ...input,
      id: `display-${this.nextDisplayInstructionId++}`,
      createdAt: new Date().toISOString()
    };
    this.displayInstructions.push(instruction);
    if (this.displayInstructions.length > MAX_DISPLAY_INSTRUCTIONS) {
      this.displayInstructions.splice(0, this.displayInstructions.length - MAX_DISPLAY_INSTRUCTIONS);
    }
    return instruction;
  }

  list() {
    return [...this.events];
  }

  listDisplayInstructions() {
    return [...this.displayInstructions];
  }

  latestDisplayInstruction() {
    return this.displayInstructions.at(-1) ?? null;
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
      displayInstruction: this.latestDisplayInstruction(),
      requestedIntent
    });
  }
}
