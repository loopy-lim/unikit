import { echo, unikit } from './generated/node.js';

try {
  const result = await echo({ message: 'hello from TypeScript' });
  console.log(result.message);
} finally {
  unikit.dispose();
}
