import type { DiffFileSummary } from "../../shared/generated-ui";

export function summarizeDiff(diff: string | null): DiffFileSummary[] {
  if (!diff?.trim()) return [];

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

