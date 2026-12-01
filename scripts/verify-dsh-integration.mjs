import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const storeDir = process.argv[2] ?? 'C:\\Users\\lbxp\\.dsh-memory-store';

const transport = new StdioClientTransport({
  command: 'D:\\Program Files\\nodejs\\node.exe',
  args: ['C:\\Users\\lbxp\\dsh-memory-mcp\\src\\index.js', '--store-dir', storeDir],
  env: { ...process.env, DSH_MEMORY_VECTOR: 'off' },
  stderr: 'pipe',
});

const stderrChunks = [];
transport.stderr?.on('data', (chunk) => stderrChunks.push(chunk.toString()));

const client = new Client({ name: 'verify', version: '1.0.0' }, { capabilities: {} });

const t0 = Date.now();
await client.connect(transport);
const connectMs = Date.now() - t0;

const { tools } = await client.listTools();
console.log('connect ms:', connectMs);
console.log('tools:', tools.length, tools.map((t) => t.name).join(', '));

const save = await client.callTool({
  name: 'memory_save',
  arguments: {
    content: 'dsh-memory-mcp 接入验证：本条由接入脚本写入，验证后会删除',
    kind: 'note',
    tags: ['verify', 'dsh-memory-mcp'],
  },
});
console.log('save ->', save.content?.[0]?.text?.trim(), '| ok=', save.structuredContent?.ok, 'id=', save.structuredContent?.id);

const search = await client.callTool({
  name: 'memory_search',
  arguments: { query: 'dsh-memory-mcp 接入验证', topK: 3 },
});
console.log('search ->', search.content?.[0]?.text?.trim()?.slice(0, 200), '| count=', search.structuredContent?.count);

const forget = await client.callTool({
  name: 'memory_forget',
  arguments: { id: save.structuredContent?.id },
});
console.log('forget ->', forget.content?.[0]?.text?.trim(), '| deleted=', forget.structuredContent?.deleted);

console.log('--- server stderr (first 6 lines) ---');
console.log(stderrChunks.join('').split('\n').slice(0, 6).join('\n'));

await client.close();
