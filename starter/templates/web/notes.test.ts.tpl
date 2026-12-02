import { expect, test } from "RUNNER";
import { createNotes, type Note } from "@starter/features/notes";

test("notes survive a new service using the same storage", () => {
  let saved: Note[] = [];
  const storage = {
    read: () => saved,
    write: (value: Note[]) => {
      saved = value;
    },
  };
  const first = createNotes(storage, () => "a");
  const second = createNotes(storage, () => "b");
  const note = first.create("  first  ");
  second.create("keep");
  expect(second.list()[0]).toEqual({ id: "a", text: "first" });
  expect(() => first.update(note.id, "  ")).toThrow();
  first.update(note.id, "edited");
  expect(second.list()[0].text).toBe("edited");
  second.remove(note.id);
  expect(first.list()).toEqual([{ id: "b", text: "keep" }]);
});
