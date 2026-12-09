// Runner automatizado da Coleção Postman contra URL alvo (local ou Azure)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BeboSimDatabase } from '../../server/database.js';
import { createApp } from '../../server/app.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function run() {
  const externalUrl = process.env.TARGET_URL;
  let baseUrl = externalUrl;
  let server: ReturnType<ReturnType<typeof createApp>['listen']> | null = null;
  let store: BeboSimDatabase | null = null;

  if (!baseUrl) {
    store = new BeboSimDatabase(':memory:');
    store.seed();
    const app = createApp(store);
    server = await new Promise((resolve) => {
      const s = app.listen(0, '127.0.0.1', () => resolve(s));
    });
    const addr = server.address() as { port: number };
    baseUrl = `http://127.0.0.1:${addr.port}`;
  }

  const colPath = path.resolve(__dirname, 'bebosim_collection.json');
  const col = JSON.parse(fs.readFileSync(colPath, 'utf8'));
  const vars: Record<string, string> = { baseUrl };

  const expectedStatuses = [200, 200, 422, 422, 422];
  let passed = 0;

  for (let i = 0; i < col.item.length; i++) {
    const item = col.item[i];
    const url = String(item.request.url).replace('{{baseUrl}}', vars.baseUrl);
    const headers: Record<string, string> = {};
    for (const h of item.request.header ?? []) {
      headers[h.key] = String(h.value).replace('{{adminToken}}', vars.adminToken ?? '');
    }
    const resp = await fetch(url, {
      method: item.request.method,
      headers,
      body: item.request.body?.raw
    });
    const body = await resp.json();
    if (i === 1 && body.token) vars.adminToken = body.token;
    const ok = resp.status === expectedStatuses[i];
    if (ok) passed++;
    console.log(`[${ok ? 'PASS' : 'FAIL'}] ${item.name} -> HTTP ${resp.status} (esperado ${expectedStatuses[i]})`);
    if (!ok) {
      console.error('  Resposta:', body);
      process.exitCode = 1;
    }
  }

  console.log(`\nResumo Postman Runner (${baseUrl}): ${passed}/${col.item.length} aprovados.`);
  server?.close();
  store?.close();
}

run();
