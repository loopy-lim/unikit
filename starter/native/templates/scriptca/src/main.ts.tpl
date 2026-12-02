import { createClient } from '@unikit-bridge/scriptcable-client';

// Resolves through the node_modules link `scriptcable build` creates —
// no paths to know. Run `scriptcable build` first if it doesn't resolve.
const client = await createClient();
console.log(JSON.stringify({
  sum: client.add(20, 22),
  hi: client.greet('bun'),
}));
client.dispose();
