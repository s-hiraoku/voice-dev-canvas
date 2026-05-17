import type { CanvasIntent } from "../../shared/generated-ui";
import type { ComposerInput } from "./types";

export function inferIntent(input: ComposerInput): CanvasIntent {
  if (input.requestedIntent) return input.requestedIntent;
  if (input.displayInstruction) return input.displayInstruction.intent;
  if (input.approvals.length > 0) return "show_approval";

  const latestTest = findLatestTestStatus(input);
  if (latestTest === "failed") return "show_tests";

  if (findLatestDiff(input)) return "show_diff";

  const latestEvent = input.events.at(-1);
  if (latestEvent?.kind === "task.completed") return "choose_next_action";

  return "overview";
}

export function parseCanvasIntent(raw: unknown): CanvasIntent | null {
  if (
    raw === "overview" ||
    raw === "show_diff" ||
    raw === "show_approval" ||
    raw === "show_tests" ||
    raw === "show_risks" ||
    raw === "choose_next_action" ||
    raw === "compose_pr"
  ) {
    return raw;
  }
  return null;
}

export function findLatestDiff(input: ComposerInput) {
  const approvalDiff = input.approvals.find((approval) => approval.diff)?.diff;
  if (approvalDiff) return approvalDiff;

  const event = [...input.events]
    .reverse()
    .find((candidate) => candidate.kind === "diff.updated" && typeof candidate.metadata?.diff === "string");
  return typeof event?.metadata?.diff === "string" ? event.metadata.diff : null;
}

export function findLatestTestStatus(input: ComposerInput) {
  const event = [...input.events].reverse().find((candidate) => candidate.kind === "test.completed");
  const status = event?.metadata?.status;
  if (status === "passed" || status === "failed") return status;
  return "not_run";
}
