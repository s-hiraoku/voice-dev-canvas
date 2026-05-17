import type { CanvasIntent, GeneratedDevComponent } from "../../shared/generated-ui";

const PRIMARY_BY_INTENT: Record<CanvasIntent, GeneratedDevComponent["type"]> = {
  overview: "OverviewDashboard",
  show_diff: "DiffInspector",
  show_approval: "ApprovalFocus",
  show_tests: "TestFailureBoard",
  show_risks: "RiskMatrix",
  choose_next_action: "NextActionDecision",
  compose_pr: "PRSummaryComposer"
};

export function rankView(intent: CanvasIntent, components: GeneratedDevComponent[]) {
  const preferredType = PRIMARY_BY_INTENT[intent];
  const primary = components.find((component) => component.type === preferredType) ?? components[0];
  return {
    primary,
    secondary: components.filter((component) => component !== primary)
  };
}

