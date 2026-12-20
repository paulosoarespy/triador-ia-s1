import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/geist";
import "../styles.css";
import Prototipo from "./Prototipo";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Prototipo />
  </StrictMode>,
);
