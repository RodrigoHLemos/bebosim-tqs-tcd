// cypress/e2e/bebosim_regras_criticas.cy.js — Suíte de Regressão E2E (Apêndice B do TCD)
describe('BeboSim - Regressão de Regras Críticas (ECU-01, ECU-06, ECU-10, ECU-12)', () => {
  const apiBase = Cypress.env('API_URL') || '';

  beforeEach(() => {
    cy.request('POST', `${apiBase}/api/auth/login`, {
      email: 'admin@bebosim.com.br',
      senha: 'BeboSim@2026'
    }).then((res) => {
      expect(res.status).to.eq(200);
      Cypress.env('ADMIN_TOKEN', res.body.token);
    });
  });

  it('CT-16: Deve rejeitar alteração de região da equipe via API (RN-05)', () => {
    cy.request({
      method: 'PUT',
      url: `${apiBase}/api/equipes/1`,
      headers: { Authorization: `Bearer ${Cypress.env('ADMIN_TOKEN')}` },
      body: { nome: 'Equipe Vitória Alpha', id_regiao: 2 },
      failOnStatusCode: false
    }).then((response) => {
      expect(response.status).to.eq(422);
      expect(response.body.message).to.include('Não é permitido alterar a região');
    });
  });

  it('CT-24: Deve rejeitar cliente Pessoa Física (CPF) e CNPJ DV inválido (RN-09 / RN-02)', () => {
    cy.request({
      method: 'POST',
      url: `${apiBase}/api/clientes`,
      headers: { Authorization: `Bearer ${Cypress.env('ADMIN_TOKEN')}` },
      body: {
        razao_social: 'Cliente PF Inválido',
        cnpj: '123.456.789-09',
        endereco: 'Rua Teste, 10',
        telefone: '(27) 99999-0000',
        pessoa_contato: 'Teste'
      },
      failOnStatusCode: false
    }).then((response) => {
      expect(response.status).to.eq(422);
      expect(response.body.message).to.include('Pessoas Jurídicas');
    });
  });

  it('CT-31: Deve rejeitar preço promocional igual ao preço normal (RN-11)', () => {
    cy.request({
      method: 'POST',
      url: `${apiBase}/api/campanhas`,
      headers: { Authorization: `Bearer ${Cypress.env('ADMIN_TOKEN')}` },
      body: {
        nome: 'Teste Limite Preço',
        data_inicio: '2026-12-01',
        data_fim: '2026-12-31',
        garoto_propaganda: 'Guga',
        itens: [{ id_produto: 1, preco_promocional: 4.5 }]
      },
      failOnStatusCode: false
    }).then((response) => {
      expect(response.status).to.eq(422);
      expect(response.body.message).to.include('inferior ao preço normal');
    });
  });
});
