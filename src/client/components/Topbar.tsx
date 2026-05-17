import type { MouseEvent } from "react";
import { STATUS_LABELS } from "../constants";
import type { ConnectionStatus } from "../types";

type Props = {
  status: ConnectionStatus;
};

export function Topbar({ status }: Props) {
  const openCanvas = (event: MouseEvent<HTMLAnchorElement>) => {
    const popup = window.open("/canvas", "voice-dev-canvas", "width=1280,height=900");
    if (popup) {
      event.preventDefault();
      popup.focus();
    }
  };

  return (
    <header className="topbar">
      <div>
        <p className="eyebrow">Codex App Server // Realtime Voice Link // OpenUI Canvas</p>
        <h1>Voice Dev Canvas</h1>
      </div>
      <div className="topbar-actions">
        <a className="topbar-canvas-link" href="/canvas" target="voice-dev-canvas" onClick={openCanvas}>
          Open Canvas
        </a>
        <div className={`status-pill ${status}`}>{STATUS_LABELS[status]}</div>
      </div>
    </header>
  );
}
