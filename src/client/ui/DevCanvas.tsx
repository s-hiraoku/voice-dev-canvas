import type { GeneratedDevComponent, GeneratedDevUI, RiskItem } from "../../shared/generated-ui";

type DevCanvasProps = {
  ui: GeneratedDevUI;
};

export function DevCanvas({ ui }: DevCanvasProps) {
  return (
    <section className="dev-canvas-generated" aria-label="Generated developer UI">
      <div className="dev-canvas-primary">
        <ComponentView component={ui.primary} />
      </div>
      <div className="dev-canvas-secondary">
        {ui.secondary.map((component) => (
          <ComponentView key={component.type} component={component} />
        ))}
      </div>
    </section>
  );
}

function ComponentView({ component }: { component: GeneratedDevComponent }) {
  switch (component.type) {
    case "OverviewDashboard":
      return (
        <article className="dev-canvas-card">
          <h2>{component.title}</h2>
          <p className="dev-canvas-project">
            {component.project ? `${component.project.name} / ${component.project.path}` : "No project selected"}
          </p>
          <div className="dev-canvas-stat-grid">
            {component.stats.map((stat) => (
              <div key={stat.label} className="dev-canvas-stat" data-tone={stat.tone}>
                <span>{stat.label}</span>
                <strong>{stat.value}</strong>
              </div>
            ))}
          </div>
          <ol className="dev-canvas-timeline">
            {component.timeline.map((event) => (
              <li key={event.id} data-severity={event.severity ?? "info"}>
                <span>{event.title}</span>
                <p>{event.detail}</p>
              </li>
            ))}
          </ol>
        </article>
      );
    case "ApprovalFocus":
      return (
        <article className="dev-canvas-card">
          <h2>{component.title}</h2>
          <p className="dev-canvas-status">Queue: {component.queueSize}</p>
          {component.approval ? (
            <>
              <p className="dev-canvas-command">{component.approval.command ?? component.approval.title}</p>
              <p>{component.approval.reason ?? "Codex requested approval."}</p>
              <RiskPill severity={component.risk} />
            </>
          ) : (
            <p>Codex has no command or file-change approval waiting.</p>
          )}
        </article>
      );
    case "DiffInspector":
      return (
        <article className="dev-canvas-card">
          <h2>{component.title}</h2>
          <div className="dev-canvas-file-list">
            {component.files.length ? (
              component.files.map((file) => (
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
          {component.rawDiff ? <pre className="dev-canvas-raw-diff">{component.rawDiff}</pre> : null}
        </article>
      );
    case "TestFailureBoard":
      return (
        <article className="dev-canvas-card" data-status={component.status}>
          <h2>{component.title}</h2>
          <p className="dev-canvas-status">{component.status.replace("_", " ")}</p>
          <p>{component.summary}</p>
          {component.failures.length ? (
            <ul className="dev-canvas-failure-list">
              {component.failures.map((failure) => (
                <li key={failure}>{failure}</li>
              ))}
            </ul>
          ) : null}
        </article>
      );
    case "RiskMatrix":
      return (
        <article className="dev-canvas-card">
          <h2>{component.title}</h2>
          <div className="dev-canvas-risk-list">
            {component.risks.map((risk) => (
              <RiskRow key={risk.label} risk={risk} />
            ))}
          </div>
        </article>
      );
    case "NextActionDecision":
      return (
        <article className="dev-canvas-card">
          <h2>{component.title}</h2>
          <div className="dev-canvas-action-list">
            {component.actions.map((action) => (
              <div className="dev-canvas-action" key={action.label}>
                <strong>{action.label}</strong>
                <p>{action.detail}</p>
                <span>{action.intent.replaceAll("_", " ")}</span>
              </div>
            ))}
          </div>
        </article>
      );
    case "PRSummaryComposer":
      return (
        <article className="dev-canvas-card">
          <h2>{component.title}</h2>
          <p>{component.summary}</p>
          <ul className="dev-canvas-pr-list">
            {component.bullets.map((bullet) => (
              <li key={bullet}>{bullet}</li>
            ))}
          </ul>
          <p className="dev-canvas-status">Tests: {component.testStatus.replace("_", " ")}</p>
        </article>
      );
  }
}

function RiskPill({ severity }: { severity: RiskItem["severity"] }) {
  return <span className="dev-canvas-risk-pill" data-severity={severity}>{severity} risk</span>;
}

function RiskRow({ risk }: { risk: RiskItem }) {
  return (
    <div className="dev-canvas-risk-row" data-severity={risk.severity}>
      <RiskPill severity={risk.severity} />
      <div>
        <strong>{risk.label}</strong>
        <p>{risk.detail}</p>
      </div>
    </div>
  );
}

