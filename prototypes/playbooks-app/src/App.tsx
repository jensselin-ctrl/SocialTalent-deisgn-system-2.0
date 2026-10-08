import { useCallback, useEffect, useState } from "react";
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

  const transition = useCallback(
    (next: View) => {
      const from = view;
      const update = () => setView(next);
      const doc = document as DocWithViewTransitions;
      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      if (doc.startViewTransition && !prefersReducedMotion) {
        // Guard the transition — Safari has stranded this flow in two
        // distinct ways: (1) startViewTransition throws synchronously
        // (caught below); (2) the call succeeds but the update callback
        // inside the transition is swallowed, so the view never commits
        // (stuck on the LoadingPage after login). The watchdog covers (2)
        // and anything else: if the view hasn't moved shortly after the
        // transition should have committed it, commit directly. It only
        // fires when the view is still `from`, so it can never regress a
        // newer view; when the transition worked it's a no-op.
        window.setTimeout(() => setView((v) => (v === from ? next : v)), 1000);
        try {
          doc.startViewTransition(() => flushSync(update));
        } catch {
          update();
        }
      } else {
        update();
      }
    },
    [view],
  );

  // After login, the LogoLoop plays briefly, then the app fades in.
  useEffect(() => {
    if (view !== "loading") return;
    const t = window.setTimeout(() => transition("app"), LOADING_MS);
    return () => window.clearTimeout(t);
  }, [view, transition]);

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
