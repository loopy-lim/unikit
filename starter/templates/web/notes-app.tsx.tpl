import { useEffect, useState } from "react";
import type { Note } from "@starter/features/notes";
import { Action } from "./Action";
import { notes } from "./browser-notes";

export function App() {
  const [items, setItems] = useState<Note[]>([]);
  const [text, setText] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [error, setError] = useState("");

  function refresh(change?: () => void) {
    try {
      change?.();
      setItems(notes.list());
      setError("");
      return true;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not access notes.");
      return false;
    }
  }
  useEffect(() => {
    refresh();
  }, []);
  function reset() {
    setEditing(null);
    setText("");
  }
  function save() {
    if (refresh(() => (editing === null ? notes.create(text) : notes.update(editing, text))))
      reset();
  }

  return (
    <main>
      <h1>Notes</h1>
      <label>
        Note text
        <textarea value={text} onChange={(event) => setText(event.target.value)} />
      </label>
      <Action onPress={save}>{editing === null ? "Add note" : "Save changes"}</Action>
      {editing !== null && <button onClick={reset}>Cancel</button>}
      {error && <p role="alert">{error}</p>}
      <ul>
        {items.map((note) => (
          <li key={note.id}>
            <p>{note.text}</p>
            <button
              onClick={() => {
                setEditing(note.id);
                setText(note.text);
              }}
            >
              Edit
            </button>
            <button
              onClick={() => {
                if (refresh(() => notes.remove(note.id)) && editing === note.id) reset();
              }}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </main>
  );
}
