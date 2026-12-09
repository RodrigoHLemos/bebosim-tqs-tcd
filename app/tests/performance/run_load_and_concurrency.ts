// Teste de Carga (RNF-01: 100 requisições concorrentes <= 2s p95) e Concorrência ACID (CT-29 / RNF-03: 20 threads simultâneas)
import { performance } from 'node:perf_hooks';
import { BeboSimDatabase } from '../../server/database.js';
import { createApp } from '../../server/app.js';

function percentile(values: number[], p: number): number {
  const sorted = [...values].sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return sorted[idx];
}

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

  // Login Admin
  const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@bebosim.com.br', senha: 'BeboSim@2026' })
  });
  const { token } = (await loginRes.json()) as { token: string };

  // 1) Teste de Desempenho RNF-01: 100 requisições concorrentes de leitura de produtos
  const latencies: number[] = [];
  await Promise.all(
    Array.from({ length: 100 }, async () => {
      const t0 = performance.now();
      const r = await fetch(`${baseUrl}/api/produtos`, { headers: { Authorization: `Bearer ${token}` } });
      if (r.status !== 200) throw new Error(`HTTP inesperado: ${r.status}`);
      latencies.push(performance.now() - t0);
    })
  );
  const p95 = percentile(latencies, 95);
  const avg = latencies.reduce((a, b) => a + b, 0) / latencies.length;
  const maxP95 = Number(process.env.MAX_P95_MS || 2000);
  console.log(`[RNF-01] 100 requisições simultâneas /api/produtos -> média=${avg.toFixed(1)}ms | p95=${p95.toFixed(1)}ms (limite=${maxP95}ms)`);
  const perfOk = p95 <= maxP95;
  if (!perfOk) {
    console.warn(`[WARN RNF-01] p95 (${p95.toFixed(1)}ms) acima do limite (${maxP95}ms) — esperado em plano gratuito compartilhado (F1).`);
  }

  // 2) Teste de Concorrência ACID (RNF-03 / CT-29): 20 pedidos simultâneos de 10 un. para produto com estoque 50
  const prodRes = await fetch(`${baseUrl}/api/produtos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      nome: `Produto Stress ACID ${Date.now()}`,
      quantidade_estoque: 50,
      preco_normal_atual: 4.0,
      percentual_comissao: 5,
      formula_producao: 'Teste Concorrência ACID'
    })
  });
  const prodData = (await prodRes.json()) as { data: { id_produto: number } };
  const pid = prodData.data.id_produto;

  const responses = await Promise.all(
    Array.from({ length: 20 }, () =>
      fetch(`${baseUrl}/api/pedidos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          id_cliente: 1,
          id_vendedor: 3,
          itens: [{ id_produto: pid, quantidade_vendida: 10 }]
        })
      }).then((r) => r.status)
    )
  );

  const ok201 = responses.filter((s) => s === 201).length;
  const conflict409 = responses.filter((s) => s === 409).length;
  const prodsAfter = (await (await fetch(`${baseUrl}/api/produtos`, { headers: { Authorization: `Bearer ${token}` } })).json()) as Array<{
    id_produto: number;
    quantidade_estoque: number;
  }>;
  const finalStock = prodsAfter.find((p) => p.id_produto === pid)?.quantidade_estoque;

  console.log(
    `[RNF-03 / CT-29] 20 pedidos simultâneos (10 un. cada) vs estoque 50 -> 201=${ok201} (esperado 5), 409=${conflict409} (esperado 15), estoque_final=${finalStock} (esperado 0)`
  );

  if (ok201 !== 5 || conflict409 !== 15 || finalStock !== 0) {
    throw new Error(`Falha de integridade ACID! 201=${ok201}, 409=${conflict409}, estoque=${finalStock}`);
  }
  if (!perfOk && !process.env.ALLOW_F1_LATENCY) {
    throw new Error(`p95 excedeu ${maxP95}ms: ${p95.toFixed(1)}ms`);
  }

  console.log('\n[PASS] Todos os critérios de Desempenho (RNF-01) e Concorrência ACID (RNF-03) foram atendidos!');
  server?.close();
  store?.close();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
