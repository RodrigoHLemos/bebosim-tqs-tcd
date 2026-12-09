import React, { useEffect, useState } from 'react';
import {
  Beer,
  Building2,
  FlaskConical,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Package,
  RefreshCw,
  ShoppingCart,
  Users,
  BarChart3,
  ShieldCheck
} from 'lucide-react';
import { apiRequest, type AuthUser, type UserRole } from './api';

type TabKey =
  | 'dashboard'
  | 'produtos'
  | 'producao'
  | 'equipes'
  | 'clientes'
  | 'pedidos'
  | 'campanhas'
  | 'relatorios'
  | 'qa';

const DEMO_ACCOUNTS: Array<{ label: string; email: string; role: UserRole }> = [
  { label: 'Gerente Geral', email: 'admin@bebosim.com.br', role: 'GERENTE_GERAL' },
  { label: 'Produção', email: 'producao@bebosim.com.br', role: 'ANALISTA_PRODUCAO' },
  { label: 'Marketing', email: 'marketing@bebosim.com.br', role: 'ANALISTA_MARKETING' },
  { label: 'Gerente Equipe', email: 'gerente.es@bebosim.com.br', role: 'GERENTE_EQUIPE' },
  { label: 'Vendedor 1', email: 'vendedor1@bebosim.com.br', role: 'VENDEDOR' }
];

const ROLE_TABS: Record<UserRole, TabKey[]> = {
  GERENTE_GERAL: ['dashboard', 'produtos', 'producao', 'equipes', 'clientes', 'pedidos', 'campanhas', 'relatorios', 'qa'],
  ANALISTA_PRODUCAO: ['dashboard', 'produtos', 'producao', 'relatorios'],
  ANALISTA_MARKETING: ['dashboard', 'campanhas', 'relatorios'],
  GERENTE_EQUIPE: ['dashboard', 'clientes', 'pedidos', 'relatorios'],
  VENDEDOR: ['dashboard', 'clientes', 'pedidos']
};

export default function App() {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('bebosim_token'));
  const [user, setUser] = useState<AuthUser | null>(() => {
    const raw = localStorage.getItem('bebosim_user');
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  });
  const [tab, setTab] = useState<TabKey>('dashboard');
  const [flash, setFlash] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Login form
  const [email, setEmail] = useState('admin@bebosim.com.br');
  const [senha, setSenha] = useState('BeboSim@2026');

  // Domain state
  const [health, setHealth] = useState<Record<string, unknown> | null>(null);
  const [produtos, setProdutos] = useState<Array<Record<string, unknown>>>([]);
  const [unidades, setUnidades] = useState<Array<Record<string, unknown>>>([]);
  const [producao, setProducao] = useState<Array<Record<string, unknown>>>([]);
  const [embalagens, setEmbalagens] = useState<Array<Record<string, unknown>>>([]);
  const [regioes, setRegioes] = useState<Array<Record<string, unknown>>>([]);
  const [equipes, setEquipes] = useState<Array<Record<string, unknown>>>([]);
  const [funcionarios, setFuncionarios] = useState<Array<Record<string, unknown>>>([]);
  const [clientes, setClientes] = useState<Array<Record<string, unknown>>>([]);
  const [pedidos, setPedidos] = useState<Array<Record<string, unknown>>>([]);
  const [campanhas, setCampanhas] = useState<Array<Record<string, unknown>>>([]);
  const [relatorio, setRelatorio] = useState<Record<string, unknown> | null>(null);
  const [qaOutput, setQaOutput] = useState<Array<{ ct: string; title: string; status: number; passed: boolean; body: unknown }>>([]);

  // Forms
  const [prodForm, setProdForm] = useState({
    nome: '',
    quantidade_estoque: '1000',
    preco_normal_atual: '4.90',
    percentual_comissao: '5',
    formula_producao: ''
  });
  const [cliForm, setCliForm] = useState({
    razao_social: '',
    cnpj: '',
    endereco: '',
    telefone: '',
    pessoa_contato: ''
  });
  const [pedForm, setPedForm] = useState({
    id_cliente: '1',
    id_produto: '1',
    quantidade_vendida: '10',
    data_emissao: new Date().toISOString().slice(0, 10)
  });
  const [campForm, setCampForm] = useState({
    nome: '',
    data_inicio: new Date().toISOString().slice(0, 10),
    data_fim: new Date(Date.now() + 15 * 86400000).toISOString().slice(0, 10),
    garoto_propaganda: 'Ronaldinho',
    id_produto: '1',
    preco_promocional: '3.80'
  });
  const [eqForm, setEqForm] = useState({ nome: '', id_regiao: '1' });

  function notify(type: 'ok' | 'err', text: string) {
    setFlash({ type, text });
  }

  async function refreshAll(activeToken: string, activeUser: AuthUser) {
    const h = await apiRequest<Record<string, unknown>>('/health');
    if (h.ok) setHealth(h.data);

    const [p, u, pr, em, reg, eq, fn, cl, pd, cp] = await Promise.all([
      apiRequest<Array<Record<string, unknown>>>('/produtos', { token: activeToken }),
      apiRequest<Array<Record<string, unknown>>>('/unidades', { token: activeToken }),
      apiRequest<Array<Record<string, unknown>>>('/producao', { token: activeToken }),
      apiRequest<Array<Record<string, unknown>>>('/embalagens', { token: activeToken }),
      apiRequest<Array<Record<string, unknown>>>('/regioes', { token: activeToken }),
      apiRequest<Array<Record<string, unknown>>>('/equipes', { token: activeToken }),
      apiRequest<Array<Record<string, unknown>>>('/funcionarios', { token: activeToken }),
      apiRequest<Array<Record<string, unknown>>>('/clientes', { token: activeToken }),
      apiRequest<Array<Record<string, unknown>>>('/pedidos', { token: activeToken }),
      apiRequest<Array<Record<string, unknown>>>('/campanhas', { token: activeToken })
    ]);
    if (p.ok) setProdutos(p.data);
    if (u.ok) setUnidades(u.data);
    if (pr.ok) setProducao(pr.data);
    if (em.ok) setEmbalagens(em.data);
    if (reg.ok) setRegioes(reg.data);
    if (eq.ok) setEquipes(eq.data);
    if (fn.ok) setFuncionarios(fn.data);
    if (cl.ok) setClientes(cl.data);
    if (pd.ok) setPedidos(pd.data);
    if (cp.ok) setCampanhas(cp.data);

    if (activeUser.perfil !== 'VENDEDOR') {
      const rel = await apiRequest<Record<string, unknown>>('/relatorios/gerencia-consolidado', { token: activeToken });
      if (rel.ok) setRelatorio(rel.data);
    } else {
      setRelatorio(null);
    }
  }

  useEffect(() => {
    if (token && user) {
      refreshAll(token, user);
    }
  }, [token, user]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setFlash(null);
    const res = await apiRequest<{ token?: string; usuario?: AuthUser; message?: string }>('/auth/login', {
      method: 'POST',
      body: { email, senha }
    });
    if (!res.ok || !res.data.token || !res.data.usuario) {
      notify('err', res.data.message || 'Falha na autenticação.');
      return;
    }
    localStorage.setItem('bebosim_token', res.data.token);
    localStorage.setItem('bebosim_user', JSON.stringify(res.data.usuario));
    setToken(res.data.token);
    setUser(res.data.usuario);
    setTab('dashboard');
    notify('ok', `Bem-vindo(a), ${res.data.usuario.nome} (${res.data.usuario.perfil}).`);
  }

  function handleLogout() {
    localStorage.removeItem('bebosim_token');
    localStorage.removeItem('bebosim_user');
    setToken(null);
    setUser(null);
    setFlash(null);
  }

  async function handleCreateProduto(e: React.FormEvent) {
    e.preventDefault();
    if (!token || !user) return;
    const res = await apiRequest<{ message: string }>('/produtos', {
      method: 'POST',
      token,
      body: {
        nome: prodForm.nome,
        quantidade_estoque: Number(prodForm.quantidade_estoque),
        preco_normal_atual: Number(prodForm.preco_normal_atual),
        percentual_comissao: Number(prodForm.percentual_comissao),
        formula_producao: prodForm.formula_producao
      }
    });
    notify(res.ok ? 'ok' : 'err', res.data.message);
    if (res.ok) {
      setProdForm({ nome: '', quantidade_estoque: '1000', preco_normal_atual: '4.90', percentual_comissao: '5', formula_producao: '' });
      refreshAll(token, user);
    }
  }

  async function handleInativarProduto(id: number) {
    if (!token || !user) return;
    const res = await apiRequest<{ message: string }>(`/produtos/${id}/inativar`, { method: 'PATCH', token });
    notify(res.ok ? 'ok' : 'err', res.data.message);
    refreshAll(token, user);
  }

  async function handleCreateCliente(e: React.FormEvent) {
    e.preventDefault();
    if (!token || !user) return;
    const res = await apiRequest<{ message: string }>('/clientes', {
      method: 'POST',
      token,
      body: cliForm
    });
    notify(res.ok ? 'ok' : 'err', res.data.message);
    if (res.ok) {
      setCliForm({ razao_social: '', cnpj: '', endereco: '', telefone: '', pessoa_contato: '' });
      refreshAll(token, user);
    }
  }

  async function handleCreatePedido(e: React.FormEvent) {
    e.preventDefault();
    if (!token || !user) return;
    const res = await apiRequest<{ message: string }>('/pedidos', {
      method: 'POST',
      token,
      body: {
        id_cliente: Number(pedForm.id_cliente),
        id_vendedor: user.id_funcionario ?? 3,
        data_emissao: pedForm.data_emissao,
        itens: [{ id_produto: Number(pedForm.id_produto), quantidade_vendida: Number(pedForm.quantidade_vendida) }]
      }
    });
    notify(res.ok ? 'ok' : 'err', res.data.message);
    if (res.ok) refreshAll(token, user);
  }

  async function handleCreateCampanha(e: React.FormEvent) {
    e.preventDefault();
    if (!token || !user) return;
    const res = await apiRequest<{ message: string }>('/campanhas', {
      method: 'POST',
      token,
      body: {
        nome: campForm.nome,
        data_inicio: campForm.data_inicio,
        data_fim: campForm.data_fim,
        garoto_propaganda: campForm.garoto_propaganda,
        itens: [{ id_produto: Number(campForm.id_produto), preco_promocional: Number(campForm.preco_promocional) }]
      }
    });
    notify(res.ok ? 'ok' : 'err', res.data.message);
    if (res.ok) {
      setCampForm({ ...campForm, nome: '' });
      refreshAll(token, user);
    }
  }

  async function handleCreateEquipe(e: React.FormEvent) {
    e.preventDefault();
    if (!token || !user) return;
    const res = await apiRequest<{ message: string }>('/equipes', {
      method: 'POST',
      token,
      body: { nome: eqForm.nome, id_regiao: Number(eqForm.id_regiao) }
    });
    notify(res.ok ? 'ok' : 'err', res.data.message);
    if (res.ok) {
      setEqForm({ ...eqForm, nome: '' });
      refreshAll(token, user);
    }
  }

  async function handleResetSeed() {
    if (!token || !user) return;
    const res = await apiRequest<{ message: string }>('/qa/reset-seed', { method: 'POST', token });
    notify(res.ok ? 'ok' : 'err', res.data.message);
    if (res.ok) refreshAll(token, user);
  }

  async function runLiveQaDemo() {
    if (!token || !user) return;
    const results: Array<{ ct: string; title: string; status: number; passed: boolean; body: unknown }> = [];

    // CT-16 (DEF-01 corrigido): Imutabilidade de região da equipe via API (RN-05)
    const r16 = await apiRequest('/equipes/1', { method: 'PUT', token, body: { nome: 'Equipe Vitória Alpha', id_regiao: 2 } });
    results.push({ ct: 'CT-16 (DEF-01)', title: 'RN-05: Bloquear alteração de região via PUT /api/equipes/1', status: r16.status, passed: r16.status === 422, body: r16.data });

    // CT-20 (DEF-02 corrigido): Data fim < data inicio na gerência (RN-07)
    const r20 = await apiRequest('/equipes/1/gerencia', {
      method: 'POST',
      token,
      body: { id_funcionario: 2, data_fim_anterior: '2026-02-28', data_inicio: '2026-03-02' }
    });
    results.push({ ct: 'CT-20 (DEF-02)', title: 'RN-07: Bloquear data_fim anterior à data_inicio na gerência', status: r20.status, passed: r20.status === 422, body: r20.data });

    // CT-24 (DEF-03 corrigido): Bloqueio de CPF (PF) e CNPJ DV inválido (RN-09 / RN-02)
    const r24 = await apiRequest('/clientes', {
      method: 'POST',
      token,
      body: { razao_social: 'Empresa DV Invalido', cnpj: '44.555.666/0001-99', endereco: 'Rua X', telefone: '(27) 3000-0000', pessoa_contato: 'Ana' }
    });
    results.push({ ct: 'CT-24 (DEF-03)', title: 'RN-02/RN-09: Rejeitar CNPJ com dígito verificador inválido', status: r24.status, passed: r24.status === 422, body: r24.data });

    // CT-31 (DEF-05 corrigido): Preço promocional igual ao preço normal (RN-11)
    const r31 = await apiRequest('/campanhas', {
      method: 'POST',
      token,
      body: {
        nome: 'Teste Limite Promo',
        data_inicio: '2026-12-01',
        data_fim: '2026-12-31',
        garoto_propaganda: 'Guga',
        itens: [{ id_produto: 1, preco_promocional: 4.5 }]
      }
    });
    results.push({ ct: 'CT-31 (DEF-05)', title: 'RN-11: Rejeitar preço promocional igual ao preço normal (R$ 4,50)', status: r31.status, passed: r31.status === 422, body: r31.data });

    // CT-29 (DEF-04 corrigido): Teste de concorrência ACID com 2 pedidos simultâneos
    const prodCria = await apiRequest<{ data?: { id_produto: number } }>('/produtos', {
      method: 'POST',
      token,
      body: {
        nome: `Produto Concorrência ${Date.now()}`,
        quantidade_estoque: 100,
        preco_normal_atual: 5.0,
        percentual_comissao: 5,
        formula_producao: 'Teste ACID'
      }
    });
    const pid = prodCria.data?.data?.id_produto;
    if (pid) {
      const [c1, c2] = await Promise.all([
        apiRequest('/pedidos', {
          method: 'POST',
          token,
          body: { id_cliente: 1, id_vendedor: 3, itens: [{ id_produto: pid, quantidade_vendida: 80 }] }
        }),
        apiRequest('/pedidos', {
          method: 'POST',
          token,
          body: { id_cliente: 2, id_vendedor: 4, itens: [{ id_produto: pid, quantidade_vendida: 80 }] }
        })
      ]);
      const statuses = [c1.status, c2.status].sort();
      results.push({
        ct: 'CT-29 (DEF-04)',
        title: 'RNF-03: 2 pedidos simultâneos de 80 un. contra estoque 100 (1x 201 + 1x 409)',
        status: statuses[1],
        passed: statuses[0] === 201 && statuses[1] === 409,
        body: { pedido1: c1, pedido2: c2 }
      });
    }

    setQaOutput(results);
    refreshAll(token, user);
  }

  if (!token || !user) {
    return (
      <div className="login-shell">
        <div className="login-card">
          <div className="brand-badge">
            <Beer size={16} /> CEUB • TQS 2026 • Grupo 03
          </div>
          <h1 style={{ fontSize: '1.7rem', marginBottom: 6 }}>BeboSim</h1>
          <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: 20 }}>
            Sistema de Produção e Venda de Bebidas — Avalon Software do Futuro
          </p>

          {flash && <div className={`alert ${flash.type === 'ok' ? 'alert-ok' : 'alert-err'}`}>{flash.text}</div>}

          <form onSubmit={handleLogin}>
            <div style={{ marginBottom: 12 }}>
              <label>E-mail corporativo</label>
              <input value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div style={{ marginBottom: 18 }}>
              <label>Senha</label>
              <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} required />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              Entrar no Sistema (ECU-01)
            </button>
          </form>

          <div style={{ marginTop: 22, paddingTop: 16, borderTop: '1px solid #334155' }}>
            <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginBottom: 8 }}>
              Acesso rápido para demonstração RBAC (senha padrão: <code>BeboSim@2026</code>):
            </div>
            <div className="quick-profiles">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setEmail(acc.email);
                    setSenha('BeboSim@2026');
                  }}
                >
                  {acc.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const allowedTabs = ROLE_TABS[user.perfil];
  const counts = (health?.counts as Record<string, number>) ?? {};

  const navItems: Array<{ key: TabKey; label: string; icon: React.ReactNode }> = [
    { key: 'dashboard', label: 'Visão Geral', icon: <LayoutDashboard size={17} /> },
    { key: 'produtos', label: 'Produtos Líquidos', icon: <Beer size={17} /> },
    { key: 'producao', label: 'Fábricas & Embalagens', icon: <Building2 size={17} /> },
    { key: 'equipes', label: 'Equipes & RH', icon: <Users size={17} /> },
    { key: 'clientes', label: 'Clientes PJ', icon: <Package size={17} /> },
    { key: 'pedidos', label: 'Pedidos de Venda', icon: <ShoppingCart size={17} /> },
    { key: 'campanhas', label: 'Campanhas Promo', icon: <Megaphone size={17} /> },
    { key: 'relatorios', label: 'Relatórios & Auditoria', icon: <BarChart3 size={17} /> },
    { key: 'qa', label: 'Laboratório QA (Live)', icon: <FlaskConical size={17} /> }
  ];

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <h2>
          <Beer size={22} /> BeboSim
        </h2>
        <div className="sidebar-sub">Cervejaria BeboSim • TCD TQS</div>

        {navItems
          .filter((i) => allowedTabs.includes(i.key))
          .map((item) => (
            <button
              key={item.key}
              className={`nav-btn ${tab === item.key ? 'active' : ''}`}
              onClick={() => {
                setTab(item.key);
                setFlash(null);
              }}
            >
              {item.icon} {item.label}
            </button>
          ))}

        <div className="user-box">
          <div style={{ fontWeight: 600 }}>{user.nome}</div>
          <div style={{ color: '#94a3b8', marginBottom: 10 }}>
            <span className="pill pill-amber">{user.perfil}</span>
          </div>
          <button className="btn btn-secondary btn-sm" style={{ width: '100%' }} onClick={handleLogout}>
            <LogOut size={14} /> Sair
          </button>
        </div>
      </aside>

      <main className="main">
        <div className="header-bar">
          <div>
            <h1 style={{ fontSize: '1.45rem' }}>{navItems.find((n) => n.key === tab)?.label}</h1>
            <div style={{ color: '#94a3b8', fontSize: '0.84rem' }}>
              Build v1.0-rc1 (Ciclo 1 — Com 5 Defeitos DEF-01 a DEF-05) • 14 RFs / 12 RNs / 13 ECUs
            </div>
          </div>
          {user.perfil === 'GERENTE_GERAL' && (
            <button className="btn btn-secondary btn-sm" onClick={handleResetSeed}>
              <RefreshCw size={14} /> Restaurar Massa Base (Seed)
            </button>
          )}
        </div>

        {flash && <div className={`alert ${flash.type === 'ok' ? 'alert-ok' : 'alert-err'}`}>{flash.text}</div>}

        {tab === 'dashboard' && (
          <>
            <div className="kpi-grid">
              <div className="kpi-card">
                <span>Produtos Líquidos</span>
                <strong>{counts.produtos ?? produtos.length}</strong>
              </div>
              <div className="kpi-card">
                <span>Fábricas (Unidades)</span>
                <strong>{counts.unidades ?? unidades.length}</strong>
              </div>
              <div className="kpi-card">
                <span>Equipes de Vendas</span>
                <strong>{counts.equipes ?? equipes.length}</strong>
              </div>
              <div className="kpi-card">
                <span>Clientes PJ</span>
                <strong>{counts.clientes ?? clientes.length}</strong>
              </div>
              <div className="kpi-card">
                <span>Pedidos Emitidos</span>
                <strong>{counts.pedidos ?? pedidos.length}</strong>
              </div>
              <div className="kpi-card">
                <span>Campanhas Promo</span>
                <strong>{counts.campanhas ?? campanhas.length}</strong>
              </div>
            </div>

            <div className="card">
              <h3>Cobertura de Requisitos Implementados no BeboSim</h3>
              <p style={{ color: '#cbd5e1', fontSize: '0.9rem' }}>
                Esta aplicação implementa integralmente os <strong>13 itens do Estudo de Caso BeboSim</strong> (Grupo 03 —
                Rodrigo Hawerroth Lemos, RA 22301814, Prof. Leonardo Pol), incluindo proteção transacional ACID em baixa de
                estoque (<code>RNF-03</code>), validação Módulo 11 de CPF/CNPJ (<code>RN-02</code>, <code>RN-06</code>,{' '}
                <code>RN-09</code>), trigger de banco para imutabilidade de região de equipes (<code>RN-05</code>), históricos
                temporais de gerência e alocação (<code>RN-07</code>, <code>RN-08</code>) e precificação automática de campanhas
                promocionais (<code>RN-11</code>).
              </p>
            </div>
          </>
        )}

        {tab === 'produtos' && (
          <>
            <div className="card">
              <h3>Novo Produto Líquido (ECU-02 / RF-01 / RN-01)</h3>
              <form onSubmit={handleCreateProduto}>
                <div className="form-grid">
                  <div>
                    <label>Nome do Produto</label>
                    <input value={prodForm.nome} onChange={(e) => setProdForm({ ...prodForm, nome: e.target.value })} placeholder="Ex: Cerveja IPA Artesanal" required />
                  </div>
                  <div>
                    <label>Estoque Inicial</label>
                    <input type="number" value={prodForm.quantidade_estoque} onChange={(e) => setProdForm({ ...prodForm, quantidade_estoque: e.target.value })} required />
                  </div>
                  <div>
                    <label>Preço Nacional (R$)</label>
                    <input type="number" step="0.01" value={prodForm.preco_normal_atual} onChange={(e) => setProdForm({ ...prodForm, preco_normal_atual: e.target.value })} required />
                  </div>
                  <div>
                    <label>Comissão (%)</label>
                    <input type="number" step="0.1" value={prodForm.percentual_comissao} onChange={(e) => setProdForm({ ...prodForm, percentual_comissao: e.target.value })} required />
                  </div>
                </div>
                <div style={{ marginBottom: 12 }}>
                  <label>Fórmula de Produção</label>
                  <input value={prodForm.formula_producao} onChange={(e) => setProdForm({ ...prodForm, formula_producao: e.target.value })} placeholder="Água, malte, lúpulo..." required />
                </div>
                <button type="submit" className="btn btn-primary">Salvar Produto</button>
              </form>
            </div>

            <div className="card">
              <h3>Catálogo de Produtos Líquidos</h3>
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Nome</th>
                    <th>Estoque</th>
                    <th>Preço Único</th>
                    <th>Comissão</th>
                    <th>Status</th>
                    <th>Ação</th>
                  </tr>
                </thead>
                <tbody>
                  {produtos.map((p) => (
                    <tr key={String(p.id_produto)}>
                      <td>{String(p.id_produto)}</td>
                      <td><strong>{String(p.nome)}</strong></td>
                      <td>{String(p.quantidade_estoque)}</td>
                      <td>R$ {Number(p.preco_normal_atual).toFixed(2)}</td>
                      <td>{Number(p.percentual_comissao).toFixed(1)}%</td>
                      <td>
                        <span className={`pill ${p.ativo ? 'pill-green' : 'pill-red'}`}>
                          {p.ativo ? 'Ativo' : 'Inativo'}
                        </span>
                      </td>
                      <td>
                        {Boolean(p.ativo) && (
                          <button className="btn btn-danger btn-sm" onClick={() => handleInativarProduto(Number(p.id_produto))}>
                            Inativar
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {tab === 'producao' && (
          <>
            <div className="card">
              <h3>Unidades de Produção / Fábricas (ECU-03 / RF-02)</h3>
              <table>
                <thead>
                  <tr>
                    <th>Unidade</th>
                    <th>CNPJ</th>
                    <th>Endereço</th>
                    <th>Área (m²)</th>
                    <th>Telefone</th>
                  </tr>
                </thead>
                <tbody>
                  {unidades.map((u) => (
                    <tr key={String(u.id_unidade)}>
                      <td><strong>{String(u.nome)}</strong></td>
                      <td>{String(u.cnpj)}</td>
                      <td>{String(u.endereco)}</td>
                      <td>{Number(u.area_construida).toLocaleString('pt-BR')} m²</td>
                      <td>{String(u.telefone)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="card">
              <h3>Grade N:M Produto × Fábrica (ECU-04 / RF-03)</h3>
              <table>
                <thead>
                  <tr>
                    <th>Unidade de Produção</th>
                    <th>Produto Fabricado</th>
                  </tr>
                </thead>
                <tbody>
                  {producao.map((r, i) => (
                    <tr key={i}>
                      <td>{String(r.unidade_nome)}</td>
                      <td><strong>{String(r.produto_nome)}</strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="card">
              <h3>Embalagens e Vínculo N:M com Produtos (ECU-05 / RF-04 & RF-05)</h3>
              <table>
                <thead>
                  <tr>
                    <th>Embalagem</th>
                    <th>Material</th>
                    <th>Custo</th>
                    <th>Volume</th>
                    <th>Produtos Compatíveis</th>
                  </tr>
                </thead>
                <tbody>
                  {embalagens.map((e) => (
                    <tr key={String(e.id_embalagem)}>
                      <td><strong>{String(e.nome)}</strong></td>
                      <td>{String(e.tipo_material)}</td>
                      <td>R$ {Number(e.custo_unitario).toFixed(2)}</td>
                      <td>{String(e.volume)} {String(e.unidade_volume)}</td>
                      <td>
                        {((e.produtos as Array<{ produto_nome: string }>) ?? []).map((p) => p.produto_nome).join(', ')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {tab === 'equipes' && (
          <>
            <div className="card">
              <h3>Nova Equipe de Vendas (ECU-06 / RF-06 / RN-05 — Região Imutável)</h3>
              <form onSubmit={handleCreateEquipe}>
                <div className="form-grid">
                  <div>
                    <label>Nome da Equipe</label>
                    <input value={eqForm.nome} onChange={(e) => setEqForm({ ...eqForm, nome: e.target.value })} placeholder="Ex: Equipe Sul MG" required />
                  </div>
                  <div>
                    <label>Região de Atendimento (Imutável após criação)</label>
                    <select value={eqForm.id_regiao} onChange={(e) => setEqForm({ ...eqForm, id_regiao: e.target.value })}>
                      {regioes.map((r) => (
                        <option key={String(r.id_regiao)} value={String(r.id_regiao)}>
                          {String(r.nome)} ({String(r.uf_referencia)})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <button type="submit" className="btn btn-primary">Criar Equipe</button>
              </form>
            </div>

            <div className="card">
              <h3>Equipes de Vendas e Gerência Atual (ECU-06 / ECU-08)</h3>
              <table>
                <thead>
                  <tr>
                    <th>Equipe</th>
                    <th>Região (Imutável)</th>
                    <th>Gerente Atual</th>
                  </tr>
                </thead>
                <tbody>
                  {equipes.map((e) => (
                    <tr key={String(e.id_equipe)}>
                      <td><strong>{String(e.nome)}</strong></td>
                      <td><span className="pill pill-blue">{String(e.regiao_nome)}</span></td>
                      <td>{String(e.gerente_atual ?? 'Sem gerente')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="card">
              <h3>Funcionários (Vendedores e Gerentes — ECU-07 / ECU-09)</h3>
              <table>
                <thead>
                  <tr>
                    <th>Nome</th>
                    <th>Cargo</th>
                    <th>CPF</th>
                    <th>CTPS</th>
                    <th>Telefones</th>
                    <th>Equipe Atual</th>
                  </tr>
                </thead>
                <tbody>
                  {funcionarios.map((f) => (
                    <tr key={String(f.id_funcionario)}>
                      <td><strong>{String(f.nome)}</strong></td>
                      <td><span className="pill pill-amber">{String(f.cargo)}</span></td>
                      <td>{String(f.cpf)}</td>
                      <td>{String(f.ctps)}</td>
                      <td>{((f.telefones as Array<{ numero: string }>) ?? []).map((t) => t.numero).join(' / ')}</td>
                      <td>{(f.equipe_atual as { equipe_nome?: string } | null)?.equipe_nome ?? '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {tab === 'clientes' && (
          <>
            <div className="card">
              <h3>Cadastrar Cliente Pessoa Jurídica (ECU-10 / RN-02 / RN-09)</h3>
              <form onSubmit={handleCreateCliente}>
                <div className="form-grid">
                  <div>
                    <label>Razão Social</label>
                    <input value={cliForm.razao_social} onChange={(e) => setCliForm({ ...cliForm, razao_social: e.target.value })} required />
                  </div>
                  <div>
                    <label>CNPJ (14 dígitos — PF/CPF bloqueado)</label>
                    <input value={cliForm.cnpj} onChange={(e) => setCliForm({ ...cliForm, cnpj: e.target.value })} placeholder="00.000.000/0001-00" required />
                  </div>
                  <div>
                    <label>Endereço</label>
                    <input value={cliForm.endereco} onChange={(e) => setCliForm({ ...cliForm, endereco: e.target.value })} required />
                  </div>
                  <div>
                    <label>Telefone</label>
                    <input value={cliForm.telefone} onChange={(e) => setCliForm({ ...cliForm, telefone: e.target.value })} required />
                  </div>
                  <div>
                    <label>Pessoa de Contato</label>
                    <input value={cliForm.pessoa_contato} onChange={(e) => setCliForm({ ...cliForm, pessoa_contato: e.target.value })} required />
                  </div>
                </div>
                <button type="submit" className="btn btn-primary">Salvar Cliente PJ</button>
              </form>
            </div>

            <div className="card">
              <h3>Clientes PJ Cadastrados</h3>
              <table>
                <thead>
                  <tr>
                    <th>Razão Social</th>
                    <th>CNPJ</th>
                    <th>Contato</th>
                    <th>Telefone</th>
                  </tr>
                </thead>
                <tbody>
                  {clientes.map((c) => (
                    <tr key={String(c.id_cliente)}>
                      <td><strong>{String(c.razao_social)}</strong></td>
                      <td>{String(c.cnpj)}</td>
                      <td>{String(c.pessoa_contato)}</td>
                      <td>{String(c.telefone)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {tab === 'pedidos' && (
          <>
            <div className="card">
              <h3>Emitir Pedido de Venda (ECU-11 / RN-10 / RN-11)</h3>
              <form onSubmit={handleCreatePedido}>
                <div className="form-grid">
                  <div>
                    <label>Cliente PJ</label>
                    <select value={pedForm.id_cliente} onChange={(e) => setPedForm({ ...pedForm, id_cliente: e.target.value })}>
                      {clientes.map((c) => (
                        <option key={String(c.id_cliente)} value={String(c.id_cliente)}>
                          {String(c.razao_social)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label>Produto</label>
                    <select value={pedForm.id_produto} onChange={(e) => setPedForm({ ...pedForm, id_produto: e.target.value })}>
                      {produtos.filter((p) => p.ativo).map((p) => (
                        <option key={String(p.id_produto)} value={String(p.id_produto)}>
                          {String(p.nome)} (Est: {String(p.quantidade_estoque)} | Normal: R$ {Number(p.preco_normal_atual).toFixed(2)})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label>Quantidade Vendida</label>
                    <input type="number" value={pedForm.quantidade_vendida} onChange={(e) => setPedForm({ ...pedForm, quantidade_vendida: e.target.value })} required />
                  </div>
                  <div>
                    <label>Data de Emissão</label>
                    <input type="date" value={pedForm.data_emissao} onChange={(e) => setPedForm({ ...pedForm, data_emissao: e.target.value })} required />
                  </div>
                </div>
                <button type="submit" className="btn btn-primary">Finalizar Pedido</button>
              </form>
            </div>

            <div className="card">
              <h3>Pedidos de Venda Registrados</h3>
              <table>
                <thead>
                  <tr>
                    <th>Nº Pedido</th>
                    <th>Data</th>
                    <th>Cliente PJ</th>
                    <th>Vendedor</th>
                    <th>Total</th>
                    <th>Comissão</th>
                  </tr>
                </thead>
                <tbody>
                  {pedidos.map((p) => (
                    <tr key={String(p.id_pedido)}>
                      <td><code>{String(p.numero_pedido)}</code></td>
                      <td>{String(p.data_emissao)}</td>
                      <td>{String(p.cliente_nome)}</td>
                      <td>{String(p.vendedor_nome)}</td>
                      <td><strong>R$ {Number(p.valor_total).toFixed(2)}</strong></td>
                      <td>R$ {Number(p.valor_comissao_total).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {tab === 'campanhas' && (
          <>
            <div className="card">
              <h3>Nova Campanha Publicitária (ECU-12 / RF-12 / RN-11)</h3>
              <form onSubmit={handleCreateCampanha}>
                <div className="form-grid">
                  <div>
                    <label>Nome da Campanha</label>
                    <input value={campForm.nome} onChange={(e) => setCampForm({ ...campForm, nome: e.target.value })} placeholder="Ex: Verão BeboSim 2026" required />
                  </div>
                  <div>
                    <label>Garoto(a)-Propaganda</label>
                    <input value={campForm.garoto_propaganda} onChange={(e) => setCampForm({ ...campForm, garoto_propaganda: e.target.value })} required />
                  </div>
                  <div>
                    <label>Data Início</label>
                    <input type="date" value={campForm.data_inicio} onChange={(e) => setCampForm({ ...campForm, data_inicio: e.target.value })} required />
                  </div>
                  <div>
                    <label>Data Fim</label>
                    <input type="date" value={campForm.data_fim} onChange={(e) => setCampForm({ ...campForm, data_fim: e.target.value })} required />
                  </div>
                  <div>
                    <label>Produto Participante</label>
                    <select value={campForm.id_produto} onChange={(e) => setCampForm({ ...campForm, id_produto: e.target.value })}>
                      {produtos.filter((p) => p.ativo).map((p) => (
                        <option key={String(p.id_produto)} value={String(p.id_produto)}>
                          {String(p.nome)} (Normal: R$ {Number(p.preco_normal_atual).toFixed(2)})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label>Preço Promocional (&lt; normal)</label>
                    <input type="number" step="0.01" value={campForm.preco_promocional} onChange={(e) => setCampForm({ ...campForm, preco_promocional: e.target.value })} required />
                  </div>
                </div>
                <button type="submit" className="btn btn-primary">Salvar Campanha</button>
              </form>
            </div>

            <div className="card">
              <h3>Campanhas Cadastradas</h3>
              <table>
                <thead>
                  <tr>
                    <th>Campanha</th>
                    <th>Garoto(a)-Propaganda</th>
                    <th>Vigência</th>
                    <th>Itens Promocionais</th>
                  </tr>
                </thead>
                <tbody>
                  {campanhas.map((c) => (
                    <tr key={String(c.id_campanha)}>
                      <td><strong>{String(c.nome)}</strong></td>
                      <td>{String(c.garoto_propaganda)}</td>
                      <td>{String(c.data_inicio)} a {String(c.data_fim)}</td>
                      <td>
                        {((c.itens as Array<{ produto_nome: string; preco_promocional: number }>) ?? [])
                          .map((i) => `${i.produto_nome}: R$ ${Number(i.preco_promocional).toFixed(2)}`)
                          .join(' | ')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {tab === 'relatorios' && relatorio && (
          <>
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <h3 style={{ margin: 0 }}>Vendas e Comissões por Vendedor / Equipe / Região (ECU-13)</h3>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={async () => {
                    const r = await apiRequest<string>('/relatorios/gerencia-consolidado?formato=csv', { token });
                    if (r.ok) {
                      const blob = new Blob([r.data], { type: 'text/csv;charset=utf-8' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = 'relatorio_vendas_bebosim.csv';
                      a.click();
                    }
                  }}
                >
                  Exportar CSV
                </button>
              </div>
              <table>
                <thead>
                  <tr>
                    <th>Vendedor</th>
                    <th>Equipe</th>
                    <th>Região</th>
                    <th>Pedidos</th>
                    <th>Total Vendas</th>
                    <th>Comissão</th>
                  </tr>
                </thead>
                <tbody>
                  {((relatorio.vendas_por_vendedor as Array<Record<string, unknown>>) ?? []).map((r, idx) => (
                    <tr key={idx}>
                      <td><strong>{String(r.vendedor)}</strong></td>
                      <td>{String(r.equipe)}</td>
                      <td>{String(r.regiao)}</td>
                      <td>{String(r.total_pedidos)}</td>
                      <td>R$ {Number(r.total_vendas).toFixed(2)}</td>
                      <td>R$ {Number(r.total_comissao).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="card">
              <h3>Trilha de Auditoria Recente (RNF-06)</h3>
              <table>
                <thead>
                  <tr>
                    <th>Data/Hora</th>
                    <th>Usuário</th>
                    <th>Entidade</th>
                    <th>Ação</th>
                    <th>Detalhes</th>
                  </tr>
                </thead>
                <tbody>
                  {((relatorio.auditoria_recente as Array<Record<string, unknown>>) ?? []).map((a) => (
                    <tr key={String(a.id_log)}>
                      <td>{String(a.criado_em)}</td>
                      <td>{String(a.usuario_email)}</td>
                      <td><code>{String(a.entidade)}</code></td>
                      <td><span className="pill pill-blue">{String(a.acao)}</span></td>
                      <td><code>{String(a.detalhes)}</code></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {tab === 'qa' && (
          <div className="card">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <ShieldCheck size={20} color="#f59e0b" /> Laboratório QA — Demonstração Ao Vivo dos 5 Defeitos Corrigidos (Ciclo 2)
            </h3>
            <p style={{ color: '#94a3b8', fontSize: '0.88rem', marginBottom: 14 }}>
              Dispara em tempo real contra a API os 5 casos críticos/altos reprovados no Ciclo 1 (<code>CT-16</code>,{' '}
              <code>CT-20</code>, <code>CT-24</code>, <code>CT-29</code> e <code>CT-31</code>) provando que todas as correções
              estão ativas em produção.
            </p>
            <button className="btn btn-primary" onClick={runLiveQaDemo}>
              <FlaskConical size={16} /> Executar Verificação Ao Vivo (DEF-01 a DEF-05)
            </button>

            {qaOutput.length > 0 && (
              <div style={{ marginTop: 18 }}>
                {qaOutput.map((item) => (
                  <div key={item.ct} className="card" style={{ background: '#162033', marginBottom: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong>
                        {item.ct} — {item.title}
                      </strong>
                      <span className={`pill ${item.passed ? 'pill-green' : 'pill-red'}`}>
                        HTTP {item.status} • {item.passed ? 'APROVADO' : 'REPROVADO'}
                      </span>
                    </div>
                    <pre className="json-box">{JSON.stringify(item.body, null, 2)}</pre>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
