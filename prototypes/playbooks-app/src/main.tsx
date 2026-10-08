import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@design-system/tokens/fonts.css";
import "@design-system/tokens/tokens.css";
import "./index.css";
import { App } from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
