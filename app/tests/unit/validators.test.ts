import { describe, it, expect } from 'vitest';
import {
  calculateOrderTotals,
  formatCNPJ,
  formatCPF,
  isDateRangeValid,
  isIsoDate,
  isValidCNPJ,
  isValidCPF,
  isValidEmail,
  resolveEffectivePrice,
  validateEmbalagemInput,
  validateProdutoInput
} from '../../server/validators.js';
import { hashPassword, signToken, verifyPassword, verifyToken } from '../../server/auth.js';

describe('Testes Unitários — Validadores de Domínio BeboSim (RN-01 a RN-12)', () => {
  it('RN-06: Deve validar CPFs sintéticos válidos e rejeitar inválidos/repetidos', () => {
    expect(isValidCPF('123.456.789-09')).toBe(true);
    expect(isValidCPF('234.567.891-73')).toBe(true);
    expect(isValidCPF('345.678.912-28')).toBe(true);
    expect(isValidCPF('123.456.789-99')).toBe(false);
    expect(isValidCPF('111.111.111-11')).toBe(false);
    expect(isValidCPF('12345')).toBe(false);
    expect(formatCPF('12345678909')).toBe('123.456.789-09');
  });

  it('RN-02 / RN-09: Deve validar CNPJs Módulo 11 válidos e rejeitar inválidos/CPF', () => {
    expect(isValidCNPJ('57.841.290/0001-13')).toBe(true);
    expect(isValidCNPJ('22.333.444/0001-81')).toBe(true);
    expect(isValidCNPJ('33.444.555/0001-81')).toBe(true);
    expect(isValidCNPJ('44.555.666/0001-81')).toBe(true);
    expect(isValidCNPJ('44.555.666/0001-99')).toBe(false); // DEF-03
    expect(isValidCNPJ('123.456.789-09')).toBe(false); // CPF não é CNPJ
    expect(isValidCNPJ('00.000.000/0000-00')).toBe(false);
    expect(formatCNPJ('57841290000113')).toBe('57.841.290/0001-13');
  });

  it('RN-01: Deve validar limites de preço, estoque e comissão de produto', () => {
    expect(
      validateProdutoInput({
        nome: 'Cerveja Branca',
        quantidade_estoque: 0,
        preco_normal_atual: 0.01,
        percentual_comissao: 0,
        formula_producao: 'Água e malte'
      })
    ).toHaveLength(0);

    expect(
      validateProdutoInput({
        nome: 'Cerveja Premium',
        quantidade_estoque: 100,
        preco_normal_atual: 12.5,
        percentual_comissao: 100,
        formula_producao: 'Água e malte'
      })
    ).toHaveLength(0);

    const errs = validateProdutoInput({
      nome: '',
      quantidade_estoque: -1,
      preco_normal_atual: 0,
      percentual_comissao: 100.01,
      formula_producao: ''
    });
    expect(errs.length).toBe(5);
  });

  it('RN-04: Deve validar embalagem (custo > 0, volume > 0, unidade válida)', () => {
    expect(
      validateEmbalagemInput({
        nome: 'Lata 350 ml',
        tipo_material: 'Alumínio',
        custo_unitario: 0.45,
        volume: 350,
        unidade_volume: 'ml'
      })
    ).toHaveLength(0);

    const errs = validateEmbalagemInput({
      nome: 'Inválida',
      tipo_material: 'Vidro',
      custo_unitario: 0,
      volume: -10,
      unidade_volume: 'galao'
    });
    expect(errs.length).toBe(3);
  });

  it('RN-11: Deve resolver preço normal, promocional único e menor preço em sobreposição', () => {
    expect(resolveEffectivePrice(4.5, [])).toEqual({ preco_unitario: 4.5, id_campanha_aplicada: null });
    expect(resolveEffectivePrice(4.5, [{ id_campanha: 1, preco_promocional: 3.8 }])).toEqual({
      preco_unitario: 3.8,
      id_campanha_aplicada: 1
    });
    expect(
      resolveEffectivePrice(4.5, [
        { id_campanha: 1, preco_promocional: 3.8 },
        { id_campanha: 2, preco_promocional: 3.5 }
      ])
    ).toEqual({ preco_unitario: 3.5, id_campanha_aplicada: 2 });
  });

  it('RN-10: Deve calcular totais e comissões do pedido multiproduto com precisão', () => {
    const res = calculateOrderTotals([
      { quantidade: 100, preco_unitario: 4.5, percentual_comissao: 5 },
      { quantidade: 50, preco_unitario: 3.0, percentual_comissao: 4 }
    ]);
    expect(res).toEqual({ valor_total: 600, valor_comissao_total: 28.5 });
  });

  it('Datas e e-mail: deve validar intervalos ISO e formatos de e-mail', () => {
    expect(isIsoDate('2026-12-01')).toBe(true);
    expect(isIsoDate('2026-02-30')).toBe(false);
    expect(isDateRangeValid('2026-03-01', '2026-03-01')).toBe(true);
    expect(isDateRangeValid('2026-03-01', '2026-02-28')).toBe(false);
    expect(isValidEmail('vendedor1@bebosim.com.br')).toBe(true);
    expect(isValidEmail('invalido-email')).toBe(false);
  });

  it('RNF-02: Deve gerar hash scrypt seguro e validar/rejeitar tokens JWT HMAC-SHA256', () => {
    const hash = hashPassword('BeboSim@2026');
    expect(hash).not.toContain('BeboSim@2026');
    expect(verifyPassword('BeboSim@2026', hash)).toBe(true);
    expect(verifyPassword('SenhaErrada', hash)).toBe(false);

    const token = signToken({
      id_usuario: 1,
      nome: 'Admin',
      email: 'admin@bebosim.com.br',
      perfil: 'GERENTE_GERAL',
      id_funcionario: null
    });
    const decoded = verifyToken(token);
    expect(decoded?.email).toBe('admin@bebosim.com.br');
    expect(verifyToken(`${token}tampered`)).toBeNull();
  });
});
