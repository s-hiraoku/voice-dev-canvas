import "dotenv/config";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer as createViteServer } from "vite";
import { CodexAppServer } from "./codex/index.js";
import { env } from "./env.js";
import { DevCanvasStore } from "./openui/devCanvasStore.js";
import { ProjectStore } from "./projectStore.js";
import { mountRoutes } from "./routes/index.js";
import { WorkspaceTools } from "./tools.js";
import { parseCanvasIntent } from "./ui-composer/index.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// ---------- Bootstrap dependencies ----------

const projectStore = new ProjectStore(env.projectStorePath, env.defaultWorkspaceRoot);
await projectStore.load();

const devCanvasStore = new DevCanvasStore();
const tools = new WorkspaceTools(projectStore.getActiveProject()?.path ?? null);
const codexAppServer = new CodexAppServer({
  model: env.codexModel,
  noProjectWorkspace: env.noProjectWorkspace,
  devCanvasStore
});

// ---------- Middleware ----------

app.use("/api/realtime/call", express.text({ type: ["application/sdp", "text/plain"] }));
app.use(express.json({ limit: "1mb" }));

// ---------- API routes ----------

app.get("/api/dev-canvas", (_req, res) => {
  const requestedIntent = parseCanvasIntent(_req.query.intent);
  const approvals = codexAppServer.listPendingApprovals();
  res.set("Cache-Control", "no-store");
  res.json({
    events: devCanvasStore.list(),
    displayInstructions: devCanvasStore.listDisplayInstructions(),
    ui: devCanvasStore.compose(projectStore.getActiveProject(), approvals, requestedIntent)
  });
});

mountRoutes(app, {
  projectStore,
  tools,
  codexAppServer,
  devCanvasStore,
  realtimeModel: env.realtimeModel,
  voice: env.voice
});

// ---------- Static / dev server ----------

if (env.isProduction) {
  const clientDir = path.resolve(__dirname, "../../dist/client");
  app.use(express.static(clientDir));
  app.get(/.*/, (_req, res) => {
    res.sendFile(path.join(clientDir, "index.html"));
  });
} else {
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: "spa"
  });
  app.use(vite.middlewares);
}

// ---------- Start ----------

app.listen(env.port, () => {
  console.log(`Voice Dev Canvas server listening on http://localhost:${env.port}`);
  console.log(`Workspace root: ${tools.getWorkspaceRoot() ?? "(none selected)"}`);
  console.log(`Realtime model: ${env.realtimeModel}`);
  console.log(`Realtime voice: ${env.voice}`);
  console.log(`Codex model: ${env.codexModel}`);
  console.log("Codex App Server: enabled");
});
