import { createRoot } from "react-dom/client";
import { ReactLenis } from "lenis/react";
import "@fontsource-variable/urbanist";
import App from "./App.jsx";
import "./index.css";
import { runSplash } from "./lib/splash";

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Lenis smooths the mouse wheel only; touch keeps the phone's native scrolling.
createRoot(document.getElementById("root")).render(
  <ReactLenis root options={{ lerp: 0.12, smoothWheel: !reducedMotion, anchors: true }}>
    <App />
  </ReactLenis>
);

runSplash();
