import { createRoot } from "react-dom/client";
import { MotionConfig } from "framer-motion";
import Portfolio from "./components/Portfolio";
import "./index.css";

const root = document.getElementById("root");
if (root) {
  createRoot(root).render(
    <MotionConfig reducedMotion="user">
      <Portfolio />
    </MotionConfig>,
  );
}
