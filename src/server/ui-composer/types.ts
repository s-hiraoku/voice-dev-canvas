import type { CodexApprovalRequest, ProjectConfig } from "../../shared/contracts";
import type { DevEvent } from "../../shared/dev-events";
import type { CanvasIntent, DisplayInstruction } from "../../shared/generated-ui";

export type ComposerInput = {
  events: DevEvent[];
  approvals: CodexApprovalRequest[];
  activeProject: ProjectConfig | null;
  displayInstruction: DisplayInstruction | null;
  requestedIntent: CanvasIntent | null;
};
