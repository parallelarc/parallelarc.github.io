import { StrictMode } from "react";
import ReactDOM from "react-dom/client";
import "./components/styles/themeTransition.css";
import "./components/styles/modeTransition.css";
import App from "./App";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <StrictMode>
    <App />
  </StrictMode>
);
