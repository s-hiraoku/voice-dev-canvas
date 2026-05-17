import type { DevCanvasModel, DevCanvasSection } from "../../shared/dev-events";

type DevCanvasProps = {
  canvas: DevCanvasModel;
};

export function DevCanvas({ canvas }: DevCanvasProps) {
  return (
    <section className="dev-canvas-grid" aria-label="Generated developer UI">
      {canvas.sections.map((section, index) => (
        <CanvasSection key={`${section.type}-${index}`} section={section} />
      ))}
    </section>
  );
}

function CanvasSection({ section }: { section: DevCanvasSection }) {
  switch (section.type) {
    case "taskTimeline":
      return (
        <article className="dev-canvas-card dev-canvas-timeline-panel">
          <h2>{section.title}</h2>
          <ol className="dev-canvas-timeline">
            {section.events.map((event) => (
              <li key={event.id} data-severity={event.severity ?? "info"}>
                <span>{event.title}</span>
                <p>{event.detail}</p>
              </li>
            ))}
          </ol>
        </article>
      );
    case "approvalCard":
      return (
        <article className="dev-canvas-card dev-canvas-approval-panel">
          <h2>{section.title}</h2>
          <p className="dev-canvas-command">{section.command}</p>
          <p>{section.reason}</p>
          <div className="dev-canvas-button-row">
            <button type="button">Approve</button>
            <button type="button" className="secondary">
              Session
            </button>
            <button type="button" className="danger">
              Decline
            </button>
          </div>
        </article>
      );
    case "patchReview":
      return (
        <article className="dev-canvas-card dev-canvas-patch-panel">
          <h2>{section.title}</h2>
          <div className="dev-canvas-file-list">
            {section.files.length ? (
              section.files.map((file) => (
                <div className="dev-canvas-file-row" key={file.path}>
                  <div>
                    <strong>{file.path}</strong>
                    <p>{file.summary}</p>
                  </div>
                  <span>
                    +{file.additions} / -{file.deletions}
                  </span>
                </div>
              ))
            ) : (
              <div className="dev-canvas-file-row">
                <div>
                  <strong>No diff captured</strong>
                  <p>Codex file changes will appear here after a patch or approval event.</p>
                </div>
              </div>
            )}
          </div>
        </article>
      );
    case "testResultPanel":
      return (
        <article className="dev-canvas-card dev-canvas-test-panel" data-status={section.status}>
          <h2>{section.title}</h2>
          <p className="dev-canvas-status">{section.status.replace("_", " ")}</p>
          <p>{section.summary}</p>
        </article>
      );
    case "nextActionList":
      return (
        <article className="dev-canvas-card dev-canvas-actions-panel">
          <h2>{section.title}</h2>
          <ul>
            {section.actions.map((action) => (
              <li key={action}>{action}</li>
            ))}
          </ul>
        </article>
      );
  }
}
