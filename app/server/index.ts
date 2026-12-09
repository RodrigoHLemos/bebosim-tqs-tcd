import { BeboSimDatabase } from './database.js';
import { createApp } from './app.js';

const port = Number(process.env.PORT || 3000);
const store = new BeboSimDatabase();

if (store.isEmpty()) {
  console.log('[BeboSim] Banco vazio detectado — carregando massa inicial (seed_bebosim_hom)...');
  store.seed();
}

const app = createApp(store);

app.listen(port, '0.0.0.0', () => {
  console.log(`[BeboSim] Servidor iniciado em http://0.0.0.0:${port} (DB: ${store.dbPath})`);
});
