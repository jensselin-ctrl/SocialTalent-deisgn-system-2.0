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
    const update = () => setView(next);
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
  if (view === "create-password")
    return <CreatePasswordPage onSuccess={() => transition("loading")} />;
  return (
    <LoginPage
      onSuccess={() => transition("loading")}
      onPasswordResetRequested={() => transition("create-password")}
    />
  );
}
