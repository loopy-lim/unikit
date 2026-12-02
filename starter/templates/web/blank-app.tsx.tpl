import { useState } from "react";
import { Action } from "./Action";

export function App() {
  const [open, setOpen] = useState(false);
  return (
    <main>
      <h1>Your workspace</h1>
      <Action onPress={() => setOpen(!open)}>{open ? "Hide details" : "Show details"}</Action>
      {open && <p>Edit apps/web/src/App.tsx to get started.</p>}
    </main>
  );
}
