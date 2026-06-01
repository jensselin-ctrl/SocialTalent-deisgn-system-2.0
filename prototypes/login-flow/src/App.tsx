import { useState } from "react";
import { flushSync } from "react-dom";
import { LoginPage } from "./LoginPage";
import { LoadingPage } from "./LoadingPage";

type View = "login" | "loading";

type DocWithViewTransitions = Document & {
  startViewTransition?: (cb: () => void) => unknown;
};

export function App() {
  const [view, setView] = useState<View>("login");

  const goToLoading = () => {
    const update = () => setView("loading");
    const doc = document as DocWithViewTransitions;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (doc.startViewTransition && !prefersReducedMotion) {
      doc.startViewTransition(() => flushSync(update));
    } else {
      update();
    }
  };

  if (view === "loading") return <LoadingPage />;
  return <LoginPage onSuccess={goToLoading} />;
}
