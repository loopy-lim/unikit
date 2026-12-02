import { createNotes, type Note } from "@starter/features/notes";

const key = "starter.notes.v1";
export const notes = createNotes(
  {
    read() {
      const data: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
      if (
        !Array.isArray(data) ||
        !data.every((note) => note && typeof note.id === "string" && typeof note.text === "string")
      ) {
        throw new Error("Saved notes have an unknown format.");
      }
      return data as Note[];
    },
    write(value) {
      localStorage.setItem(key, JSON.stringify(value));
    },
  },
  () => crypto.randomUUID(),
);
