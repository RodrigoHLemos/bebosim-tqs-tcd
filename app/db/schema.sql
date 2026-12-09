-- BeboSim - Arquitetura Física de Dados (17 Tabelas + Auditoria)
-- Compatível com SQLite 3 (Node 24 node:sqlite) e aderente ao modelo relacional do Artefato 03

PRAGMA foreign_keys = ON;
PRAGMA journal_mode = WAL;

CREATE TABLE IF NOT EXISTS usuario (
  id_usuario INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  senha_hash TEXT NOT NULL,
  perfil TEXT NOT NULL CHECK (perfil IN ('GERENTE_GERAL', 'ANALISTA_PRODUCAO', 'ANALISTA_MARKETING', 'GERENTE_EQUIPE', 'VENDEDOR')),
  id_funcionario INTEGER NULL,
  ativo INTEGER NOT NULL DEFAULT 1 CHECK (ativo IN (0, 1)),
  tentativas_falhas INTEGER NOT NULL DEFAULT 0,
  bloqueado_ate TEXT NULL
);

CREATE TABLE IF NOT EXISTS produto (
  id_produto INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL UNIQUE,
  quantidade_estoque INTEGER NOT NULL CHECK (quantidade_estoque >= 0),
  preco_normal_atual REAL NOT NULL CHECK (preco_normal_atual > 0),
  percentual_comissao REAL NOT NULL CHECK (percentual_comissao >= 0 AND percentual_comissao <= 100),
  formula_producao TEXT NOT NULL,
  ativo INTEGER NOT NULL DEFAULT 1 CHECK (ativo IN (0, 1))
);

CREATE TABLE IF NOT EXISTS unidade_producao (
  id_unidade INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL UNIQUE,
  endereco TEXT NOT NULL,
  cnpj TEXT NOT NULL UNIQUE,
  area_construida REAL NOT NULL CHECK (area_construida > 0),
  telefone TEXT NOT NULL,
  ativo INTEGER NOT NULL DEFAULT 1 CHECK (ativo IN (0, 1))
);

CREATE TABLE IF NOT EXISTS produto_unidade (
  id_produto INTEGER NOT NULL REFERENCES produto(id_produto),
  id_unidade INTEGER NOT NULL REFERENCES unidade_producao(id_unidade),
  data_vinculo TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (id_produto, id_unidade)
);

CREATE TABLE IF NOT EXISTS embalagem (
  id_embalagem INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL UNIQUE,
  tipo_material TEXT NOT NULL,
  custo_unitario REAL NOT NULL CHECK (custo_unitario > 0),
  volume REAL NOT NULL CHECK (volume > 0),
  unidade_volume TEXT NOT NULL CHECK (unidade_volume IN ('ml', 'L', 'cl')),
  ativo INTEGER NOT NULL DEFAULT 1 CHECK (ativo IN (0, 1))
);

CREATE TABLE IF NOT EXISTS produto_embalagem (
  id_produto INTEGER NOT NULL REFERENCES produto(id_produto),
  id_embalagem INTEGER NOT NULL REFERENCES embalagem(id_embalagem),
  PRIMARY KEY (id_produto, id_embalagem)
);

CREATE TABLE IF NOT EXISTS regiao (
  id_regiao INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL UNIQUE,
  uf_referencia TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS equipe_venda (
  id_equipe INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL UNIQUE,
  id_regiao INTEGER NOT NULL REFERENCES regiao(id_regiao),
  ativo INTEGER NOT NULL DEFAULT 1 CHECK (ativo IN (0, 1))
);

-- RN-05: Proteção em nível de banco impedindo alteração de região da equipe
CREATE TRIGGER IF NOT EXISTS trg_equipe_regiao_imutavel
BEFORE UPDATE OF id_regiao ON equipe_venda
WHEN NEW.id_regiao != OLD.id_regiao
BEGIN
  SELECT RAISE(ABORT, 'RN-05: Não é permitido alterar a região de uma equipe já cadastrada');
END;

CREATE TABLE IF NOT EXISTS funcionario (
  id_funcionario INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL,
  data_admissao TEXT NOT NULL,
  ctps TEXT NOT NULL UNIQUE,
  cpf TEXT NOT NULL UNIQUE,
  endereco_residencial TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  cargo TEXT NOT NULL CHECK (cargo IN ('VENDEDOR', 'GERENTE')),
  ativo INTEGER NOT NULL DEFAULT 1 CHECK (ativo IN (0, 1))
);

CREATE TABLE IF NOT EXISTS telefone_funcionario (
  id_telefone INTEGER PRIMARY KEY AUTOINCREMENT,
  id_funcionario INTEGER NOT NULL REFERENCES funcionario(id_funcionario) ON DELETE CASCADE,
  numero TEXT NOT NULL,
  tipo TEXT NOT NULL DEFAULT 'CELULAR'
);

CREATE TABLE IF NOT EXISTS historico_gerencia (
  id_hist_gerencia INTEGER PRIMARY KEY AUTOINCREMENT,
  id_equipe INTEGER NOT NULL REFERENCES equipe_venda(id_equipe),
  id_funcionario INTEGER NOT NULL REFERENCES funcionario(id_funcionario),
  data_inicio TEXT NOT NULL,
  data_fim TEXT NULL,
  CHECK (data_fim IS NULL OR data_fim >= data_inicio)
);

-- RN-07: Apenas um gerente ativo por equipe por vez
CREATE UNIQUE INDEX IF NOT EXISTS uq_gerente_ativo_equipe
  ON historico_gerencia(id_equipe)
  WHERE data_fim IS NULL;

CREATE TABLE IF NOT EXISTS historico_equipe_funcionario (
  id_hist_equipe INTEGER PRIMARY KEY AUTOINCREMENT,
  id_funcionario INTEGER NOT NULL REFERENCES funcionario(id_funcionario),
  id_equipe INTEGER NOT NULL REFERENCES equipe_venda(id_equipe),
  data_inicio TEXT NOT NULL,
  data_fim TEXT NULL,
  CHECK (data_fim IS NULL OR data_fim >= data_inicio)
);

-- RN-08: Apenas uma equipe ativa por funcionário por vez
CREATE UNIQUE INDEX IF NOT EXISTS uq_equipe_ativa_func
  ON historico_equipe_funcionario(id_funcionario)
  WHERE data_fim IS NULL;

CREATE TABLE IF NOT EXISTS cliente_pj (
  id_cliente INTEGER PRIMARY KEY AUTOINCREMENT,
  razao_social TEXT NOT NULL,
  cnpj TEXT NOT NULL UNIQUE,
  endereco TEXT NOT NULL,
  telefone TEXT NOT NULL,
  pessoa_contato TEXT NOT NULL,
  ativo INTEGER NOT NULL DEFAULT 1 CHECK (ativo IN (0, 1))
);

CREATE TABLE IF NOT EXISTS campanha_publicitaria (
  id_campanha INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL UNIQUE,
  data_inicio TEXT NOT NULL,
  data_fim TEXT NOT NULL,
  garoto_propaganda TEXT NOT NULL,
  ativa INTEGER NOT NULL DEFAULT 1 CHECK (ativa IN (0, 1)),
  CHECK (data_fim >= data_inicio)
);

CREATE TABLE IF NOT EXISTS campanha_produto (
  id_campanha INTEGER NOT NULL REFERENCES campanha_publicitaria(id_campanha) ON DELETE CASCADE,
  id_produto INTEGER NOT NULL REFERENCES produto(id_produto),
  preco_promocional REAL NOT NULL CHECK (preco_promocional > 0),
  PRIMARY KEY (id_campanha, id_produto)
);

CREATE TABLE IF NOT EXISTS pedido_venda (
  id_pedido INTEGER PRIMARY KEY AUTOINCREMENT,
  numero_pedido TEXT NOT NULL UNIQUE,
  data_emissao TEXT NOT NULL,
  id_vendedor INTEGER NOT NULL REFERENCES funcionario(id_funcionario),
  id_cliente INTEGER NOT NULL REFERENCES cliente_pj(id_cliente),
  valor_total REAL NOT NULL CHECK (valor_total >= 0),
  valor_comissao_total REAL NOT NULL CHECK (valor_comissao_total >= 0)
);

CREATE TABLE IF NOT EXISTS item_pedido (
  id_item INTEGER PRIMARY KEY AUTOINCREMENT,
  id_pedido INTEGER NOT NULL REFERENCES pedido_venda(id_pedido) ON DELETE CASCADE,
  id_produto INTEGER NOT NULL REFERENCES produto(id_produto),
  quantidade_vendida INTEGER NOT NULL CHECK (quantidade_vendida > 0),
  preco_unitario_aplicado REAL NOT NULL CHECK (preco_unitario_aplicado > 0),
  id_campanha_aplicada INTEGER NULL REFERENCES campanha_publicitaria(id_campanha),
  UNIQUE (id_pedido, id_produto)
);

CREATE TABLE IF NOT EXISTS log_auditoria (
  id_log INTEGER PRIMARY KEY AUTOINCREMENT,
  id_usuario INTEGER NULL,
  usuario_email TEXT NULL,
  entidade TEXT NOT NULL,
  acao TEXT NOT NULL,
  detalhes TEXT NOT NULL,
  criado_em TEXT NOT NULL DEFAULT (datetime('now'))
);
