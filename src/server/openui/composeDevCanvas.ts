import type { CodexApprovalRequest } from "../../shared/contracts.js";
import type { DevCanvasModel, DevEvent } from "../../shared/dev-events.js";

export function composeDevCanvas(
  events: DevEvent[],
  approvals: CodexApprovalRequest[] = []
): DevCanvasModel {
  const latest = events.at(-1);
  const latestApproval = approvals[0];
  const latestDiff = findLatestDiff(events, approvals);
  const files = latestDiff ? summarizeDiff(latestDiff) : [];
  const latestTest = [...events].reverse().find((event) => event.kind === "test.completed");

  return {
    spokenSummary: latest?.detail ?? "No task has started yet.",
    sections: [
      {
        type: "taskTimeline",
        title: "Task Timeline",
        events
      },
      {
        type: "approvalCard",
        title: approvals.length ? `Approval Queue (${approvals.length})` : "Approval Queue",
        command: latestApproval?.command ?? latestApproval?.title ?? "No approval is waiting.",
        reason: latestApproval?.reason ?? "Codex will ask here before commands or file changes need approval.",
        risk: latestApproval ? inferApprovalRisk(latestApproval) : "low"
      },
      {
        type: "patchReview",
        title: "Patch Review",
        files
      },
      {
        type: "testResultPanel",
        title: "Test Result",
        status: getTestStatus(latestTest),
        summary: latestTest?.detail ?? "No verification command has run in this session."
      },
      {
        type: "nextActionList",
        title: "Next Actions",
        actions: [
          "Wire /api/realtime/call to GPT-Realtime-2.",
          "Spawn codex app-server over stdio.",
          "Hydrate PatchReview from turn/diff/updated events."
        ]
      }
    ]
  };
}

function findLatestDiff(events: DevEvent[], approvals: CodexApprovalRequest[]) {
  const approvalDiff = approvals.find((approval) => approval.diff)?.diff;
  if (approvalDiff) return approvalDiff;

  const event = [...events]
    .reverse()
    .find((candidate) => candidate.kind === "diff.updated" && typeof candidate.metadata?.diff === "string");
  return typeof event?.metadata?.diff === "string" ? event.metadata.diff : "";
}

function summarizeDiff(diff: string) {
  const fileMap = new Map<string, { path: string; additions: number; deletions: number }>();
  let currentPath = "Untracked diff";

  for (const line of diff.split("\n")) {
    if (line.startsWith("+++ b/")) {
      currentPath = line.slice("+++ b/".length).trim();
      if (!fileMap.has(currentPath)) {
        fileMap.set(currentPath, { path: currentPath, additions: 0, deletions: 0 });
      }
      continue;
    }
    if (!fileMap.has(currentPath)) {
      fileMap.set(currentPath, { path: currentPath, additions: 0, deletions: 0 });
    }
    const stat = fileMap.get(currentPath)!;
    if (line.startsWith("+") && !line.startsWith("+++")) stat.additions += 1;
    if (line.startsWith("-") && !line.startsWith("---")) stat.deletions += 1;
  }

  return [...fileMap.values()].map((file) => ({
    ...file,
    summary: `${file.additions} additions and ${file.deletions} deletions detected.`
  }));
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

function getTestStatus(event: DevEvent | undefined) {
  const status = event?.metadata?.status;
  if (status === "passed" || status === "failed") return status;
  return "not_run";
}
