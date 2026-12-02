export interface Note {
  id: string;
  text: string;
}

export interface NotesStorage {
  read(): Note[];
  write(notes: Note[]): void;
}

export function createNotes(storage: NotesStorage, nextId: () => string) {
  function clean(text: string) {
    const value = text.trim();
    if (!value) throw new Error("Enter some text first.");
    return value;
  }

  return {
    list: () => storage.read(),
    create(text: string) {
      const note = { text: clean(text), id: nextId() };
      storage.write([...storage.read(), note]);
      return note;
    },
    update(id: string, text: string) {
      const value = clean(text);
      const notes = storage.read();
      if (!notes.some((note) => note.id === id)) throw new Error("Note not found.");
      storage.write(notes.map((note) => (note.id === id ? { ...note, text: value } : note)));
    },
    remove(id: string) {
      storage.write(storage.read().filter((note) => note.id !== id));
    },
  };
}
