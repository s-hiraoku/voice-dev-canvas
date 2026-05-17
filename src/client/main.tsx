import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { CanvasApp } from "./ui/CanvasApp";
import "./styles.css";

const Root = window.location.pathname === "/canvas" ? CanvasApp : App;

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Root />
  </StrictMode>
);
