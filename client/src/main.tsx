import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import "./components/ui/dialog.css";

const root = document.getElementById("root");
if (!root) throw new Error("Missing TechDocs application root.");
const savedPath = root.dataset.ssrPath;
const isPrerendered = Boolean(savedPath && savedPath !== "__SSR_PATH__");
const app = <App ssrPath={isPrerendered ? savedPath : window.location.pathname} />;
if (isPrerendered) hydrateRoot(root, app);
else createRoot(root).render(app);
