import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import request from 'supertest';
import type { Express } from 'express';
import { BeboSimDatabase } from '../../server/database.js';
import { createApp } from '../../server/app.js';

describe('Suíte Completa dos 35 Casos de Teste Derivados de ECU (CT-01 a CT-35)', () => {
  let store: BeboSimDatabase;
  let app: Express;

  async function loginAs(email: string, senha = 'BeboSim@2026') {
    const res = await request(app).post('/api/auth/login').send({ email, senha });
    return res;
  }

  beforeEach(() => {
    store = new BeboSimDatabase(':memory:');
    store.seed();
    app = createApp(store);
  });

  afterEach(() => {
    store.close();
  });

  // =========================================================================
  // ECU-01: Autenticação e RBAC (CT-01 a CT-03)
  // =========================================================================
  it('CT-01 (ECU-01 FP): Login com credenciais válidas (Vendedor)', async () => {
    const res = await loginAs('vendedor1@bebosim.com.br');
    expect(res.status).toBe(200);
    expect(res.body.token).toBeTruthy();
    expect(res.body.usuario.perfil).toBe('VENDEDOR');
  });

  it('CT-02 (ECU-01 FE-01): Login com senha incorreta (1ª tentativa)', async () => {
    const res = await loginAs('vendedor1@bebosim.com.br', 'SenhaErrada1');
    expect(res.status).toBe(401);
    expect(res.body.message).toContain('Credenciais inválidas');
  });

  it('CT-03 (ECU-01 FE-02): Bloqueio temporário na 5ª tentativa falha consecutiva', async () => {
    for (let i = 1; i <= 4; i++) {
      const r = await loginAs('vendedor1@bebosim.com.br', `Errada${i}`);
      expect(r.status).toBe(401);
    }
    const r5 = await loginAs('vendedor1@bebosim.com.br', 'Errada5');
    expect(r5.status).toBe(423);
    expect(r5.body.message).toContain('bloqueada');

    // 6ª tentativa mesmo com senha correta permanece bloqueada
    const r6 = await loginAs('vendedor1@bebosim.com.br', 'BeboSim@2026');
    expect(r6.status).toBe(423);
  });

  // =========================================================================
  // ECU-02: Produtos Líquidos (CT-04 a CT-07)
  // =========================================================================
  it('CT-04 (ECU-02 FP): Cadastro de produto líquido válido', async () => {
    const { body: auth } = await loginAs('producao@bebosim.com.br');
    const res = await request(app)
      .post('/api/produtos')
      .set('Authorization', `Bearer ${auth.token}`)
      .send({
        nome: 'Cerveja IPA Artesanal',
        quantidade_estoque: 1500,
        preco_normal_atual: 8.9,
        percentual_comissao: 6.5,
        formula_producao: 'Água, malte cevada, lúpulo cítrico, levedura'
      });
    expect(res.status).toBe(201);
    expect(res.body.data.nome).toBe('Cerveja IPA Artesanal');
  });

  it('CT-05 (ECU-02 FA-02/03): Alteração de preço nacional (auditoria) e inativação lógica', async () => {
    const { body: auth } = await loginAs('producao@bebosim.com.br');
    const upd = await request(app)
      .put('/api/produtos/1')
      .set('Authorization', `Bearer ${auth.token}`)
      .send({ preco_normal_atual: 9.2 });
    expect(upd.status).toBe(200);
    expect(upd.body.data.preco_normal_atual).toBe(9.2);

    const inat = await request(app)
      .patch('/api/produtos/1/inativar')
      .set('Authorization', `Bearer ${auth.token}`);
    expect(inat.status).toBe(200);
    expect(inat.body.data.ativo).toBe(0);

    // Verifica auditoria gravada (RNF-06)
    const audit = store.db
      .prepare("SELECT COUNT(*) as c FROM log_auditoria WHERE entidade = 'PRODUTO' AND acao = 'ALTERAR'")
      .get() as { c: number };
    expect(audit.c).toBe(1);
  });

  it('CT-06 (ECU-02 FE-01): Rejeição de produto com nome duplicado', async () => {
    const { body: auth } = await loginAs('producao@bebosim.com.br');
    const res = await request(app)
      .post('/api/produtos')
      .set('Authorization', `Bearer ${auth.token}`)
      .send({
        nome: 'Cerveja Branca',
        quantidade_estoque: 100,
        preco_normal_atual: 4.5,
        percentual_comissao: 5,
        formula_producao: 'Teste'
      });
    expect(res.status).toBe(409);
  });

  it('CT-07 (ECU-02 FE-02): Valor limite — rejeição de preço 0, estoque -1 e comissão 100.01%', async () => {
    const { body: auth } = await loginAs('producao@bebosim.com.br');
    const res = await request(app)
      .post('/api/produtos')
      .set('Authorization', `Bearer ${auth.token}`)
      .send({
        nome: 'Teste Limite',
        quantidade_estoque: -1,
        preco_normal_atual: 0,
        percentual_comissao: 100.01,
        formula_producao: 'Fórmula'
      });
    expect(res.status).toBe(422);
    expect(res.body.errors.length).toBe(3);
  });

  // =========================================================================
  // ECU-03: Unidades de Produção (CT-08 e CT-09)
  // =========================================================================
  it('CT-08 (ECU-03 FP): Cadastro de unidade de produção válida', async () => {
    const { body: auth } = await loginAs('admin@bebosim.com.br');
    const res = await request(app)
      .post('/api/unidades')
      .set('Authorization', `Bearer ${auth.token}`)
      .send({
        nome: 'Unidade Minas Gerais',
        endereco: 'Rod. BR-381, Km 42, Betim/MG',
        cnpj: '66.777.888/0001-81',
        area_construida: 18000,
        telefone: '(31) 3591-2000'
      });
    expect(res.status).toBe(201);
    expect(res.body.data.nome).toBe('Unidade Minas Gerais');
  });

  it('CT-09 (ECU-03 FE-01/02): Rejeição de fábrica com CNPJ inválido ou duplicado', async () => {
    const { body: auth } = await loginAs('admin@bebosim.com.br');
    const inv = await request(app)
      .post('/api/unidades')
      .set('Authorization', `Bearer ${auth.token}`)
      .send({
        nome: 'Fábrica Inválida',
        endereco: 'Rua A',
        cnpj: '22.333.444/0001-99',
        area_construida: 1000,
        telefone: '(27) 3000-0000'
      });
    expect(inv.status).toBe(422);

    const dup = await request(app)
      .post('/api/unidades')
      .set('Authorization', `Bearer ${auth.token}`)
      .send({
        nome: 'Fábrica Duplicada',
        endereco: 'Rua B',
        cnpj: '57.841.290/0001-13',
        area_construida: 1000,
        telefone: '(71) 3000-0000'
      });
    expect(dup.status).toBe(409);
  });

  // =========================================================================
  // ECU-04: Vínculo Produto × Fábrica (CT-10 e CT-11)
  // =========================================================================
  it('CT-10 (ECU-04 FP/FA-02): Associação N:M Produto × Fábrica e consulta inversa', async () => {
    const { body: auth } = await loginAs('producao@bebosim.com.br');
    const add = await request(app)
      .post('/api/producao')
      .set('Authorization', `Bearer ${auth.token}`)
      .send({ id_produto: 4, id_unidade: 1 }); // Guaraná Light na Bahia
    expect(add.status).toBe(201);

    const inv = await request(app)
      .get('/api/producao?id_produto=1')
      .set('Authorization', `Bearer ${auth.token}`);
    expect(inv.status).toBe(200);
    expect(inv.body.map((r: { unidade_nome: string }) => r.unidade_nome)).toEqual([
      'Unidade Bahia',
      'Unidade Espírito Santo'
    ]);
  });

  it('CT-11 (ECU-04 FE-01): Bloqueio de associação duplicada Produto × Fábrica', async () => {
    const { body: auth } = await loginAs('producao@bebosim.com.br');
    const dup = await request(app)
      .post('/api/producao')
      .set('Authorization', `Bearer ${auth.token}`)
      .send({ id_produto: 1, id_unidade: 1 });
    expect(dup.status).toBe(409);
  });

  // =========================================================================
  // ECU-05: Embalagens e Vínculo N:M (CT-12 e CT-13)
  // =========================================================================
  it('CT-12 (ECU-05 FP): Cadastro de embalagem e vínculo N:M com produtos', async () => {
    const { body: auth } = await loginAs('producao@bebosim.com.br');
    const emb = await request(app)
      .post('/api/embalagens')
      .set('Authorization', `Bearer ${auth.token}`)
      .send({ nome: 'Barril Inox 50 L', tipo_material: 'Aço Inox', custo_unitario: 120, volume: 50, unidade_volume: 'L' });
    expect(emb.status).toBe(201);

    const link = await request(app)
      .post(`/api/embalagens/${emb.body.data.id_embalagem}/produtos`)
      .set('Authorization', `Bearer ${auth.token}`)
      .send({ id_produto: 1 });
    expect(link.status).toBe(201);
  });

  it('CT-13 (ECU-05 FE-01/02): Rejeição de embalagem com custo/volume <= 0 e vínculo duplicado', async () => {
    const { body: auth } = await loginAs('producao@bebosim.com.br');
    const inv = await request(app)
      .post('/api/embalagens')
      .set('Authorization', `Bearer ${auth.token}`)
      .send({ nome: 'Embalagem Ruim', tipo_material: 'Plástico', custo_unitario: 0, volume: -350, unidade_volume: 'ml' });
    expect(inv.status).toBe(422);

    const dup = await request(app)
      .post('/api/embalagens/1/produtos')
      .set('Authorization', `Bearer ${auth.token}`)
      .send({ id_produto: 1 });
    expect(dup.status).toBe(409);
  });

  // =========================================================================
  // ECU-06: Regiões e Equipes de Vendas (CT-14 a CT-16)
  // =========================================================================
  it('CT-14 (ECU-06 FP/FA-02): Cadastro de região e múltiplas equipes na mesma região', async () => {
    const { body: auth } = await loginAs('admin@bebosim.com.br');
    const reg = await request(app)
      .post('/api/regioes')
      .set('Authorization', `Bearer ${auth.token}`)
      .send({ nome: 'Litoral Baiano', uf_referencia: 'BA' });
    expect(reg.status).toBe(201);

    const eq1 = await request(app)
      .post('/api/equipes')
      .set('Authorization', `Bearer ${auth.token}`)
      .send({ nome: 'Equipe Salvador A', id_regiao: reg.body.data.id_regiao });
    const eq2 = await request(app)
      .post('/api/equipes')
      .set('Authorization', `Bearer ${auth.token}`)
      .send({ nome: 'Equipe Salvador B', id_regiao: reg.body.data.id_regiao });
    expect(eq1.status).toBe(201);
    expect(eq2.status).toBe(201);
  });

  it('CT-15 (ECU-06 FA-03): Edição do nome da equipe mantendo a região original', async () => {
    const { body: auth } = await loginAs('admin@bebosim.com.br');
    const res = await request(app)
      .put('/api/equipes/1')
      .set('Authorization', `Bearer ${auth.token}`)
      .send({ nome: 'Equipe Vitória Alpha Prime', id_regiao: 1 });
    expect(res.status).toBe(200);
    expect(res.body.data.nome).toBe('Equipe Vitória Alpha Prime');
  });

  it('CT-16 (ECU-06 FE-01 / DEF-01): Bloqueio de alteração de região da equipe via API (RN-05)', async () => {
    const { body: auth } = await loginAs('admin@bebosim.com.br');
    const res = await request(app)
      .put('/api/equipes/1')
      .set('Authorization', `Bearer ${auth.token}`)
      .send({ nome: 'Equipe Vitória Alpha', id_regiao: 2 });
    expect(res.status).toBe(422);
    expect(res.body.message).toContain('Não é permitido alterar a região');

    // Confirma também que o trigger do banco bloqueia UPDATE direto!
    expect(() => store.db.prepare('UPDATE equipe_venda SET id_regiao = 2 WHERE id_equipe = 1').run()).toThrow(/RN-05/);
  });

  // =========================================================================
  // ECU-07: Funcionários (CT-17 e CT-18)
  // =========================================================================
  it('CT-17 (ECU-07 FP): Cadastro de funcionário com múltiplos telefones', async () => {
    const { body: auth } = await loginAs('admin@bebosim.com.br');
    const res = await request(app)
      .post('/api/funcionarios')
      .set('Authorization', `Bearer ${auth.token}`)
      .send({
        nome: 'Rafael Nogueira',
        data_admissao: '2026-04-01',
        ctps: '100999-MG',
        cpf: '567.891.234-82',
        endereco_residencial: 'Av. Afonso Pena, 100 - BH/MG',
        email: 'rafael.nogueira@bebosim.com.br',
        cargo: 'VENDEDOR',
        telefones: [
          { numero: '(31) 99111-0001', tipo: 'CELULAR' },
          { numero: '(31) 3222-0001', tipo: 'RESIDENCIAL' }
        ]
      });
    expect(res.status).toBe(201);
    expect(res.body.data.telefones).toHaveLength(2);
  });

  it('CT-18 (ECU-07 FE-01/03): Rejeição de CPF inválido, CPF duplicado e sem telefone', async () => {
    const { body: auth } = await loginAs('admin@bebosim.com.br');
    const base = {
      nome: 'Teste Func',
      data_admissao: '2026-04-01',
      ctps: '100888-ES',
      cpf: '123.456.789-99',
      endereco_residencial: 'Rua X',
      email: 'teste.func@bebosim.com.br',
      cargo: 'VENDEDOR',
      telefones: [{ numero: '(27) 99000-0000' }]
    };
    expect((await request(app).post('/api/funcionarios').set('Authorization', `Bearer ${auth.token}`).send(base)).status).toBe(422);
    expect(
      (await request(app).post('/api/funcionarios').set('Authorization', `Bearer ${auth.token}`).send({ ...base, cpf: '345.678.912-28' }))
        .status
    ).toBe(409);
    expect(
      (await request(app).post('/api/funcionarios').set('Authorization', `Bearer ${auth.token}`).send({ ...base, cpf: '567.891.234-82', telefones: [] }))
        .status
    ).toBe(422);
  });

  // =========================================================================
  // ECU-08: Histórico de Gerência (CT-19 e CT-20)
  // =========================================================================
  it('CT-19 (ECU-08 FP): Designação e troca de gerente preservando histórico cronológico', async () => {
    const { body: auth } = await loginAs('admin@bebosim.com.br');
    const res = await request(app)
      .post('/api/equipes/1/gerencia')
      .set('Authorization', `Bearer ${auth.token}`)
      .send({ id_funcionario: 2, data_fim_anterior: '2026-05-31', data_inicio: '2026-06-01' });
    expect(res.status).toBe(201);
    expect(res.body.historico).toHaveLength(2);
    expect(res.body.historico[0].data_fim).toBe('2026-05-31');
    expect(res.body.historico[1].data_fim).toBeNull();
  });

  it('CT-20 (ECU-08 FE-01 / DEF-02): Bloqueio de data_fim anterior à data_inicio na gerência', async () => {
    const { body: auth } = await loginAs('admin@bebosim.com.br');
    const res = await request(app)
      .post('/api/equipes/1/gerencia')
      .set('Authorization', `Bearer ${auth.token}`)
      .send({ id_funcionario: 2, data_fim_anterior: '2026-02-28', data_inicio: '2026-03-02' });
    expect(res.status).toBe(422);
    expect(res.body.message).toContain('anterior à data de início');
  });

  // =========================================================================
  // ECU-09: Transferência e Histórico de Equipes (CT-21 e CT-22)
  // =========================================================================
  it('CT-21 (ECU-09 FP): Transferência de funcionário entre equipes preservando histórico', async () => {
    const { body: auth } = await loginAs('admin@bebosim.com.br');
    const res = await request(app)
      .post('/api/funcionarios/3/transferir')
      .set('Authorization', `Bearer ${auth.token}`)
      .send({ id_equipe_destino: 2, data_fim_atual: '2026-06-30', data_inicio_nova: '2026-07-01' });
    expect(res.status).toBe(201);
    expect(res.body.historico).toHaveLength(2);
    expect(res.body.historico[0].equipe_nome).toBe('Equipe Vitória Alpha');
    expect(res.body.historico[1].equipe_nome).toBe('Equipe Vitória Beta');
  });

  it('CT-22 (ECU-09 FE-01/02): Bloqueio de transferência para mesma equipe ou datas inválidas', async () => {
    const { body: auth } = await loginAs('admin@bebosim.com.br');
    const same = await request(app)
      .post('/api/funcionarios/3/transferir')
      .set('Authorization', `Bearer ${auth.token}`)
      .send({ id_equipe_destino: 1, data_fim_atual: '2026-06-30', data_inicio_nova: '2026-07-01' });
    expect(same.status).toBe(422);

    const badDate = await request(app)
      .post('/api/funcionarios/3/transferir')
      .set('Authorization', `Bearer ${auth.token}`)
      .send({ id_equipe_destino: 2, data_fim_atual: '2026-01-15', data_inicio_nova: '2026-02-05' });
    expect(badDate.status).toBe(422);
  });

  // =========================================================================
  // ECU-10: Clientes PJ (CT-23 e CT-24)
  // =========================================================================
  it('CT-23 (ECU-10 FP): Cadastro de cliente Pessoa Jurídica válido', async () => {
    const { body: auth } = await loginAs('vendedor1@bebosim.com.br');
    const res = await request(app)
      .post('/api/clientes')
      .set('Authorization', `Bearer ${auth.token}`)
      .send({
        razao_social: 'Empório das Bebidas Ltda',
        cnpj: '66.777.888/0001-81',
        endereco: 'Rua Central, 50',
        telefone: '(27) 3200-9900',
        pessoa_contato: 'Fernanda Dias'
      });
    expect(res.status).toBe(201);
    expect(res.body.data.cnpj).toBe('66.777.888/0001-81');
  });

  it('CT-24 (ECU-10 FE-01/02 / DEF-03): Bloqueio de Pessoa Física (CPF) e CNPJ com DV inválido', async () => {
    const { body: auth } = await loginAs('vendedor1@bebosim.com.br');
    const pf = await request(app)
      .post('/api/clientes')
      .set('Authorization', `Bearer ${auth.token}`)
      .send({
        razao_social: 'João da Silva PF',
        cnpj: '123.456.789-09',
        endereco: 'Rua A',
        telefone: '(27) 99999-0000',
        pessoa_contato: 'João'
      });
    expect(pf.status).toBe(422);
    expect(pf.body.message).toContain('Pessoas Jurídicas');

    const badCnpj = await request(app)
      .post('/api/clientes')
      .set('Authorization', `Bearer ${auth.token}`)
      .send({
        razao_social: 'Empresa DV Inválido',
        cnpj: '44.555.666/0001-99',
        endereco: 'Rua B',
        telefone: '(27) 3344-0000',
        pessoa_contato: 'Maria'
      });
    expect(badCnpj.status).toBe(422);
    expect(badCnpj.body.message).toContain('CNPJ inválido');
  });

  // =========================================================================
  // ECU-11 & ECU-12: Pedidos de Venda e Campanhas (CT-25 a CT-33)
  // =========================================================================
  it('CT-25 (ECU-11 FP): Emissão de pedido multiproduto com preço normal e baixa de estoque', async () => {
    const { body: auth } = await loginAs('vendedor1@bebosim.com.br');
    const res = await request(app)
      .post('/api/pedidos')
      .set('Authorization', `Bearer ${auth.token}`)
      .send({
        id_cliente: 1,
        data_emissao: '2026-11-15',
        itens: [
          { id_produto: 1, quantidade_vendida: 100 }, // 100 * 4.50 = 450 (comissão 5% = 22.50)
          { id_produto: 3, quantidade_vendida: 50 }   // 50 * 3.00 = 150 (comissão 4% = 6.00)
        ]
      });
    expect(res.status).toBe(201);
    expect(res.body.data.valor_total).toBe(600);
    expect(res.body.data.valor_comissao_total).toBe(28.5);

    const p1 = store.db.prepare('SELECT quantidade_estoque FROM produto WHERE id_produto = 1').get() as { quantidade_estoque: number };
    const p3 = store.db.prepare('SELECT quantidade_estoque FROM produto WHERE id_produto = 3').get() as { quantidade_estoque: number };
    expect(p1.quantidade_estoque).toBe(4900);
    expect(p3.quantidade_estoque).toBe(3950);
  });

  it('CT-26 & CT-30 (ECU-11 + ECU-12 FP): Campanha válida e aplicação automática de preço promocional', async () => {
    const { body: mkt } = await loginAs('marketing@bebosim.com.br');
    const camp = await request(app)
      .post('/api/campanhas')
      .set('Authorization', `Bearer ${mkt.token}`)
      .send({
        nome: 'Verão BeboSim 2026',
        data_inicio: '2026-12-01',
        data_fim: '2026-12-31',
        garoto_propaganda: 'Ronaldinho',
        itens: [
          { id_produto: 1, preco_promocional: 3.8 },
          { id_produto: 3, preco_promocional: 2.5 }
        ]
      });
    expect(camp.status).toBe(201);

    const { body: vend } = await loginAs('vendedor1@bebosim.com.br');
    const ped = await request(app)
      .post('/api/pedidos')
      .set('Authorization', `Bearer ${vend.token}`)
      .send({
        id_cliente: 1,
        data_emissao: '2026-12-10',
        itens: [{ id_produto: 1, quantidade_vendida: 10 }]
      });
    expect(ped.status).toBe(201);
    expect(ped.body.data.valor_total).toBe(38);
    expect(ped.body.data.itens[0].id_campanha_aplicada).toBe(camp.body.data.id_campanha);
  });

  it('CT-27 (ECU-11 FE-01/02): Bloqueio de pedido sem itens e item com quantidade 0', async () => {
    const { body: auth } = await loginAs('vendedor1@bebosim.com.br');
    const empty = await request(app)
      .post('/api/pedidos')
      .set('Authorization', `Bearer ${auth.token}`)
      .send({ id_cliente: 1, itens: [] });
    expect(empty.status).toBe(422);

    const zero = await request(app)
      .post('/api/pedidos')
      .set('Authorization', `Bearer ${auth.token}`)
      .send({ id_cliente: 1, itens: [{ id_produto: 1, quantidade_vendida: 0 }] });
    expect(zero.status).toBe(422);
  });

  it('CT-28 (ECU-11 FE-03): Valor limite — bloqueio de pedido com quantidade estoque + 1', async () => {
    const { body: auth } = await loginAs('vendedor1@bebosim.com.br');
    const res = await request(app)
      .post('/api/pedidos')
      .set('Authorization', `Bearer ${auth.token}`)
      .send({ id_cliente: 1, itens: [{ id_produto: 4, quantidade_vendida: 2501 }] }); // estoque Guaraná Light = 2500
    expect(res.status).toBe(409);
    const p4 = store.db.prepare('SELECT quantidade_estoque FROM produto WHERE id_produto = 4').get() as { quantidade_estoque: number };
    expect(p4.quantidade_estoque).toBe(2500);
  });

  it('CT-29 (ECU-11 FE-03 / DEF-04): Concorrência ACID — dois pedidos simultâneos de 80 un. contra estoque 100', async () => {
    store.db.prepare('UPDATE produto SET quantidade_estoque = 100 WHERE id_produto = 1').run();
    const { body: v1 } = await loginAs('vendedor1@bebosim.com.br');
    const { body: v2 } = await loginAs('vendedor2@bebosim.com.br');

    const [r1, r2] = await Promise.all([
      request(app)
        .post('/api/pedidos')
        .set('Authorization', `Bearer ${v1.token}`)
        .send({ id_cliente: 1, itens: [{ id_produto: 1, quantidade_vendida: 80 }] }),
      request(app)
        .post('/api/pedidos')
        .set('Authorization', `Bearer ${v2.token}`)
        .send({ id_cliente: 2, itens: [{ id_produto: 1, quantidade_vendida: 80 }] })
    ]);

    const statuses = [r1.status, r2.status].sort();
    expect(statuses).toEqual([201, 409]);
    const p1 = store.db.prepare('SELECT quantidade_estoque FROM produto WHERE id_produto = 1').get() as { quantidade_estoque: number };
    expect(p1.quantidade_estoque).toBe(20); // Nunca -60!
  });

  it('CT-31 (ECU-12 FE-02 / DEF-05): Valor limite — rejeição de preço promocional igual ao preço normal', async () => {
    const { body: mkt } = await loginAs('marketing@bebosim.com.br');
    const res = await request(app)
      .post('/api/campanhas')
      .set('Authorization', `Bearer ${mkt.token}`)
      .send({
        nome: 'Campanha Limite Igual',
        data_inicio: '2026-12-01',
        data_fim: '2026-12-31',
        garoto_propaganda: 'Guga',
        itens: [{ id_produto: 1, preco_promocional: 4.5 }] // igual ao preço normal 4.50
      });
    expect(res.status).toBe(422);
    expect(res.body.message).toContain('inferior ao preço normal');
  });

  it('CT-32 (ECU-12 FE-01): Rejeição de campanha com data_fim < data_inicio', async () => {
    const { body: mkt } = await loginAs('marketing@bebosim.com.br');
    const res = await request(app)
      .post('/api/campanhas')
      .set('Authorization', `Bearer ${mkt.token}`)
      .send({
        nome: 'Campanha Invertida',
        data_inicio: '2026-12-20',
        data_fim: '2026-12-10',
        garoto_propaganda: 'Pelé',
        itens: [{ id_produto: 1, preco_promocional: 3.9 }]
      });
    expect(res.status).toBe(422);
  });

  it('CT-33 (ECU-12 + ECU-11): Sobreposição de duas campanhas ativas — aplicação do menor preço', async () => {
    const { body: mkt } = await loginAs('marketing@bebosim.com.br');
    await request(app)
      .post('/api/campanhas')
      .set('Authorization', `Bearer ${mkt.token}`)
      .send({
        nome: 'Verão BeboSim',
        data_inicio: '2026-12-01',
        data_fim: '2026-12-31',
        garoto_propaganda: 'Ronaldinho',
        itens: [{ id_produto: 1, preco_promocional: 3.8 }]
      });
    const camp2 = await request(app)
      .post('/api/campanhas')
      .set('Authorization', `Bearer ${mkt.token}`)
      .send({
        nome: 'Festival de Verão',
        data_inicio: '2026-12-05',
        data_fim: '2026-12-25',
        garoto_propaganda: 'Neymar',
        itens: [{ id_produto: 1, preco_promocional: 3.5 }]
      });
    expect(camp2.status).toBe(201);

    const { body: vend } = await loginAs('vendedor1@bebosim.com.br');
    const ped = await request(app)
      .post('/api/pedidos')
      .set('Authorization', `Bearer ${vend.token}`)
      .send({ id_cliente: 1, data_emissao: '2026-12-15', itens: [{ id_produto: 1, quantidade_vendida: 10 }] });
    expect(ped.status).toBe(201);
    expect(ped.body.data.valor_total).toBe(35);
    expect(ped.body.data.itens[0].id_campanha_aplicada).toBe(camp2.body.data.id_campanha);
  });

  // =========================================================================
  // ECU-13: Relatórios Gerenciais e RBAC (CT-34 e CT-35)
  // =========================================================================
  it('CT-34 (ECU-13 FP/FA-01): Emissão e exportação CSV de relatório consolidado', async () => {
    const { body: vend } = await loginAs('vendedor1@bebosim.com.br');
    await request(app)
      .post('/api/pedidos')
      .set('Authorization', `Bearer ${vend.token}`)
      .send({ id_cliente: 1, data_emissao: '2026-11-20', itens: [{ id_produto: 1, quantidade_vendida: 10 }] });

    const { body: admin } = await loginAs('admin@bebosim.com.br');
    const jsonRel = await request(app)
      .get('/api/relatorios/gerencia-consolidado?data_inicial=2026-11-01&data_final=2026-11-30')
      .set('Authorization', `Bearer ${admin.token}`);
    expect(jsonRel.status).toBe(200);
    expect(jsonRel.body.vendas_por_vendedor[0].total_vendas).toBe(45);

    const csvRel = await request(app)
      .get('/api/relatorios/gerencia-consolidado?formato=csv')
      .set('Authorization', `Bearer ${admin.token}`);
    expect(csvRel.status).toBe(200);
    expect(csvRel.text).toContain('Vendedor;Equipe;Regiao;TotalPedidos;TotalVendas;TotalComissao');
  });

  it('CT-35 (ECU-13 FE-01/03): Filtro de período invertido e bloqueio RBAC HTTP 403 para Vendedor', async () => {
    const { body: admin } = await loginAs('admin@bebosim.com.br');
    const badPeriod = await request(app)
      .get('/api/relatorios/gerencia-consolidado?data_inicial=2026-12-31&data_final=2026-12-01')
      .set('Authorization', `Bearer ${admin.token}`);
    expect(badPeriod.status).toBe(422);

    const { body: vend } = await loginAs('vendedor1@bebosim.com.br');
    const forbidden = await request(app)
      .get('/api/relatorios/gerencia-consolidado')
      .set('Authorization', `Bearer ${vend.token}`);
    expect(forbidden.status).toBe(403);
  });

  it('Consultas gerais, /api/health, /api/auth/me e /api/qa/reset-seed (cobertura operacional)', async () => {
    expect((await request(app).get('/api/health')).status).toBe(200);
    expect((await request(app).get('/api/produtos')).status).toBe(401);
    expect((await request(app).get('/api/produtos').set('Authorization', 'Bearer token_invalido')).status).toBe(401);

    const { body: admin } = await loginAs('admin@bebosim.com.br');
    const h = { Authorization: `Bearer ${admin.token}` };
    for (const ep of [
      '/api/auth/me',
      '/api/produtos?ativo=1',
      '/api/unidades',
      '/api/producao?id_unidade=1',
      '/api/embalagens',
      '/api/regioes',
      '/api/equipes',
      '/api/equipes/1/gerencia',
      '/api/funcionarios',
      '/api/funcionarios/3/historico-equipes',
      '/api/clientes',
      '/api/pedidos',
      '/api/campanhas'
    ]) {
      const r = await request(app).get(ep).set(h);
      expect(r.status).toBe(200);
    }
    const delLink = await request(app).delete('/api/producao/2/1').set(h);
    expect(delLink.status).toBe(200);

    const reset = await request(app).post('/api/qa/reset-seed').set(h);
    expect(reset.status).toBe(200);
    expect(store.isEmpty()).toBe(false);
  });
});
