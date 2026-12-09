import { Router, type Request, type Response } from 'express';
import type { BeboSimDatabase } from './database.js';
import { requireAuth, requireRoles, signToken, verifyPassword, type UserRole } from './auth.js';
import {
  calculateOrderTotals,
  formatCNPJ,
  formatCPF,
  isDateRangeValid,
  isIsoDate,
  isValidCNPJ,
  isValidCPF,
  isValidEmail,
  onlyDigits,
  resolveEffectivePrice,
  validateEmbalagemInput,
  validateProdutoInput
} from './validators.js';
import { logAudit } from './audit.js';

function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function handleSqliteUnique(err: unknown, res: Response, fallbackMessage: string): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes('UNIQUE constraint failed')) {
    res.status(409).json({ message: fallbackMessage, detail: msg });
    return true;
  }
  if (msg.includes('RN-05')) {
    res.status(422).json({ message: 'Não é permitido alterar a região de uma equipe já cadastrada (RN-05).' });
    return true;
  }
  if (msg.includes('CHECK constraint failed')) {
    res.status(422).json({ message: fallbackMessage, detail: msg });
    return true;
  }
  return false;
}

export function createApiRouter(store: BeboSimDatabase): Router {
  const router = Router();
  const db = store.db;

  // =========================================================================
  // HEALTH & DEMO / QA UTILITIES
  // =========================================================================
  router.get('/health', (_req, res) => {
    const counts = {
      produtos: (db.prepare('SELECT COUNT(*) as c FROM produto').get() as { c: number }).c,
      unidades: (db.prepare('SELECT COUNT(*) as c FROM unidade_producao').get() as { c: number }).c,
      equipes: (db.prepare('SELECT COUNT(*) as c FROM equipe_venda').get() as { c: number }).c,
      clientes: (db.prepare('SELECT COUNT(*) as c FROM cliente_pj').get() as { c: number }).c,
      pedidos: (db.prepare('SELECT COUNT(*) as c FROM pedido_venda').get() as { c: number }).c,
      campanhas: (db.prepare('SELECT COUNT(*) as c FROM campanha_publicitaria').get() as { c: number }).c
    };
    res.json({ status: 'ok', app: 'BeboSim', version: '1.0.0', db: 'sqlite-acid', counts });
  });

  // =========================================================================
  // ECU-01 / RF-13: AUTENTICAÇÃO E CONTROLE DE ACESSO (RBAC)
  // =========================================================================
  router.post('/auth/login', (req: Request, res: Response) => {
    const { email, senha } = req.body ?? {};
    if (!email || !senha) {
      res.status(400).json({ message: 'Informe e-mail e senha para autenticar.' });
      return;
    }

    const userRow = db
      .prepare('SELECT * FROM usuario WHERE LOWER(email) = LOWER(?)')
      .get(String(email).trim()) as
      | {
          id_usuario: number;
          nome: string;
          email: string;
          senha_hash: string;
          perfil: UserRole;
          id_funcionario: number | null;
          ativo: number;
          tentativas_falhas: number;
          bloqueado_ate: string | null;
        }
      | undefined;

    if (!userRow) {
      res.status(401).json({ message: 'Credenciais inválidas. Verifique seu e-mail e senha.' });
      return;
    }

    if (!userRow.ativo) {
      res.status(403).json({ message: 'Usuário inativo. Contate o administrador.' });
      return;
    }

    if (userRow.bloqueado_ate && new Date(userRow.bloqueado_ate).getTime() > Date.now()) {
      res.status(423).json({
        message: 'Conta bloqueada temporariamente por excesso de tentativas. Tente novamente em 15 minutos.'
      });
      return;
    }

    const ok = verifyPassword(String(senha), userRow.senha_hash);
    if (!ok) {
      const nextAttempts = userRow.tentativas_falhas + 1;
      if (nextAttempts >= 5) {
        const lockUntil = new Date(Date.now() + 15 * 60 * 1000).toISOString();
        db.prepare('UPDATE usuario SET tentativas_falhas = ?, bloqueado_ate = ? WHERE id_usuario = ?').run(
          nextAttempts,
          lockUntil,
          userRow.id_usuario
        );
        logAudit(db, undefined, 'USUARIO', 'BLOQUEIO_LOGIN', { email: userRow.email, tentativas: nextAttempts });
        res.status(423).json({
          message: 'Conta bloqueada temporariamente por excesso de tentativas. Tente novamente em 15 minutos.'
        });
        return;
      }
      db.prepare('UPDATE usuario SET tentativas_falhas = ? WHERE id_usuario = ?').run(nextAttempts, userRow.id_usuario);
      res.status(401).json({ message: 'Credenciais inválidas. Verifique seu e-mail e senha.' });
      return;
    }

    db.prepare('UPDATE usuario SET tentativas_falhas = 0, bloqueado_ate = NULL WHERE id_usuario = ?').run(
      userRow.id_usuario
    );

    const authUser = {
      id_usuario: userRow.id_usuario,
      nome: userRow.nome,
      email: userRow.email,
      perfil: userRow.perfil,
      id_funcionario: userRow.id_funcionario
    };
    const token = signToken(authUser);
    logAudit(db, authUser, 'USUARIO', 'LOGIN', { perfil: authUser.perfil });

    res.json({ token, usuario: authUser });
  });

  router.get('/auth/me', requireAuth, (req, res) => {
    res.json({ usuario: req.user });
  });

  // =========================================================================
  // ECU-02 / RF-01: PRODUTOS LÍQUIDOS
  // =========================================================================
  router.get('/produtos', requireAuth, (req, res) => {
    const onlyActive = req.query.ativo === '1' || req.query.ativo === 'true';
    const sql = onlyActive ? 'SELECT * FROM produto WHERE ativo = 1 ORDER BY id_produto' : 'SELECT * FROM produto ORDER BY id_produto';
    const rows = db.prepare(sql).all();
    res.json(rows);
  });

  router.post(
    '/produtos',
    requireAuth,
    requireRoles('GERENTE_GERAL', 'ANALISTA_PRODUCAO'),
    (req, res) => {
      const errors = validateProdutoInput(req.body ?? {});
      if (errors.length) {
        res.status(422).json({ message: errors[0].message, errors });
        return;
      }
      const { nome, quantidade_estoque, preco_normal_atual, percentual_comissao, formula_producao } = req.body;
      try {
        const result = db
          .prepare(
            `INSERT INTO produto (nome, quantidade_estoque, preco_normal_atual, percentual_comissao, formula_producao, ativo)
             VALUES (?, ?, ?, ?, ?, 1)`
          )
          .run(
            String(nome).trim(),
            Number(quantidade_estoque),
            Number(preco_normal_atual),
            Number(percentual_comissao),
            String(formula_producao).trim()
          );
        const created = db.prepare('SELECT * FROM produto WHERE id_produto = ?').get(result.lastInsertRowid);
        logAudit(db, req.user, 'PRODUTO', 'CRIAR', { id_produto: result.lastInsertRowid, nome });
        res.status(201).json({ message: 'Produto cadastrado com sucesso.', data: created });
      } catch (err) {
        if (!handleSqliteUnique(err, res, 'Já existe um produto cadastrado com este nome.')) {
          res.status(500).json({ message: 'Erro ao cadastrar produto.' });
        }
      }
    }
  );

  router.put(
    '/produtos/:id',
    requireAuth,
    requireRoles('GERENTE_GERAL', 'ANALISTA_PRODUCAO'),
    (req, res) => {
      const id = Number(req.params.id);
      const existing = db.prepare('SELECT * FROM produto WHERE id_produto = ?').get(id) as Record<string, unknown> | undefined;
      if (!existing) {
        res.status(404).json({ message: 'Produto não encontrado.' });
        return;
      }
      const merged = {
        nome: req.body?.nome ?? existing.nome,
        quantidade_estoque: req.body?.quantidade_estoque ?? existing.quantidade_estoque,
        preco_normal_atual: req.body?.preco_normal_atual ?? existing.preco_normal_atual,
        percentual_comissao: req.body?.percentual_comissao ?? existing.percentual_comissao,
        formula_producao: req.body?.formula_producao ?? existing.formula_producao
      };
      const errors = validateProdutoInput(merged as never);
      if (errors.length) {
        res.status(422).json({ message: errors[0].message, errors });
        return;
      }
      try {
        db.prepare(
          `UPDATE produto
           SET nome = ?, quantidade_estoque = ?, preco_normal_atual = ?, percentual_comissao = ?, formula_producao = ?
           WHERE id_produto = ?`
        ).run(
          String(merged.nome).trim(),
          Number(merged.quantidade_estoque),
          Number(merged.preco_normal_atual),
          Number(merged.percentual_comissao),
          String(merged.formula_producao).trim(),
          id
        );
        const updated = db.prepare('SELECT * FROM produto WHERE id_produto = ?').get(id);
        logAudit(db, req.user, 'PRODUTO', 'ALTERAR', {
          id_produto: id,
          preco_anterior: existing.preco_normal_atual,
          preco_novo: merged.preco_normal_atual
        });
        res.json({ message: 'Produto atualizado com sucesso.', data: updated });
      } catch (err) {
        if (!handleSqliteUnique(err, res, 'Já existe um produto cadastrado com este nome.')) {
          res.status(500).json({ message: 'Erro ao atualizar produto.' });
        }
      }
    }
  );

  router.patch(
    '/produtos/:id/inativar',
    requireAuth,
    requireRoles('GERENTE_GERAL', 'ANALISTA_PRODUCAO'),
    (req, res) => {
      const id = Number(req.params.id);
      const existing = db.prepare('SELECT * FROM produto WHERE id_produto = ?').get(id);
      if (!existing) {
        res.status(404).json({ message: 'Produto não encontrado.' });
        return;
      }
      db.prepare('UPDATE produto SET ativo = 0 WHERE id_produto = ?').run(id);
      logAudit(db, req.user, 'PRODUTO', 'INATIVAR', { id_produto: id });
      res.json({ message: 'Produto inativado logicamente (RN-12).', data: db.prepare('SELECT * FROM produto WHERE id_produto = ?').get(id) });
    }
  );

  // =========================================================================
  // ECU-03 / RF-02: UNIDADES DE PRODUÇÃO (FÁBRICAS)
  // =========================================================================
  router.get('/unidades', requireAuth, (_req, res) => {
    res.json(db.prepare('SELECT * FROM unidade_producao ORDER BY id_unidade').all());
  });

  router.post(
    '/unidades',
    requireAuth,
    requireRoles('GERENTE_GERAL'),
    (req, res) => {
      const { nome, endereco, cnpj, area_construida, telefone } = req.body ?? {};
      if (!nome?.trim() || !endereco?.trim() || !telefone?.trim() || !cnpj?.trim()) {
        res.status(422).json({ message: 'Todos os campos obrigatórios da unidade devem ser preenchidos.' });
        return;
      }
      if (!isValidCNPJ(cnpj)) {
        res.status(422).json({ message: 'CNPJ inválido.' });
        return;
      }
      if (Number(area_construida) <= 0 || Number.isNaN(Number(area_construida))) {
        res.status(422).json({ message: 'A área construída deve ser maior que zero.' });
        return;
      }
      const formattedCnpj = formatCNPJ(cnpj);
      try {
        const result = db
          .prepare(
            `INSERT INTO unidade_producao (nome, endereco, cnpj, area_construida, telefone, ativo)
             VALUES (?, ?, ?, ?, ?, 1)`
          )
          .run(String(nome).trim(), String(endereco).trim(), formattedCnpj, Number(area_construida), String(telefone).trim());
        const created = db.prepare('SELECT * FROM unidade_producao WHERE id_unidade = ?').get(result.lastInsertRowid);
        logAudit(db, req.user, 'UNIDADE_PRODUCAO', 'CRIAR', { id_unidade: result.lastInsertRowid, cnpj: formattedCnpj });
        res.status(201).json({ message: 'Unidade de produção cadastrada com sucesso.', data: created });
      } catch (err) {
        if (!handleSqliteUnique(err, res, 'CNPJ já cadastrado para outra unidade de produção.')) {
          res.status(500).json({ message: 'Erro ao cadastrar unidade de produção.' });
        }
      }
    }
  );

  // =========================================================================
  // ECU-04 / RF-03: ASSOCIAÇÃO N:M PRODUTO × UNIDADE DE PRODUÇÃO
  // =========================================================================
  router.get('/producao', requireAuth, (req, res) => {
    const idUnidade = req.query.id_unidade ? Number(req.query.id_unidade) : null;
    const idProduto = req.query.id_produto ? Number(req.query.id_produto) : null;
    let sql = `
      SELECT pu.id_produto, p.nome AS produto_nome, pu.id_unidade, u.nome AS unidade_nome, pu.data_vinculo
      FROM produto_unidade pu
      JOIN produto p ON p.id_produto = pu.id_produto
      JOIN unidade_producao u ON u.id_unidade = pu.id_unidade
    `;
    const params: number[] = [];
    const where: string[] = [];
    if (idUnidade) {
      where.push('pu.id_unidade = ?');
      params.push(idUnidade);
    }
    if (idProduto) {
      where.push('pu.id_produto = ?');
      params.push(idProduto);
    }
    if (where.length) sql += ` WHERE ${where.join(' AND ')}`;
    sql += ' ORDER BY u.id_unidade, p.id_produto';
    res.json(db.prepare(sql).all(...params));
  });

  router.post(
    '/producao',
    requireAuth,
    requireRoles('GERENTE_GERAL', 'ANALISTA_PRODUCAO'),
    (req, res) => {
      const id_produto = Number(req.body?.id_produto);
      const id_unidade = Number(req.body?.id_unidade);
      const prod = db.prepare('SELECT ativo FROM produto WHERE id_produto = ?').get(id_produto) as { ativo: number } | undefined;
      const unid = db.prepare('SELECT ativo FROM unidade_producao WHERE id_unidade = ?').get(id_unidade) as { ativo: number } | undefined;
      if (!prod || !unid || !prod.ativo || !unid.ativo) {
        res.status(422).json({ message: 'Somente produtos e unidades ativos podem ser vinculados.' });
        return;
      }
      try {
        db.prepare('INSERT INTO produto_unidade (id_produto, id_unidade) VALUES (?, ?)').run(id_produto, id_unidade);
        logAudit(db, req.user, 'PRODUTO_UNIDADE', 'VINCULAR', { id_produto, id_unidade });
        res.status(201).json({ message: 'Vínculo produto × unidade cadastrado com sucesso.' });
      } catch (err) {
        if (!handleSqliteUnique(err, res, 'Este produto já está associado à unidade de produção selecionada (RN-03).')) {
          res.status(500).json({ message: 'Erro ao vincular produto à unidade.' });
        }
      }
    }
  );

  router.delete(
    '/producao/:id_produto/:id_unidade',
    requireAuth,
    requireRoles('GERENTE_GERAL', 'ANALISTA_PRODUCAO'),
    (req, res) => {
      db.prepare('DELETE FROM produto_unidade WHERE id_produto = ? AND id_unidade = ?').run(
        Number(req.params.id_produto),
        Number(req.params.id_unidade)
      );
      res.json({ message: 'Vínculo removido.' });
    }
  );

  // =========================================================================
  // ECU-05 / RF-04 & RF-05: EMBALAGENS E VÍNCULO N:M COM PRODUTOS
  // =========================================================================
  router.get('/embalagens', requireAuth, (_req, res) => {
    const embalagens = db.prepare('SELECT * FROM embalagem ORDER BY id_embalagem').all() as Array<Record<string, unknown>>;
    const links = db
      .prepare(
        `SELECT pe.id_embalagem, pe.id_produto, p.nome AS produto_nome
         FROM produto_embalagem pe
         JOIN produto p ON p.id_produto = pe.id_produto`
      )
      .all() as Array<{ id_embalagem: number; id_produto: number; produto_nome: string }>;

    const result = embalagens.map((e) => ({
      ...e,
      produtos: links.filter((l) => l.id_embalagem === e.id_embalagem)
    }));
    res.json(result);
  });

  router.post(
    '/embalagens',
    requireAuth,
    requireRoles('GERENTE_GERAL', 'ANALISTA_PRODUCAO'),
    (req, res) => {
      const errors = validateEmbalagemInput(req.body ?? {});
      if (errors.length) {
        res.status(422).json({ message: errors[0].message, errors });
        return;
      }
      const { nome, tipo_material, custo_unitario, volume, unidade_volume } = req.body;
      try {
        const result = db
          .prepare(
            `INSERT INTO embalagem (nome, tipo_material, custo_unitario, volume, unidade_volume, ativo)
             VALUES (?, ?, ?, ?, ?, 1)`
          )
          .run(String(nome).trim(), String(tipo_material).trim(), Number(custo_unitario), Number(volume), String(unidade_volume));
        const created = db.prepare('SELECT * FROM embalagem WHERE id_embalagem = ?').get(result.lastInsertRowid);
        res.status(201).json({ message: 'Embalagem cadastrada com sucesso.', data: created });
      } catch (err) {
        if (!handleSqliteUnique(err, res, 'Já existe uma embalagem cadastrada com este nome.')) {
          res.status(500).json({ message: 'Erro ao cadastrar embalagem.' });
        }
      }
    }
  );

  router.post(
    '/embalagens/:id_embalagem/produtos',
    requireAuth,
    requireRoles('GERENTE_GERAL', 'ANALISTA_PRODUCAO'),
    (req, res) => {
      const id_embalagem = Number(req.params.id_embalagem);
      const id_produto = Number(req.body?.id_produto);
      try {
        db.prepare('INSERT INTO produto_embalagem (id_produto, id_embalagem) VALUES (?, ?)').run(id_produto, id_embalagem);
        res.status(201).json({ message: 'Embalagem vinculada ao produto com sucesso.' });
      } catch (err) {
        if (!handleSqliteUnique(err, res, 'Esta embalagem já está vinculada ao produto selecionado (RN-04).')) {
          res.status(500).json({ message: 'Erro ao vincular embalagem.' });
        }
      }
    }
  );

  // =========================================================================
  // ECU-06 / RF-06: REGIÕES E EQUIPES DE VENDAS (IMUTABILIDADE RN-05)
  // =========================================================================
  router.get('/regioes', requireAuth, (_req, res) => {
    res.json(db.prepare('SELECT * FROM regiao ORDER BY id_regiao').all());
  });

  router.post('/regioes', requireAuth, requireRoles('GERENTE_GERAL'), (req, res) => {
    const { nome, uf_referencia } = req.body ?? {};
    if (!nome?.trim() || !uf_referencia?.trim()) {
      res.status(422).json({ message: 'Nome da região e UF de referência são obrigatórios.' });
      return;
    }
    try {
      const r = db
        .prepare('INSERT INTO regiao (nome, uf_referencia) VALUES (?, ?)')
        .run(String(nome).trim(), String(uf_referencia).trim().toUpperCase());
      res.status(201).json({ message: 'Região cadastrada com sucesso.', data: db.prepare('SELECT * FROM regiao WHERE id_regiao = ?').get(r.lastInsertRowid) });
    } catch (err) {
      if (!handleSqliteUnique(err, res, 'Já existe uma região com este nome.')) {
        res.status(500).json({ message: 'Erro ao cadastrar região.' });
      }
    }
  });

  router.get('/equipes', requireAuth, (_req, res) => {
    const rows = db
      .prepare(
        `SELECT e.*, r.nome AS regiao_nome, r.uf_referencia,
                (SELECT f.nome FROM historico_gerencia hg JOIN funcionario f ON f.id_funcionario = hg.id_funcionario
                 WHERE hg.id_equipe = e.id_equipe AND hg.data_fim IS NULL LIMIT 1) AS gerente_atual
         FROM equipe_venda e
         JOIN regiao r ON r.id_regiao = e.id_regiao
         ORDER BY e.id_equipe`
      )
      .all();
    res.json(rows);
  });

  router.post('/equipes', requireAuth, requireRoles('GERENTE_GERAL'), (req, res) => {
    const { nome, id_regiao } = req.body ?? {};
    if (!nome?.trim() || !id_regiao) {
      res.status(422).json({ message: 'Nome da equipe e região de atendimento são obrigatórios (RN-05).' });
      return;
    }
    const reg = db.prepare('SELECT * FROM regiao WHERE id_regiao = ?').get(Number(id_regiao));
    if (!reg) {
      res.status(422).json({ message: 'Região informada não existe.' });
      return;
    }
    try {
      const r = db
        .prepare('INSERT INTO equipe_venda (nome, id_regiao, ativo) VALUES (?, ?, 1)')
        .run(String(nome).trim(), Number(id_regiao));
      const created = db
        .prepare('SELECT e.*, r.nome AS regiao_nome FROM equipe_venda e JOIN regiao r ON r.id_regiao = e.id_regiao WHERE e.id_equipe = ?')
        .get(r.lastInsertRowid);
      res.status(201).json({ message: 'Equipe cadastrada com sucesso.', data: created });
    } catch (err) {
      if (!handleSqliteUnique(err, res, 'Já existe uma equipe cadastrada com este nome.')) {
        res.status(500).json({ message: 'Erro ao cadastrar equipe.' });
      }
    }
  });

  router.put('/equipes/:id', requireAuth, requireRoles('GERENTE_GERAL'), (req, res) => {
    const id = Number(req.params.id);
    const existing = db.prepare('SELECT * FROM equipe_venda WHERE id_equipe = ?').get(id) as
      | { id_equipe: number; nome: string; id_regiao: number; ativo: number }
      | undefined;
    if (!existing) {
      res.status(404).json({ message: 'Equipe não encontrada.' });
      return;
    }
    // RN-05: Bloqueio explícito no serviço + reforçado pelo trigger no SQLite!
    if (req.body?.id_regiao !== undefined && Number(req.body.id_regiao) !== existing.id_regiao) {
      res.status(422).json({ message: 'Não é permitido alterar a região de uma equipe já cadastrada (RN-05).' });
      return;
    }
    const novoNome = req.body?.nome ? String(req.body.nome).trim() : existing.nome;
    try {
      db.prepare('UPDATE equipe_venda SET nome = ? WHERE id_equipe = ?').run(novoNome, id);
      res.json({ message: 'Equipe atualizada com sucesso.', data: db.prepare('SELECT * FROM equipe_venda WHERE id_equipe = ?').get(id) });
    } catch (err) {
      if (!handleSqliteUnique(err, res, 'Já existe uma equipe com este nome.')) {
        res.status(500).json({ message: 'Erro ao atualizar equipe.' });
      }
    }
  });

  // =========================================================================
  // ECU-07 / RF-07: FUNCIONÁRIOS (VENDEDORES E GERENTES + TELEFONES)
  // =========================================================================
  router.get('/funcionarios', requireAuth, (_req, res) => {
    const funcs = db.prepare('SELECT * FROM funcionario ORDER BY id_funcionario').all() as Array<Record<string, unknown>>;
    const tels = db.prepare('SELECT * FROM telefone_funcionario').all() as Array<{ id_funcionario: number; numero: string; tipo: string }>;
    const allocs = db
      .prepare(
        `SELECT he.id_funcionario, e.id_equipe, e.nome AS equipe_nome, r.nome AS regiao_nome
         FROM historico_equipe_funcionario he
         JOIN equipe_venda e ON e.id_equipe = he.id_equipe
         JOIN regiao r ON r.id_regiao = e.id_regiao
         WHERE he.data_fim IS NULL`
      )
      .all() as Array<{ id_funcionario: number; id_equipe: number; equipe_nome: string; regiao_nome: string }>;

    res.json(
      funcs.map((f) => ({
        ...f,
        telefones: tels.filter((t) => t.id_funcionario === f.id_funcionario),
        equipe_atual: allocs.find((a) => a.id_funcionario === f.id_funcionario) ?? null
      }))
    );
  });

  router.post('/funcionarios', requireAuth, requireRoles('GERENTE_GERAL'), (req, res) => {
    const { nome, data_admissao, ctps, cpf, endereco_residencial, email, cargo, telefones } = req.body ?? {};
    if (!nome?.trim() || !ctps?.trim() || !endereco_residencial?.trim() || !isIsoDate(data_admissao)) {
      res.status(422).json({ message: 'Campos obrigatórios de funcionário ausentes ou data de admissão inválida.' });
      return;
    }
    if (!['VENDEDOR', 'GERENTE'].includes(String(cargo))) {
      res.status(422).json({ message: 'Cargo deve ser VENDEDOR ou GERENTE.' });
      return;
    }
    if (!isValidCPF(cpf)) {
      res.status(422).json({ message: 'CPF inválido (RN-06).' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(422).json({ message: 'E-mail de contato inválido (RN-06).' });
      return;
    }
    if (!Array.isArray(telefones) || telefones.length === 0 || telefones.some((t: { numero?: string }) => !t?.numero?.trim())) {
      res.status(422).json({ message: 'É obrigatório informar ao menos um telefone de contato (RN-06).' });
      return;
    }
    const formattedCpf = formatCPF(cpf);
    try {
      const createdId = store.transaction(() => {
        const r = db
          .prepare(
            `INSERT INTO funcionario (nome, data_admissao, ctps, cpf, endereco_residencial, email, cargo, ativo)
             VALUES (?, ?, ?, ?, ?, ?, ?, 1)`
          )
          .run(
            String(nome).trim(),
            data_admissao,
            String(ctps).trim(),
            formattedCpf,
            String(endereco_residencial).trim(),
            String(email).trim(),
            cargo
          );
        const insTel = db.prepare('INSERT INTO telefone_funcionario (id_funcionario, numero, tipo) VALUES (?, ?, ?)');
        for (const t of telefones as Array<{ numero: string; tipo?: string }>) {
          insTel.run(r.lastInsertRowid, String(t.numero).trim(), (t.tipo || 'CELULAR').toUpperCase());
        }
        return Number(r.lastInsertRowid);
      });
      const func = db.prepare('SELECT * FROM funcionario WHERE id_funcionario = ?').get(createdId);
      const tels = db.prepare('SELECT * FROM telefone_funcionario WHERE id_funcionario = ?').all(createdId);
      res.status(201).json({ message: 'Funcionário cadastrado com sucesso.', data: { ...(func as object), telefones: tels } });
    } catch (err) {
      if (!handleSqliteUnique(err, res, 'CPF, CTPS ou e-mail já cadastrado no sistema (RN-06).')) {
        res.status(500).json({ message: 'Erro ao cadastrar funcionário.' });
      }
    }
  });

  // =========================================================================
  // ECU-08 / RF-08: HISTÓRICO DE GERÊNCIA DE EQUIPES (RN-07)
  // =========================================================================
  router.get('/equipes/:id/gerencia', requireAuth, (req, res) => {
    const rows = db
      .prepare(
        `SELECT hg.*, f.nome AS gerente_nome, f.cpf AS gerente_cpf
         FROM historico_gerencia hg
         JOIN funcionario f ON f.id_funcionario = hg.id_funcionario
         WHERE hg.id_equipe = ?
         ORDER BY hg.data_inicio ASC, hg.id_hist_gerencia ASC`
      )
      .all(Number(req.params.id));
    res.json(rows);
  });

  router.post('/equipes/:id/gerencia', requireAuth, requireRoles('GERENTE_GERAL'), (req, res) => {
    const id_equipe = Number(req.params.id);
    const { id_funcionario, data_inicio, data_fim_anterior } = req.body ?? {};
    if (!id_funcionario || !isIsoDate(data_inicio)) {
      res.status(422).json({ message: 'Informe o gerente e a data de início válida (YYYY-MM-DD).' });
      return;
    }
    const func = db.prepare('SELECT * FROM funcionario WHERE id_funcionario = ?').get(Number(id_funcionario)) as
      | { id_funcionario: number; cargo: string; ativo: number }
      | undefined;
    if (!func || !func.ativo || func.cargo !== 'GERENTE') {
      res.status(422).json({ message: 'Somente funcionários ativos com cargo GERENTE podem gerenciar uma equipe.' });
      return;
    }

    const current = db
      .prepare('SELECT * FROM historico_gerencia WHERE id_equipe = ? AND data_fim IS NULL')
      .get(id_equipe) as { id_hist_gerencia: number; id_funcionario: number; data_inicio: string } | undefined;

    if (current) {
      const fim = data_fim_anterior;
      if (!isIsoDate(fim)) {
        res.status(422).json({ message: 'Informe a data_fim_anterior válida para encerrar a gerência vigente (RN-07).' });
        return;
      }
      if (!isDateRangeValid(current.data_inicio, fim)) {
        res.status(422).json({ message: 'A data de fim da gerência não pode ser anterior à data de início (RN-07).' });
        return;
      }
      if (data_inicio < fim) {
        res.status(422).json({ message: 'Não é permitido sobrepor períodos de gerência para a mesma equipe (RN-07).' });
        return;
      }
    }

    try {
      store.transaction(() => {
        if (current) {
          db.prepare('UPDATE historico_gerencia SET data_fim = ? WHERE id_hist_gerencia = ?').run(
            data_fim_anterior,
            current.id_hist_gerencia
          );
        }
        db.prepare(
          'INSERT INTO historico_gerencia (id_equipe, id_funcionario, data_inicio, data_fim) VALUES (?, ?, ?, NULL)'
        ).run(id_equipe, Number(id_funcionario), data_inicio);
      });
      logAudit(db, req.user, 'HISTORICO_GERENCIA', 'DESIGNAR_TROCAR', { id_equipe, id_funcionario, data_inicio });
      const hist = db
        .prepare(
          `SELECT hg.*, f.nome AS gerente_nome
           FROM historico_gerencia hg JOIN funcionario f ON f.id_funcionario = hg.id_funcionario
           WHERE hg.id_equipe = ? ORDER BY hg.data_inicio ASC`
        )
        .all(id_equipe);
      res.status(201).json({ message: 'Gerência da equipe atualizada com sucesso.', historico: hist });
    } catch (err) {
      if (!handleSqliteUnique(err, res, 'Violação de regra de gerência (RN-07).')) {
        res.status(500).json({ message: 'Erro ao atualizar gerência.' });
      }
    }
  });

  // =========================================================================
  // ECU-09 / RF-09: ALOCAÇÃO E HISTÓRICO DE TRANSFERÊNCIA DE FUNCIONÁRIOS (RN-08)
  // =========================================================================
  router.get('/funcionarios/:id/historico-equipes', requireAuth, (req, res) => {
    const rows = db
      .prepare(
        `SELECT he.*, e.nome AS equipe_nome, r.nome AS regiao_nome
         FROM historico_equipe_funcionario he
         JOIN equipe_venda e ON e.id_equipe = he.id_equipe
         JOIN regiao r ON r.id_regiao = e.id_regiao
         WHERE he.id_funcionario = ?
         ORDER BY he.data_inicio ASC, he.id_hist_equipe ASC`
      )
      .all(Number(req.params.id));
    res.json(rows);
  });

  router.post('/funcionarios/:id/transferir', requireAuth, requireRoles('GERENTE_GERAL'), (req, res) => {
    const id_funcionario = Number(req.params.id);
    const { id_equipe_destino, data_fim_atual, data_inicio_nova } = req.body ?? {};
    if (!id_equipe_destino || !isIsoDate(data_inicio_nova)) {
      res.status(422).json({ message: 'Equipe de destino e data_inicio_nova válida são obrigatórias.' });
      return;
    }

    const current = db
      .prepare('SELECT * FROM historico_equipe_funcionario WHERE id_funcionario = ? AND data_fim IS NULL')
      .get(id_funcionario) as { id_hist_equipe: number; id_equipe: number; data_inicio: string } | undefined;

    if (current) {
      if (current.id_equipe === Number(id_equipe_destino)) {
        res.status(422).json({ message: 'O funcionário já está alocado nesta equipe.' });
        return;
      }
      if (!isIsoDate(data_fim_atual) || !isDateRangeValid(current.data_inicio, data_fim_atual) || data_inicio_nova < data_fim_atual) {
        res.status(422).json({ message: 'Datas de transferência inconsistentes com o histórico atual (RN-08).' });
        return;
      }
    }

    store.transaction(() => {
      if (current) {
        db.prepare('UPDATE historico_equipe_funcionario SET data_fim = ? WHERE id_hist_equipe = ?').run(
          data_fim_atual,
          current.id_hist_equipe
        );
      }
      db.prepare(
        'INSERT INTO historico_equipe_funcionario (id_funcionario, id_equipe, data_inicio, data_fim) VALUES (?, ?, ?, NULL)'
      ).run(id_funcionario, Number(id_equipe_destino), data_inicio_nova);
    });
    logAudit(db, req.user, 'HISTORICO_EQUIPE', 'TRANSFERIR', { id_funcionario, id_equipe_destino, data_inicio_nova });
    const historico = db
      .prepare(
        `SELECT he.*, e.nome AS equipe_nome, r.nome AS regiao_nome
         FROM historico_equipe_funcionario he
         JOIN equipe_venda e ON e.id_equipe = he.id_equipe
         JOIN regiao r ON r.id_regiao = e.id_regiao
         WHERE he.id_funcionario = ? ORDER BY he.data_inicio ASC`
      )
      .all(id_funcionario);
    res.status(201).json({ message: 'Transferência registrada com sucesso.', historico });
  });

  // =========================================================================
  // ECU-10 / RF-10: CLIENTES EXCLUSIVAMENTE PESSOA JURÍDICA (RN-02, RN-09)
  // =========================================================================
  router.get('/clientes', requireAuth, (_req, res) => {
    res.json(db.prepare('SELECT * FROM cliente_pj ORDER BY id_cliente').all());
  });

  router.post(
    '/clientes',
    requireAuth,
    requireRoles('GERENTE_GERAL', 'GERENTE_EQUIPE', 'VENDEDOR'),
    (req, res) => {
      const { razao_social, cnpj, cpf, tipo_pessoa, endereco, telefone, pessoa_contato } = req.body ?? {};
      const docDigits = onlyDigits(cnpj ?? cpf ?? '');

      // RN-09: Bloqueio explícito de Pessoa Física / CPF
      if (tipo_pessoa === 'PF' || cpf || docDigits.length === 11) {
        res.status(422).json({
          message: 'Somente Pessoas Jurídicas (CNPJ válido) podem ser cadastradas como clientes (RN-09).'
        });
        return;
      }

      if (!razao_social?.trim() || !endereco?.trim() || !telefone?.trim() || !pessoa_contato?.trim()) {
        res.status(422).json({ message: 'Todos os campos do cliente PJ são obrigatórios.' });
        return;
      }

      // RN-02: Validação completa Módulo 11 de CNPJ
      if (!isValidCNPJ(cnpj)) {
        res.status(422).json({ message: 'CNPJ inválido (RN-02).' });
        return;
      }

      const formattedCnpj = formatCNPJ(cnpj);
      try {
        const r = db
          .prepare(
            `INSERT INTO cliente_pj (razao_social, cnpj, endereco, telefone, pessoa_contato, ativo)
             VALUES (?, ?, ?, ?, ?, 1)`
          )
          .run(
            String(razao_social).trim(),
            formattedCnpj,
            String(endereco).trim(),
            String(telefone).trim(),
            String(pessoa_contato).trim()
          );
        const created = db.prepare('SELECT * FROM cliente_pj WHERE id_cliente = ?').get(r.lastInsertRowid);
        logAudit(db, req.user, 'CLIENTE_PJ', 'CRIAR', { id_cliente: r.lastInsertRowid, cnpj: formattedCnpj });
        res.status(201).json({ message: 'Cliente Pessoa Jurídica cadastrado com sucesso.', data: created });
      } catch (err) {
        if (!handleSqliteUnique(err, res, 'Já existe um cliente cadastrado com este CNPJ (RN-02).')) {
          res.status(500).json({ message: 'Erro ao cadastrar cliente.' });
        }
      }
    }
  );

  // =========================================================================
  // ECU-12 / RF-12: CAMPANHAS PUBLICITÁRIAS E PREÇOS PROMOCIONAIS (RN-11)
  // =========================================================================
  router.get('/campanhas', requireAuth, (_req, res) => {
    const camps = db.prepare('SELECT * FROM campanha_publicitaria ORDER BY id_campanha DESC').all() as Array<Record<string, unknown>>;
    const items = db
      .prepare(
        `SELECT cp.*, p.nome AS produto_nome, p.preco_normal_atual
         FROM campanha_produto cp
         JOIN produto p ON p.id_produto = cp.id_produto`
      )
      .all() as Array<{ id_campanha: number }>;
    res.json(camps.map((c) => ({ ...c, itens: items.filter((i) => i.id_campanha === c.id_campanha) })));
  });

  router.post(
    '/campanhas',
    requireAuth,
    requireRoles('GERENTE_GERAL', 'ANALISTA_MARKETING'),
    (req, res) => {
      const { nome, data_inicio, data_fim, garoto_propaganda, itens } = req.body ?? {};
      if (!nome?.trim() || !garoto_propaganda?.trim()) {
        res.status(422).json({ message: 'Nome da campanha e nome do(a) garoto(a)-propaganda são obrigatórios.' });
        return;
      }
      if (!isIsoDate(data_inicio) || !isIsoDate(data_fim) || !isDateRangeValid(data_inicio, data_fim)) {
        res.status(422).json({ message: 'A data de término da campanha deve ser maior ou igual à data de início (RN-11).' });
        return;
      }
      if (!Array.isArray(itens) || itens.length === 0) {
        res.status(422).json({ message: 'A campanha deve conter ao menos um produto com preço promocional.' });
        return;
      }

      const seenProducts = new Set<number>();
      for (const item of itens as Array<{ id_produto: number; preco_promocional: number }>) {
        const pid = Number(item.id_produto);
        const promo = Number(item.preco_promocional);
        if (seenProducts.has(pid)) {
          res.status(422).json({ message: 'Produto duplicado na mesma campanha publicitária.' });
          return;
        }
        seenProducts.add(pid);
        const prod = db.prepare('SELECT * FROM produto WHERE id_produto = ? AND ativo = 1').get(pid) as
          | { nome: string; preco_normal_atual: number }
          | undefined;
        if (!prod) {
          res.status(422).json({ message: `Produto ${pid} não encontrado ou inativo.` });
          return;
        }
        // RN-11: Preço promocional deve ser > 0 e ESTRITAMENTE menor que o preço normal atual
        if (Number.isNaN(promo) || promo <= 0 || promo >= prod.preco_normal_atual) {
          res.status(422).json({
            message: `O preço promocional de ${prod.nome} deve ser maior que zero e inferior ao preço normal atual (R$ ${prod.preco_normal_atual.toFixed(2)}) (RN-11).`
          });
          return;
        }
      }

      try {
        const campId = store.transaction(() => {
          const r = db
            .prepare(
              `INSERT INTO campanha_publicitaria (nome, data_inicio, data_fim, garoto_propaganda, ativa)
               VALUES (?, ?, ?, ?, 1)`
            )
            .run(String(nome).trim(), data_inicio, data_fim, String(garoto_propaganda).trim());
          const insItem = db.prepare(
            'INSERT INTO campanha_produto (id_campanha, id_produto, preco_promocional) VALUES (?, ?, ?)'
          );
          for (const item of itens as Array<{ id_produto: number; preco_promocional: number }>) {
            insItem.run(r.lastInsertRowid, Number(item.id_produto), Number(item.preco_promocional));
          }
          return Number(r.lastInsertRowid);
        });
        logAudit(db, req.user, 'CAMPANHA', 'CRIAR', { id_campanha: campId, nome, garoto_propaganda });
        const created = db.prepare('SELECT * FROM campanha_publicitaria WHERE id_campanha = ?').get(campId);
        const createdItens = db.prepare('SELECT * FROM campanha_produto WHERE id_campanha = ?').all(campId);
        res.status(201).json({
          message: 'Campanha publicitária cadastrada com sucesso.',
          data: { ...(created as object), itens: createdItens }
        });
      } catch (err) {
        if (!handleSqliteUnique(err, res, 'Já existe uma campanha cadastrada com este nome.')) {
          res.status(500).json({ message: 'Erro ao cadastrar campanha publicitária.' });
        }
      }
    }
  );

  // =========================================================================
  // ECU-11 / RF-11: EMISSÃO E CONSULTA DE PEDIDOS DE VENDA (RN-10, RN-11, RNF-03)
  // =========================================================================
  router.get('/pedidos', requireAuth, (_req, res) => {
    const pedidos = db
      .prepare(
        `SELECT pv.*, f.nome AS vendedor_nome, c.razao_social AS cliente_nome, c.cnpj AS cliente_cnpj
         FROM pedido_venda pv
         JOIN funcionario f ON f.id_funcionario = pv.id_vendedor
         JOIN cliente_pj c ON c.id_cliente = pv.id_cliente
         ORDER BY pv.id_pedido DESC`
      )
      .all() as Array<Record<string, unknown>>;
    const itens = db
      .prepare(
        `SELECT ip.*, p.nome AS produto_nome, cp.nome AS campanha_nome
         FROM item_pedido ip
         JOIN produto p ON p.id_produto = ip.id_produto
         LEFT JOIN campanha_publicitaria cp ON cp.id_campanha = ip.id_campanha_aplicada`
      )
      .all() as Array<{ id_pedido: number }>;
    res.json(pedidos.map((p) => ({ ...p, itens: itens.filter((i) => i.id_pedido === p.id_pedido) })));
  });

  router.post(
    '/pedidos',
    requireAuth,
    requireRoles('GERENTE_GERAL', 'GERENTE_EQUIPE', 'VENDEDOR'),
    (req, res) => {
      const { id_cliente, id_vendedor, data_emissao, numero_pedido, itens } = req.body ?? {};
      const resolvedVendedor = Number(id_vendedor ?? req.user?.id_funcionario);
      const resolvedDate = data_emissao ? String(data_emissao) : getTodayIso();

      if (!id_cliente) {
        res.status(422).json({ message: 'Selecione um cliente Pessoa Jurídica ativo.' });
        return;
      }
      if (!resolvedVendedor) {
        res.status(422).json({ message: 'Vendedor responsável pelo pedido não identificado.' });
        return;
      }
      if (!isIsoDate(resolvedDate)) {
        res.status(422).json({ message: 'Data de emissão inválida.' });
        return;
      }
      if (!Array.isArray(itens) || itens.length === 0) {
        res.status(422).json({ message: 'O pedido deve conter ao menos um produto (RN-10).' });
        return;
      }

      // Validação prévia de quantidades e duplicidade de produtos no pedido
      const seenProducts = new Set<number>();
      for (const item of itens as Array<{ id_produto: number; quantidade_vendida: number }>) {
        const pid = Number(item.id_produto);
        const qty = Number(item.quantidade_vendida);
        if (!Number.isInteger(qty) || qty <= 0) {
          res.status(422).json({ message: 'A quantidade vendida deve ser um número inteiro maior que zero (RN-10).' });
          return;
        }
        if (seenProducts.has(pid)) {
          res.status(422).json({ message: 'Não é permitido duplicar o mesmo produto no pedido; ajuste a quantidade do item.' });
          return;
        }
        seenProducts.add(pid);
      }

      try {
        // Transação ACID IMMEDIATE (RNF-03): garante exclusão mútua na leitura e baixa de estoque!
        const createdOrder = store.transaction(() => {
          const cli = db.prepare('SELECT id_cliente, ativo FROM cliente_pj WHERE id_cliente = ?').get(Number(id_cliente)) as
            | { id_cliente: number; ativo: number }
            | undefined;
          if (!cli || !cli.ativo) {
            throw Object.assign(new Error('Cliente Pessoa Jurídica inválido ou inativo.'), { statusCode: 422 });
          }

          const vend = db.prepare('SELECT id_funcionario, ativo FROM funcionario WHERE id_funcionario = ?').get(resolvedVendedor) as
            | { id_funcionario: number; ativo: number }
            | undefined;
          if (!vend || !vend.ativo) {
            throw Object.assign(new Error('Vendedor inválido ou inativo.'), { statusCode: 422 });
          }

          const resolvedItems: Array<{
            id_produto: number;
            quantidade: number;
            preco_unitario: number;
            percentual_comissao: number;
            id_campanha_aplicada: number | null;
          }> = [];

          for (const raw of itens as Array<{ id_produto: number; quantidade_vendida: number }>) {
            const pid = Number(raw.id_produto);
            const qty = Number(raw.quantidade_vendida);
            const prod = db.prepare('SELECT * FROM produto WHERE id_produto = ? AND ativo = 1').get(pid) as
              | {
                  id_produto: number;
                  nome: string;
                  quantidade_estoque: number;
                  preco_normal_atual: number;
                  percentual_comissao: number;
                }
              | undefined;
            if (!prod) {
              throw Object.assign(new Error(`Produto ${pid} não encontrado ou inativo.`), { statusCode: 422 });
            }
            if (qty > prod.quantidade_estoque) {
              throw Object.assign(
                new Error(`Estoque insuficiente para o produto ${prod.nome}. Disponível: ${prod.quantidade_estoque}.`),
                { statusCode: 409 }
              );
            }

            // RN-11: Busca campanhas ativas na data de emissão para o produto
            const activePromos = db
              .prepare(
                `SELECT cp.id_campanha, cp.preco_promocional
                 FROM campanha_produto cp
                 JOIN campanha_publicitaria c ON c.id_campanha = cp.id_campanha
                 WHERE cp.id_produto = ? AND c.ativa = 1 AND ? BETWEEN c.data_inicio AND c.data_fim`
              )
              .all(pid, resolvedDate) as Array<{ id_campanha: number; preco_promocional: number }>;

            const { preco_unitario, id_campanha_aplicada } = resolveEffectivePrice(prod.preco_normal_atual, activePromos);

            // Baixa atômica de estoque com guarda adicional `AND quantidade_estoque >= ?`
            const upd = db
              .prepare(
                'UPDATE produto SET quantidade_estoque = quantidade_estoque - ? WHERE id_produto = ? AND quantidade_estoque >= ?'
              )
              .run(qty, pid, qty);
            if (upd.changes !== 1) {
              throw Object.assign(
                new Error(`Estoque insuficiente para o produto ${prod.nome} durante transação concorrente.`),
                { statusCode: 409 }
              );
            }

            resolvedItems.push({
              id_produto: pid,
              quantidade: qty,
              preco_unitario,
              percentual_comissao: prod.percentual_comissao,
              id_campanha_aplicada
            });
          }

          const { valor_total, valor_comissao_total } = calculateOrderTotals(resolvedItems);
          const nextNum =
            numero_pedido?.trim() ||
            `PED-${resolvedDate.replace(/-/g, '')}-${String(Date.now()).slice(-5)}-${Math.floor(Math.random() * 900 + 100)}`;

          const pedRes = db
            .prepare(
              `INSERT INTO pedido_venda (numero_pedido, data_emissao, id_vendedor, id_cliente, valor_total, valor_comissao_total)
               VALUES (?, ?, ?, ?, ?, ?)`
            )
            .run(nextNum, resolvedDate, resolvedVendedor, Number(id_cliente), valor_total, valor_comissao_total);

          const insItem = db.prepare(
            `INSERT INTO item_pedido (id_pedido, id_produto, quantidade_vendida, preco_unitario_aplicado, id_campanha_aplicada)
             VALUES (?, ?, ?, ?, ?)`
          );
          for (const ri of resolvedItems) {
            insItem.run(pedRes.lastInsertRowid, ri.id_produto, ri.quantidade, ri.preco_unitario, ri.id_campanha_aplicada);
          }

          return Number(pedRes.lastInsertRowid);
        });

        const pedido = db.prepare('SELECT * FROM pedido_venda WHERE id_pedido = ?').get(createdOrder);
        const pedidoItens = db.prepare('SELECT * FROM item_pedido WHERE id_pedido = ?').all(createdOrder);
        logAudit(db, req.user, 'PEDIDO_VENDA', 'EMITIR', { id_pedido: createdOrder });
        res.status(201).json({
          message: `Pedido emitido com sucesso.`,
          data: { ...(pedido as object), itens: pedidoItens }
        });
      } catch (err: unknown) {
        const statusCode = (err as { statusCode?: number })?.statusCode;
        if (statusCode) {
          res.status(statusCode).json({ message: (err as Error).message });
          return;
        }
        if (!handleSqliteUnique(err, res, 'Número de pedido duplicado.')) {
          res.status(500).json({ message: 'Erro ao emitir pedido de venda.' });
        }
      }
    }
  );

  // =========================================================================
  // ECU-13 / RF-14: RELATÓRIOS GERENCIAIS E EXPORTAÇÃO CSV (RBAC)
  // =========================================================================
  router.get(
    '/relatorios/gerencia-consolidado',
    requireAuth,
    requireRoles('GERENTE_GERAL', 'GERENTE_EQUIPE', 'ANALISTA_PRODUCAO', 'ANALISTA_MARKETING'),
    (req, res) => {
      const dataInicial = req.query.data_inicial ? String(req.query.data_inicial) : null;
      const dataFinal = req.query.data_final ? String(req.query.data_final) : null;
      if (dataInicial && dataFinal && !isDateRangeValid(dataInicial, dataFinal)) {
        res.status(422).json({ message: 'A data final do filtro não pode ser anterior à data inicial.' });
        return;
      }

      const params: string[] = [];
      let dateFilter = '';
      if (dataInicial && dataFinal) {
        dateFilter = 'WHERE pv.data_emissao BETWEEN ? AND ?';
        params.push(dataInicial, dataFinal);
      }

      const vendasPorVendedor = db
        .prepare(
          `SELECT f.id_funcionario, f.nome AS vendedor,
                  COALESCE(e.nome, 'Sem equipe ativa') AS equipe,
                  COALESCE(r.nome, '-') AS regiao,
                  COUNT(pv.id_pedido) AS total_pedidos,
                  ROUND(COALESCE(SUM(pv.valor_total), 0), 2) AS total_vendas,
                  ROUND(COALESCE(SUM(pv.valor_comissao_total), 0), 2) AS total_comissao
           FROM funcionario f
           LEFT JOIN pedido_venda pv ON pv.id_vendedor = f.id_funcionario ${dateFilter ? 'AND pv.data_emissao BETWEEN ? AND ?' : ''}
           LEFT JOIN historico_equipe_funcionario he ON he.id_funcionario = f.id_funcionario AND he.data_fim IS NULL
           LEFT JOIN equipe_venda e ON e.id_equipe = he.id_equipe
           LEFT JOIN regiao r ON r.id_regiao = e.id_regiao
           WHERE f.cargo = 'VENDEDOR'
           GROUP BY f.id_funcionario
           ORDER BY total_vendas DESC`
        )
        .all(...params);

      const estoqueAtual = db
        .prepare('SELECT id_produto, nome, quantidade_estoque, preco_normal_atual, percentual_comissao, ativo FROM produto ORDER BY nome')
        .all();

      const gradeProducao = db
        .prepare(
          `SELECT u.nome AS unidade, GROUP_CONCAT(p.nome, ', ') AS produtos
           FROM unidade_producao u
           LEFT JOIN produto_unidade pu ON pu.id_unidade = u.id_unidade
           LEFT JOIN produto p ON p.id_produto = pu.id_produto
           GROUP BY u.id_unidade`
        )
        .all();

      const auditoriaRecente = db
        .prepare('SELECT * FROM log_auditoria ORDER BY id_log DESC LIMIT 25')
        .all();

      if (req.query.formato === 'csv') {
        const header = 'Vendedor;Equipe;Regiao;TotalPedidos;TotalVendas;TotalComissao';
        const lines = (vendasPorVendedor as Array<Record<string, unknown>>).map(
          (row) => `${row.vendedor};${row.equipe};${row.regiao};${row.total_pedidos};${row.total_vendas};${row.total_comissao}`
        );
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', 'attachment; filename="relatorio_vendas_bebosim.csv"');
        res.send([header, ...lines].join('\n'));
        return;
      }

      res.json({
        filtro: { data_inicial: dataInicial, data_final: dataFinal },
        vendas_por_vendedor: vendasPorVendedor,
        estoque_atual: estoqueAtual,
        grade_producao: gradeProducao,
        auditoria_recente: auditoriaRecente
      });
    }
  );

  // =========================================================================
  // ENDPOINT DE DEMONSTRAÇÃO / QA: RESETAR MASSA DE DADOS PARA DEMO AO VIVO
  // =========================================================================
  router.post('/qa/reset-seed', requireAuth, requireRoles('GERENTE_GERAL'), (req, res) => {
    store.resetAndSeed();
    logAudit(db, req.user, 'SISTEMA', 'RESET_MASSA_HOM', { origem: 'painel_qa' });
    res.json({ message: 'Massa de dados de homologação (seed_bebosim_hom) restaurada com sucesso.' });
  });

  return router;
}
