import { useState } from "react";
import { PlaybooksPage } from "./PlaybooksPage";
import { PlaybookEditorPage } from "./PlaybookEditorPage";
import type { Playbook } from "./playbooks.data";

export function App() {
  const [editing, setEditing] = useState<Playbook | null>(null);

  if (editing) {
    return <PlaybookEditorPage playbook={editing} onBack={() => setEditing(null)} />;
  }
  return <PlaybooksPage onOpenPlaybook={setEditing} />;
}
