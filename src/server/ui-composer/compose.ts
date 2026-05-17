import type { CodexApprovalRequest } from "../../shared/contracts";
import type { DevEvent } from "../../shared/dev-events";
import type { GeneratedDevComponent, GeneratedDevUI, RiskItem } from "../../shared/generated-ui";
import { findLatestDiff, findLatestTestStatus, inferIntent } from "./intents";
import { rankView } from "./rankView";
import { summarizeDiff } from "./summarizeDiff";
import type { ComposerInput } from "./types";

export function composeGeneratedDevUI(input: ComposerInput): GeneratedDevUI {
  const intent = inferIntent(input);
  const latestDiff = findLatestDiff(input);
  const diffFiles = summarizeDiff(latestDiff);
  const latestEvent = input.events.at(-1);
  const latestTest = findLatestTest(input.events);
  const testStatus = findLatestTestStatus(input);
  const risks = buildRisks(input.approvals, diffFiles, testStatus);

  const components: GeneratedDevComponent[] = [
    {
      type: "OverviewDashboard",
      title: "Development Overview",
      project: input.activeProject,
      timeline: input.events.slice(-8),
      stats: [
        { label: "Approvals", value: String(input.approvals.length), tone: input.approvals.length ? "warn" : "good" },
        { label: "Changed files", value: String(diffFiles.length), tone: diffFiles.length ? "warn" : "neutral" },
        { label: "Tests", value: formatTestStatus(testStatus), tone: testTone(testStatus) },
        { label: "Intent", value: intent.replaceAll("_", " "), tone: "neutral" }
      ]
    },
    {
      type: "ApprovalFocus",
      title: input.approvals.length ? "Approval Required" : "Approval Queue Clear",
      approval: input.approvals[0] ?? null,
      queueSize: input.approvals.length,
      risk: input.approvals[0] ? inferApprovalRisk(input.approvals[0]) : "low"
    },
    {
      type: "DiffInspector",
      title: diffFiles.length ? "Diff Inspector" : "No Diff Captured",
      files: diffFiles,
      rawDiff: latestDiff
    },
    {
      type: "TestFailureBoard",
      title: testStatus === "failed" ? "Test Failure Board" : "Test Status",
      status: testStatus,
      summary: latestTest?.detail ?? "No verification command has run in this session.",
      failures: extractFailures(latestTest?.detail ?? "")
    },
    {
      type: "RiskMatrix",
      title: "Risk Matrix",
      risks
    },
    {
      type: "NextActionDecision",
      title: "Next Actions",
      actions: buildNextActions(input.approvals.length, diffFiles.length, testStatus)
    },
    {
      type: "PRSummaryComposer",
      title: "PR Summary Draft",
      summary: latestEvent?.detail ?? "No completed Codex result is available yet.",
      bullets: buildPRBullets(diffFiles, risks),
      testStatus
    }
  ];

  const ranked = rankView(intent, components);

  return {
    schemaVersion: 1,
    intent,
    title: titleForIntent(intent),
    spokenSummary: input.displayInstruction?.reason ?? latestEvent?.detail ?? "Dev Canvas is ready.",
    displayInstruction: input.displayInstruction,
    primary: ranked.primary,
    secondary: ranked.secondary,
    generatedAt: new Date().toISOString()
  };
}

function findLatestTest(events: DevEvent[]) {
  return [...events].reverse().find((event) => event.kind === "test.completed");
}

function buildRisks(
  approvals: CodexApprovalRequest[],
  diffFiles: Array<{ path: string; additions: number; deletions: number }>,
  testStatus: "passed" | "failed" | "not_run"
): RiskItem[] {
  const risks: RiskItem[] = [];

  if (approvals.length) {
    risks.push({
      label: "Human approval pending",
      severity: "medium",
      detail: `${approvals.length} Codex operation${approvals.length === 1 ? "" : "s"} waiting for a decision.`
    });
  }

  if (diffFiles.length > 6) {
    risks.push({
      label: "Broad file impact",
      severity: "medium",
      detail: `${diffFiles.length} files are included in the latest diff.`
    });
  }

  const changedLines = diffFiles.reduce((total, file) => total + file.additions + file.deletions, 0);
  if (changedLines > 250) {
    risks.push({
      label: "Large patch",
      severity: "high",
      detail: `${changedLines} changed lines detected. Review behavior carefully.`
    });
  }

  if (testStatus === "failed") {
    risks.push({
      label: "Tests failing",
      severity: "high",
      detail: "The latest verification command reported a failure."
    });
  }

  if (testStatus === "not_run" && diffFiles.length) {
    risks.push({
      label: "Untested changes",
      severity: "medium",
      detail: "A diff exists, but no test result has been captured."
    });
  }

  if (!risks.length) {
    risks.push({
      label: "No active risk signal",
      severity: "low",
      detail: "No approval, diff, or failing test requires immediate attention."
    });
  }

  return risks;
}

function buildNextActions(
  approvalCount: number,
  diffFileCount: number,
  testStatus: "passed" | "failed" | "not_run"
) {
  if (approvalCount) {
    return [
      { label: "Resolve approval", detail: "Review the pending Codex request and choose Approve, Session, or Decline.", intent: "show_approval" as const },
      { label: "Inspect diff", detail: "Open the latest diff before approving file changes.", intent: "show_diff" as const }
    ];
  }

  if (testStatus === "failed") {
    return [
      { label: "Focus test failure", detail: "Use the failing output as the primary working view.", intent: "show_tests" as const },
      { label: "Inspect risks", detail: "Review the failure and patch risk signals together.", intent: "show_risks" as const }
    ];
  }

  if (diffFileCount) {
    return [
      { label: "Review patch", detail: "Inspect changed files and line counts.", intent: "show_diff" as const },
      { label: "Run verification", detail: "Ask Codex to run the relevant test or typecheck command.", intent: "show_tests" as const },
      { label: "Draft PR summary", detail: "Generate a PR-ready summary from the current diff.", intent: "compose_pr" as const }
    ];
  }

  return [
    { label: "Start investigation", detail: "Ask Codex to inspect the selected repository.", intent: "overview" as const },
    { label: "Choose a project", detail: "Select a repository before requesting file changes.", intent: "overview" as const }
  ];
}

function buildPRBullets(diffFiles: Array<{ path: string; additions: number; deletions: number }>, risks: RiskItem[]) {
  const bullets = diffFiles.slice(0, 5).map((file) => `${file.path}: +${file.additions} / -${file.deletions}`);
  const highRisks = risks.filter((risk) => risk.severity === "high");
  if (highRisks.length) {
    bullets.push(`Risks: ${highRisks.map((risk) => risk.label).join(", ")}`);
  }
  if (!bullets.length) {
    bullets.push("No patch summary is available yet.");
  }
  return bullets;
}

function extractFailures(output: string) {
  return output
    .split("\n")
    .filter((line) => /fail|error|expected|received/i.test(line))
    .slice(0, 8);
}

function inferApprovalRisk(approval: CodexApprovalRequest) {
  const text = `${approval.command ?? ""} ${approval.reason ?? ""}`.toLowerCase();
  if (text.includes("rm ") || text.includes("delete") || text.includes("reset") || text.includes("push")) {
    return "high";
  }
  if (approval.kind.includes("file") || text.includes("install") || text.includes("write")) {
    return "medium";
  }
  return "low";
}

function formatTestStatus(status: "passed" | "failed" | "not_run") {
  return status.replace("_", " ");
}

function testTone(status: "passed" | "failed" | "not_run") {
  if (status === "passed") return "good";
  if (status === "failed") return "bad";
  return "neutral";
}

function titleForIntent(intent: string) {
  return intent
    .split("_")
    .map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}`)
    .join(" ");
}
