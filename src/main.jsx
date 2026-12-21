import { createRoot } from "react-dom/client";
import { lazy, Suspense } from "react";
import "@fontsource-variable/fraunces/index.css";
import "@fontsource-variable/fraunces/wght-italic.css";
import "@fontsource/source-sans-3/400.css";
import "@fontsource/source-sans-3/600.css";
import "@fontsource/caveat/400.css";
import "@fontsource/caveat/600.css";
import "./styles.css";
import App from "./App.jsx";
import { StoreProvider } from "./store.jsx";

const Organiser = lazy(() => import("./organiser/Organiser.jsx"));

const root = createRoot(document.getElementById("root"));
if (window.location.pathname.startsWith("/organiser")) {
  root.render(
    <Suspense fallback={<p style={{ padding: 24 }}>Loading…</p>}>
      <Organiser />
    </Suspense>,
  );
} else {
  root.render(
    <StoreProvider>
      <App />
    </StoreProvider>,
  );
}
