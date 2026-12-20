import { createRoot, hydrateRoot } from "react-dom/client";
import { App } from "./App";
import { pageFromPath } from "./site-data";
import "./styles.css";

const root = document.getElementById("root");
if (!root) throw new Error("Missing page root");
const app = (
  <App
    path={pageFromPath(window.location.pathname, import.meta.env.BASE_URL)}
  />
);
if (root.hasChildNodes() && root.textContent?.trim()) hydrateRoot(root, app);
else createRoot(root).render(app);
