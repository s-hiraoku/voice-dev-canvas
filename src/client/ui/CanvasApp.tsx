import { useEffect, useState } from "react";
import type { DevCanvasModel } from "../../shared/dev-events";
import { DevCanvas } from "./DevCanvas";

type CanvasResponse = {
  canvas: DevCanvasModel;
};

export function CanvasApp() {
  const [canvas, setCanvas] = useState<DevCanvasModel | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function refresh() {
      try {
        const response = await fetch("/api/dev-canvas");
        const data = (await response.json()) as CanvasResponse;
        if (!response.ok) {
          throw new Error("Failed to load Dev Canvas.");
        }
        if (!cancelled) {
          setCanvas(data.canvas);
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
  }, []);

  return (
    <main className="dev-canvas-shell">
      <header className="dev-canvas-header">
        <div>
          <p className="eyebrow">Generated developer UI</p>
          <h1>Voice Dev Canvas</h1>
        </div>
        <time>{new Date().toLocaleTimeString()}</time>
      </header>

      {error ? <div className="dev-canvas-error">{error}</div> : null}
      {canvas ? <DevCanvas canvas={canvas} /> : <div className="dev-canvas-loading">Loading canvas...</div>}
    </main>
  );
}

