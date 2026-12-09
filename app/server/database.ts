import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import type { DatabaseSync as DatabaseSyncType } from 'node:sqlite';
import { hashPassword } from './auth.js';

const require = createRequire(import.meta.url);
const { DatabaseSync } = require('node:sqlite') as typeof import('node:sqlite');

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export class BeboSimDatabase {
  public readonly db: DatabaseSyncType;
  public readonly dbPath: string;

  constructor(dbPath?: string) {
    this.dbPath = dbPath ?? process.env.DATABASE_PATH ?? path.resolve(__dirname, '../data/bebosim.db');
    if (this.dbPath !== ':memory:') {
      fs.mkdirSync(path.dirname(this.dbPath), { recursive: true });
    }
    this.db = new DatabaseSync(this.dbPath);
    this.initSchema();
  }

  public initSchema(): void {
    const schemaPath = path.resolve(__dirname, '../db/schema.sql');
    const sql = fs.readFileSync(schemaPath, 'utf8');
    this.db.exec(sql);
  }

  public isEmpty(): boolean {
    const row = this.db.prepare('SELECT COUNT(*) as total FROM usuario').get() as { total: number };
    return row.total === 0;
  }

  /**
   * Executa uma função dentro de transação atômica IMMEDIATE (ACID - RNF-03)
   */
  public transaction<T>(fn: () => T): T {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const result = fn();
      this.db.exec('COMMIT');
      return result;
    } catch (err) {
      try {
        this.db.exec('ROLLBACK');
      } catch {
        // ignore rollback error if transaction already aborted
      }
      throw err;
    }
  }

  /**
   * Restaura a massa de dados oficial do Artefato 05 (seed_bebosim_hom)
   */
  public resetAndSeed(): void {
    this.db.exec(`
      PRAGMA foreign_keys = OFF;
      DELETE FROM log_auditoria;
      DELETE FROM item_pedido;
      DELETE FROM pedido_venda;
      DELETE FROM campanha_produto;
      DELETE FROM campanha_publicitaria;
      DELETE FROM cliente_pj;
      DELETE FROM historico_equipe_funcionario;
      DELETE FROM historico_gerencia;
      DELETE FROM telefone_funcionario;
      DELETE FROM funcionario;
      DELETE FROM equipe_venda;
      DELETE FROM regiao;
      DELETE FROM produto_embalagem;
      DELETE FROM embalagem;
      DELETE FROM produto_unidade;
      DELETE FROM unidade_producao;
      DELETE FROM produto;
      DELETE FROM usuario;
      DELETE FROM sqlite_sequence;
      PRAGMA foreign_keys = ON;
    `);
    this.seed();
  }

  public seed(): void {
    const defaultPwdHash = hashPassword('BeboSim@2026');

    this.transaction(() => {
      // 1. Produtos líquidos (Item 1)
      const insertProd = this.db.prepare(`
        INSERT INTO produto (nome, quantidade_estoque, preco_normal_atual, percentual_comissao, formula_producao, ativo)
        VALUES (?, ?, ?, ?, ?, 1)
      `);
      insertProd.run('Cerveja Branca', 5000, 4.5, 5.0, 'Água purificada, malte de cevada pilsen, lúpulo nobre e levedura');
      insertProd.run('Cerveja Escura', 3000, 5.2, 5.0, 'Água, malte torrado caramelo, cevada escura, lúpulo e levedura');
      insertProd.run('Guaraná Normal', 4000, 3.0, 4.0, 'Água gaseificada, açúcar, extrato natural de guaraná e acidulante');
      insertProd.run('Guaraná Light', 2500, 3.2, 4.0, 'Água gaseificada, extrato natural de guaraná e edulcorantes');
      insertProd.run('Água Mineral com Gás', 6000, 2.0, 3.0, 'Água mineral natural de fonte certificada adicionada de CO2');
      insertProd.run('Água Mineral sem Gás', 6000, 1.8, 3.0, 'Água mineral natural fluoretada e hipotermal na fonte');

      // 2. Unidades de Produção / Fábricas (Item 2)
      const insertUnid = this.db.prepare(`
        INSERT INTO unidade_producao (nome, endereco, cnpj, area_construida, telefone, ativo)
        VALUES (?, ?, ?, ?, ?, 1)
      `);
      insertUnid.run('Unidade Bahia', 'Rod. BA-093, Km 18, Camaçari/BA', '57.841.290/0001-13', 12500, '(71) 3622-8100');
      insertUnid.run('Unidade Espírito Santo', 'Rod. BR-101, Km 260, Serra/ES', '22.333.444/0001-81', 15000, '(27) 3218-7450');

      // 3. Relação N:M Produto x Unidade de Produção (Item 3)
      const insertProdUnid = this.db.prepare(`
        INSERT INTO produto_unidade (id_produto, id_unidade) VALUES (?, ?)
      `);
      // Bahia: Cerveja Branca (1) e Cerveja Escura (2)
      insertProdUnid.run(1, 1);
      insertProdUnid.run(2, 1);
      // Espírito Santo: Cerveja Branca (1), Guaraná Normal (3), Água c/ Gás (5), Água s/ Gás (6)
      insertProdUnid.run(1, 2);
      insertProdUnid.run(3, 2);
      insertProdUnid.run(5, 2);
      insertProdUnid.run(6, 2);

      // 4. Embalagens e N:M Produto x Embalagem (Item 4)
      const insertEmb = this.db.prepare(`
        INSERT INTO embalagem (nome, tipo_material, custo_unitario, volume, unidade_volume, ativo)
        VALUES (?, ?, ?, ?, ?, 1)
      `);
      insertEmb.run('Lata Alumínio 350 ml', 'Alumínio', 0.45, 350, 'ml');
      insertEmb.run('Garrafa PET 1,5 L', 'Plástico', 0.6, 1.5, 'L');
      insertEmb.run('Garrafa Vidro 600 ml', 'Vidro', 1.1, 600, 'ml');

      const insertProdEmb = this.db.prepare(`
        INSERT INTO produto_embalagem (id_produto, id_embalagem) VALUES (?, ?)
      `);
      insertProdEmb.run(1, 1); // Cerveja Branca -> Lata 350 ml
      insertProdEmb.run(1, 3); // Cerveja Branca -> Vidro 600 ml
      insertProdEmb.run(2, 3); // Cerveja Escura -> Vidro 600 ml
      insertProdEmb.run(3, 1); // Guaraná Normal -> Lata 350 ml
      insertProdEmb.run(3, 2); // Guaraná Normal -> PET 1,5 L
      insertProdEmb.run(4, 1); // Guaraná Light -> Lata 350 ml
      insertProdEmb.run(5, 2); // Água c/ Gás -> PET 1,5 L
      insertProdEmb.run(6, 2); // Água s/ Gás -> PET 1,5 L

      // 5 e 6. Regiões e Equipes de Vendas (Itens 5 e 6)
      const insertReg = this.db.prepare(`INSERT INTO regiao (nome, uf_referencia) VALUES (?, ?)`);
      insertReg.run('Grande Vitória', 'ES');
      insertReg.run('Norte do ES', 'ES');
      insertReg.run('Sul de Minas Gerais', 'MG');

      const insertEq = this.db.prepare(`INSERT INTO equipe_venda (nome, id_regiao, ativo) VALUES (?, ?, 1)`);
      insertEq.run('Equipe Vitória Alpha', 1);
      insertEq.run('Equipe Vitória Beta', 1);
      insertEq.run('Equipe Norte ES', 2);

      // 7. Funcionários (Vendedores e Gerentes) + Múltiplos Telefones (Item 7)
      const insertFunc = this.db.prepare(`
        INSERT INTO funcionario (nome, data_admissao, ctps, cpf, endereco_residencial, email, cargo, ativo)
        VALUES (?, ?, ?, ?, ?, ?, ?, 1)
      `);
      insertFunc.run('Carlos Mendes', '2024-03-01', '100200-ES', '123.456.789-09', 'Rua das Palmeiras, 120 - Vitória/ES', 'gerente.es@bebosim.com.br', 'GERENTE');
      insertFunc.run('Ana Paula Souza', '2024-06-15', '100201-ES', '234.567.891-73', 'Av. Dante Michelini, 880 - Vitória/ES', 'ana.souza@bebosim.com.br', 'GERENTE');
      insertFunc.run('João Pedro Lima', '2026-01-10', '100202-ES', '345.678.912-28', 'Av. Vitória, 500 - Vitória/ES', 'vendedor1@bebosim.com.br', 'VENDEDOR');
      insertFunc.run('Mariana Ribeiro', '2026-02-01', '100203-ES', '456.789.123-64', 'Rua Aleixo Netto, 410 - Vitória/ES', 'vendedor2@bebosim.com.br', 'VENDEDOR');

      const insertTel = this.db.prepare(`
        INSERT INTO telefone_funcionario (id_funcionario, numero, tipo) VALUES (?, ?, ?)
      `);
      insertTel.run(1, '(27) 99800-1001', 'CELULAR');
      insertTel.run(1, '(27) 3211-1001', 'RESIDENCIAL');
      insertTel.run(2, '(27) 99800-1002', 'CELULAR');
      insertTel.run(3, '(27) 99999-1111', 'CELULAR');
      insertTel.run(3, '(27) 3222-1111', 'RESIDENCIAL');
      insertTel.run(4, '(27) 99777-2222', 'CELULAR');

      // 8. Histórico de Gerência (Item 8)
      const insertHistGer = this.db.prepare(`
        INSERT INTO historico_gerencia (id_equipe, id_funcionario, data_inicio, data_fim) VALUES (?, ?, ?, ?)
      `);
      insertHistGer.run(1, 1, '2026-03-01', null); // Carlos Mendes gerencia Equipe Vitória Alpha
      insertHistGer.run(2, 2, '2026-01-15', null); // Ana Paula gerencia Equipe Vitória Beta

      // 9. Histórico de Alocação de Funcionários em Equipes (Item 9)
      const insertHistEq = this.db.prepare(`
        INSERT INTO historico_equipe_funcionario (id_funcionario, id_equipe, data_inicio, data_fim) VALUES (?, ?, ?, ?)
      `);
      insertHistEq.run(3, 1, '2026-02-01', null); // João Pedro -> Vitória Alpha
      insertHistEq.run(4, 2, '2026-02-05', null); // Mariana -> Vitória Beta

      // 10. Clientes Pessoa Jurídica (Item 10)
      const insertCli = this.db.prepare(`
        INSERT INTO cliente_pj (razao_social, cnpj, endereco, telefone, pessoa_contato, ativo)
        VALUES (?, ?, ?, ?, ?, 1)
      `);
      insertCli.run('Distribuidora Atlântico Ltda', '33.444.555/0001-81', 'Av. Fernando Ferrari, 900 - Vitória/ES', '(27) 3311-9000', 'Ricardo Almeida');
      insertCli.run('Supermercados Litoral Sul S/A', '44.555.666/0001-81', 'Av. Nossa Sra. da Penha, 1200 - Vitória/ES', '(27) 3344-5566', 'Mariana Costa');

      // 13. Usuários de autenticação RBAC (RF-13)
      const insertUser = this.db.prepare(`
        INSERT INTO usuario (nome, email, senha_hash, perfil, id_funcionario, ativo)
        VALUES (?, ?, ?, ?, ?, 1)
      `);
      insertUser.run('Rodrigo Hawerroth (Gerente Geral)', 'admin@bebosim.com.br', defaultPwdHash, 'GERENTE_GERAL', null);
      insertUser.run('Lucas Ferreira (Produção)', 'producao@bebosim.com.br', defaultPwdHash, 'ANALISTA_PRODUCAO', null);
      insertUser.run('Camila Duarte (Marketing)', 'marketing@bebosim.com.br', defaultPwdHash, 'ANALISTA_MARKETING', null);
      insertUser.run('Carlos Mendes (Gerente de Equipe)', 'gerente.es@bebosim.com.br', defaultPwdHash, 'GERENTE_EQUIPE', 1);
      insertUser.run('João Pedro Lima (Vendedor 1)', 'vendedor1@bebosim.com.br', defaultPwdHash, 'VENDEDOR', 3);
      insertUser.run('Mariana Ribeiro (Vendedor 2)', 'vendedor2@bebosim.com.br', defaultPwdHash, 'VENDEDOR', 4);
    });
  }

  public close(): void {
    this.db.close();
  }
}
