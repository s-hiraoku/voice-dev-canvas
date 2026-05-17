# Voice Dev Canvas

Voice Dev Canvas is a local prototype for voice-driven development with a generative developer UI.

The intended shape is:

- GPT-Realtime-2 handles low-latency voice conversation and interruption.
- Codex App Server performs repository investigation, code edits, commands, approvals, and diffs.
- The UI Composer chooses the developer-facing screen: overview, approvals, diff inspection, test failures, risks, next actions, or PR summary.

The main app handles voice, project selection, text fallback, and Codex approvals. The generated developer UI lives in a separate popup-friendly canvas at `/canvas`, so it can be moved to another monitor while the main voice session stays focused.

## Getting Started

```bash
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:8787.

The main screen has an **Open Canvas** control. It opens:

```text
http://localhost:8787/canvas
```

## Environment

```env
OPENAI_API_KEY=...
OPENAI_REALTIME_MODEL=gpt-realtime-2
CODEX_MODEL=gpt-5.4
PORT=8787
```

OpenUI itself does not require an API key. The key is used by the Realtime voice layer. Codex App Server uses your local `codex login` session unless you configure Codex differently.

## Architecture

```mermaid
flowchart LR
  Developer["Developer voice"] --> Browser["Browser UI + OpenUI canvas"]
  Browser --> Realtime["GPT-Realtime-2"]
  Realtime -->|codex_task| Server["Express bridge"]
  Server --> Codex["Codex App Server"]
  Codex --> Workspace["Local repository"]
  Codex -->|events + display instructions| Server
  Server --> Collector["Dev State Collector"]
  Collector --> Composer["UI Composer"]
  Composer --> Canvas["/canvas popup"]
```

## UI Composer

The UI Composer is the core screen-generation engine. Codex App Server side event handling decides whether there is something worth showing. When it decides a screen should be shown, it emits a `DisplayInstruction` such as `show_approval`, `show_diff`, or `show_tests`.

The detailed decision criteria are intentionally isolated behind `requestDisplay(...)` calls and can be changed per feature later.

The UI Composer reads:

- Codex events
- display instructions from Codex-side handlers
- approvals
- diffs
- test logs
- selected project
- requested canvas intent

It then emits a `GeneratedDevUI` tree with one primary component and secondary supporting components.

Current generated component types:

- `OverviewDashboard`
- `ApprovalFocus`
- `DiffInspector`
- `TestFailureBoard`
- `RiskMatrix`
- `NextActionDecision`
- `PRSummaryComposer`

The canvas can run in automatic mode or be forced with an intent:

```text
http://localhost:8787/canvas
http://localhost:8787/api/dev-canvas?intent=show_diff
```

Manual intents are for inspection and debugging. In the normal flow, the latest `DisplayInstruction` from Codex-side handling drives the primary screen.

## Current Implementation

- Realtime WebRTC session route: `/api/realtime/call`
- Realtime tool: `codex_task`
- Codex App Server transport: `codex app-server --listen stdio://`
- Approval routes: `/api/codex/approvals`
- Display instruction store: `DevCanvasStore.requestDisplay(...)`
- Generated UI route: `/api/dev-canvas`
- Canvas page: `/canvas`
