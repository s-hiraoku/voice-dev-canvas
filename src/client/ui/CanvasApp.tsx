import { useEffect, useState } from "react";
import type { CanvasIntent, GeneratedDevUI } from "../../shared/generated-ui";
import { DevCanvas } from "./DevCanvas";

const INTENTS: Array<{ value: CanvasIntent; label: string }> = [
  { value: "overview", label: "Overview" },
  { value: "show_approval", label: "Approval" },
  { value: "show_diff", label: "Diff" },
  { value: "show_tests", label: "Tests" },
  { value: "show_risks", label: "Risks" },
  { value: "choose_next_action", label: "Next" },
  { value: "compose_pr", label: "PR" }
];

type CanvasResponse = {
  ui: GeneratedDevUI;
};

export function CanvasApp() {
  const [ui, setUi] = useState<GeneratedDevUI | null>(null);
  const [intent, setIntent] = useState<CanvasIntent | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function refresh() {
      try {
        const url = intent ? `/api/dev-canvas?intent=${encodeURIComponent(intent)}` : "/api/dev-canvas";
        const response = await fetch(url);
        const data = (await response.json()) as CanvasResponse;
        if (!response.ok) {
          throw new Error("Failed to load generated Dev UI.");
        }
        if (!cancelled) {
          setUi(data.ui);
          setError("");
        }
      } catch (fetchError) {
        if (!cancelled) {
          setError(fetchError instanceof Error ? fetchError.message : String(fetchError));
        }
      }
    }

    void refresh();
    const interval = window.setInterval(() => void refresh(), 1500);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [intent]);

  return (
    <main className="dev-canvas-shell">
      <header className="dev-canvas-header">
        <div>
          <p className="eyebrow">UI Composer / Generated developer UI</p>
          <h1>{ui?.title ?? "Voice Dev Canvas"}</h1>
          {ui?.displayInstruction ? (
            <p className="dev-canvas-display-reason">{ui.displayInstruction.reason}</p>
          ) : null}
        </div>
        <div className="dev-canvas-header-actions">
          <time>{ui ? new Date(ui.generatedAt).toLocaleTimeString() : new Date().toLocaleTimeString()}</time>
          <div className="dev-canvas-intents" aria-label="Canvas view mode">
            <button type="button" className={!intent ? "active" : ""} onClick={() => setIntent(null)}>
              Auto
            </button>
            {INTENTS.map((candidate) => (
              <button
                key={candidate.value}
                type="button"
                className={intent === candidate.value ? "active" : ""}
                onClick={() => setIntent(candidate.value)}
              >
                {candidate.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {error ? <div className="dev-canvas-error">{error}</div> : null}
      {ui ? <DevCanvas ui={ui} /> : <div className="dev-canvas-loading">Loading generated UI...</div>}
    </main>
  );
}
