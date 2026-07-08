import { useState } from "react";
import { flushSync } from "react-dom";
import { LoginPage } from "./LoginPage";
import { CreatePasswordPage } from "./CreatePasswordPage";
import { LoadingPage } from "./LoadingPage";

type View = "login" | "create-password" | "loading";

type DocWithViewTransitions = Document & {
  startViewTransition?: (cb: () => void) => unknown;
};

export function App() {
  const [view, setView] = useState<View>("login");

  const transition = (next: View) => {
    const from = view;
    const update = () => setView(next);
    const doc = document as DocWithViewTransitions;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (doc.startViewTransition && !prefersReducedMotion) {
      // Guard the transition — Safari can throw synchronously (caught) or
      // swallow the update callback inside the transition (the view never
      // commits and the app strands on the current screen). The watchdog
      // commits directly if the view hasn't moved; it only fires while the
      // view is still `from`, so it can never regress a newer view.
      window.setTimeout(() => setView((v) => (v === from ? next : v)), 1000);
      try {
        doc.startViewTransition(() => flushSync(update));
      } catch {
        update();
      }
    } else {
      update();
    }
  };

  if (view === "loading") return <LoadingPage />;
  if (view === "create-password")
    return <CreatePasswordPage onSuccess={() => transition("loading")} />;
  return (
    <LoginPage
      onSuccess={() => transition("loading")}
      onPasswordResetRequested={() => transition("create-password")}
    />
  );
}
