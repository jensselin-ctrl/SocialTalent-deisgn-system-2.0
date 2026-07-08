import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { LoginPage } from "./LoginPage";
import { CreatePasswordPage } from "./CreatePasswordPage";
import { LoadingPage } from "./LoadingPage";
import { PlaybooksPage } from "./PlaybooksPage";
import { PlaybookEditorPage } from "./PlaybookEditorPage";
import { InterviewKitEditorPage } from "./InterviewKitEditorPage";
import type { Playbook } from "./playbooks.data";

// login / create-password → loading → app (the Playbooks landing + editor).
type View = "login" | "create-password" | "loading" | "app";

/** How long the post-login LogoLoop plays before the app appears. */
const LOADING_MS = 1800;

type DocWithViewTransitions = Document & {
  startViewTransition?: (cb: () => void) => unknown;
};

export function App() {
  const [view, setView] = useState<View>("login");
  const [editing, setEditing] = useState<Playbook | null>(null);

  const transition = (next: View) => {
    const update = () => setView(next);
    const doc = document as DocWithViewTransitions;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (doc.startViewTransition && !prefersReducedMotion) {
      // Guard the transition: if startViewTransition throws synchronously
      // (Safari quirks, an in-flight transition, etc.), still commit the view
      // change — otherwise a failed transition strands the app on the current
      // screen (e.g. stuck on the LoadingPage after login).
      try {
        doc.startViewTransition(() => flushSync(update));
      } catch {
        update();
      }
    } else {
      update();
    }
  };

  // After login, the LogoLoop plays briefly, then the app fades in.
  useEffect(() => {
    if (view !== "loading") return;
    const t = window.setTimeout(() => transition("app"), LOADING_MS);
    return () => window.clearTimeout(t);
  }, [view]);

  if (view === "loading") return <LoadingPage />;
  if (view === "create-password")
    return <CreatePasswordPage onSuccess={() => transition("loading")} />;
  if (view === "login")
    return (
      <LoginPage
        onSuccess={() => transition("loading")}
        onPasswordResetRequested={() => transition("create-password")}
      />
    );

  // view === "app"
  if (editing) {
    // The Interview kit generator opens its own editor (Figma Agent 2.0
    // 547:5224); every other card opens the Job Post editor.
    if (editing.id === "interview-kit-generator") {
      return <InterviewKitEditorPage playbook={editing} onBack={() => setEditing(null)} />;
    }
    return <PlaybookEditorPage playbook={editing} onBack={() => setEditing(null)} />;
  }
  return <PlaybooksPage onOpenPlaybook={setEditing} />;
}
