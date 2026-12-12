import React, { useEffect, useState } from 'react';
import { Button, Input } from '@unikit-bridge/ui';
import { Text, View } from '@unikit-bridge/ui/primitives';

export function NotesApp({ client }) {
  const [items, setItems] = useState([]);
  const [draft, setDraft] = useState('');
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState('');

  function refresh(change) {
    try {
      change?.();
      setItems(client.notes.list());
      setError('');
      return true;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not access notes.');
      return false;
    }
  }
  useEffect(() => { refresh(); }, [client]);
  function reset() {
    setEditing(null);
    setDraft('');
  }
  function save() {
    if (refresh(() => editing === null ? client.notes.create(draft) : client.notes.update(editing, draft))) reset();
  }
  async function verify() {
    setReceipt('Checking…');
    try {
      setReceipt(await client.verify());
    } catch (cause) {
      setReceipt(cause instanceof Error ? cause.message : String(cause));
    }
  }
  return <View className="gap-4 p-5">
    <Text className="text-2xl font-semibold text-foreground">Notes</Text>
    <Input accessibilityLabel="Note text" placeholder="Note text" value={draft} onChangeText={setDraft} />
    <Button disabled={!draft.trim()} onPress={save}>{editing === null ? 'Add note' : 'Save changes'}</Button>
    {editing !== null && <Button variant="outline" onPress={reset}>Cancel</Button>}
    {error && <Text>{error}</Text>}
    {items.map(note => <View key={note.id} className="gap-2">
      <Text className="text-foreground">{note.text}</Text>
      <View className="flex-row gap-2">
        <Button variant="outline" onPress={() => { setEditing(note.id); setDraft(note.text); }}>Edit</Button>
        <Button variant="outline" onPress={() => {
          if (refresh(() => client.notes.remove(note.id)) && editing === note.id) reset();
        }}>Delete</Button>
      </View>
    </View>)}
    {client.verify && <Button variant="outline" onPress={verify}>Check core</Button>}
    {receipt && <Text>{receipt}</Text>}
  </View>;
}
