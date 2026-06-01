import { useState } from "react";
import { LoginPage } from "./LoginPage";
import { LoadingPage } from "./LoadingPage";

type View = "login" | "loading";

export function App() {
  const [view, setView] = useState<View>("login");

  if (view === "loading") return <LoadingPage />;
  return <LoginPage onSuccess={() => setView("loading")} />;
}
