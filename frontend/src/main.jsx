import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { ClerkProvider } from "@clerk/react";
import { CLERK_APPEARANCE } from "./config/site.js";
import ErrorBoundary from "./Components/common/ErrorBoundary.jsx";
import ScrollToTop from "./Components/common/ScrollToTop.jsx";
import "./index.css";
import App from "./App.jsx";

const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ErrorBoundary>
      <ClerkProvider
        publishableKey={PUBLISHABLE_KEY}
        appearance={CLERK_APPEARANCE}
        afterSignOutUrl="/"
      >
        <BrowserRouter>
          <ScrollToTop />
          <App />
        </BrowserRouter>
      </ClerkProvider>
    </ErrorBoundary>
  </StrictMode>
);
