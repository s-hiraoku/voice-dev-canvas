# Voice Dev Canvas

Voice Dev Canvas is a local prototype for voice-driven development with a generative developer UI.

The intended shape is:

- GPT-Realtime-2 handles low-latency voice conversation and interruption.
- Codex App Server performs repository investigation, code edits, commands, approvals, and diffs.
- OpenUI renders the developer-facing state: timelines, approvals, patches, test results, risks, and next actions.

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
  Codex --> Server
  Server --> Composer["Dev Canvas composer"]
  Composer --> Canvas["/canvas popup"]
```

## What The Canvas Shows

- Task timeline
- Approval queue summary
- Patch review summary
- Test result panel
- Next action list

## Current Implementation

- Realtime WebRTC session route: `/api/realtime/call`
- Realtime tool: `codex_task`
- Codex App Server transport: `codex app-server --listen stdio://`
- Approval routes: `/api/codex/approvals`
- Dev Canvas route: `/api/dev-canvas`
- Canvas page: `/canvas`
