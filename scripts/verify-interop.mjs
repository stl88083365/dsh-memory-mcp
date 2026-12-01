import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const storeDir = 'C:\\Users\\lbxp\\.dsh-memory-store';

const transport = new StdioClientTransport({
  command: 'D:\\Program Files\\nodejs\\node.exe',
  args: ['C:\\Users\\lbxp\\dsh-memory-mcp\\src\\index.js', '--store-dir', storeDir],
  env: { ...process.env, DSH_MEMORY_VECTOR: 'off' },
  stderr: 'pipe',
});

const client = new Client({ name: 'verify-interop', version: '1.0.0' }, { capabilities: {} });
await client.connect(transport);

const { tools } = await client.listTools();
console.log('tools:', tools.length, tools.map((t) => t.name).join(', '));

// 只读：看能不能读到 DSH 插件侧/其他客户端写进同一个库的记录
const list = await client.callTool({ name: 'memory_list', arguments: { scope: 'global', limit: 5 } });
console.log('memory_list(global) ->', list.content?.[0]?.text?.trim()?.slice(0, 300));

const hit = await client.callTool({ name: 'memory_search', arguments: { query: '测试记忆 dsh-memory 写入通路', topK: 3 } });
const text = hit.content?.[0]?.text?.trim() ?? '';
console.log('memory_search ->', text.slice(0, 260));

await client.close();
