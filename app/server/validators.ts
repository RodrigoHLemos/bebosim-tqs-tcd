// Validadores puros de domínio do sistema BeboSim (RN-01 a RN-12)

export function onlyDigits(value: string): string {
  return String(value ?? '').replace(/\D/g, '');
}

/**
 * Validação oficial de CPF (11 dígitos + dígitos verificadores Módulo 11) — RN-06
 */
export function isValidCPF(cpfRaw: string): boolean {
  const digits = onlyDigits(cpfRaw);
  if (digits.length !== 11) return false;
  if (/^(\d)\1{10}$/.test(digits)) return false;

  const nums = digits.split('').map(Number);
  let sum1 = 0;
  for (let i = 0; i < 9; i++) sum1 += nums[i] * (10 - i);
  const rem1 = (sum1 * 10) % 11;
  const d1 = rem1 === 10 ? 0 : rem1;
  if (d1 !== nums[9]) return false;

  let sum2 = 0;
  for (let i = 0; i < 10; i++) sum2 += nums[i] * (11 - i);
  const rem2 = (sum2 * 10) % 11;
  const d2 = rem2 === 10 ? 0 : rem2;
  return d2 === nums[10];
}

/**
 * Validação oficial de CNPJ (14 dígitos + dígitos verificadores Módulo 11) — RN-02 e RN-09
 */
export function isValidCNPJ(cnpjRaw: string): boolean {
  const digits = onlyDigits(cnpjRaw);
  if (digits.length !== 14) return false;
  if (/^(\d)\1{13}$/.test(digits)) return false;

  const nums = digits.split('').map(Number);
  const w1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  const r1 = w1.reduce((acc, w, idx) => acc + nums[idx] * w, 0) % 11;
  const d1 = r1 < 2 ? 0 : 11 - r1;
  if (d1 !== nums[12]) return false;

  const w2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  const r2 = w2.reduce((acc, w, idx) => acc + nums[idx] * w, 0) % 11;
  const d2 = r2 < 2 ? 0 : 11 - r2;
  return d2 === nums[13];
}

export function formatCNPJ(cnpjRaw: string): string {
  const d = onlyDigits(cnpjRaw);
  if (d.length !== 14) return cnpjRaw;
  return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}/${d.slice(8, 12)}-${d.slice(12)}`;
}

export function formatCPF(cpfRaw: string): string {
  const d = onlyDigits(cpfRaw);
  if (d.length !== 11) return cpfRaw;
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email ?? '').trim());
}

export function isIsoDate(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(dateStr ?? ''))) return false;
  const dt = new Date(`${dateStr}T00:00:00Z`);
  return !Number.isNaN(dt.getTime()) && dt.toISOString().slice(0, 10) === dateStr;
}

export function isDateRangeValid(start: string, end: string): boolean {
  if (!isIsoDate(start) || !isIsoDate(end)) return false;
  return end >= start;
}

export interface ValidationError {
  field: string;
  message: string;
}

export function validateProdutoInput(input: {
  nome?: string;
  quantidade_estoque?: number;
  preco_normal_atual?: number;
  percentual_comissao?: number;
  formula_producao?: string;
}): ValidationError[] {
  const errors: ValidationError[] = [];
  if (!input.nome || !String(input.nome).trim()) {
    errors.push({ field: 'nome', message: 'O nome do produto é obrigatório.' });
  }
  if (
    input.quantidade_estoque === undefined ||
    !Number.isInteger(Number(input.quantidade_estoque)) ||
    Number(input.quantidade_estoque) < 0
  ) {
    errors.push({
      field: 'quantidade_estoque',
      message: 'A quantidade em estoque deve ser um número inteiro maior ou igual a zero (RN-01).'
    });
  }
  if (
    input.preco_normal_atual === undefined ||
    Number.isNaN(Number(input.preco_normal_atual)) ||
    Number(input.preco_normal_atual) <= 0
  ) {
    errors.push({
      field: 'preco_normal_atual',
      message: 'O preço normal de venda deve ser maior que zero (RN-01).'
    });
  }
  if (
    input.percentual_comissao === undefined ||
    Number.isNaN(Number(input.percentual_comissao)) ||
    Number(input.percentual_comissao) < 0 ||
    Number(input.percentual_comissao) > 100
  ) {
    errors.push({
      field: 'percentual_comissao',
      message: 'O percentual de comissão deve estar entre 0% e 100% (RN-01).'
    });
  }
  if (!input.formula_producao || !String(input.formula_producao).trim()) {
    errors.push({ field: 'formula_producao', message: 'A fórmula de produção é obrigatória.' });
  }
  return errors;
}

export function validateEmbalagemInput(input: {
  nome?: string;
  tipo_material?: string;
  custo_unitario?: number;
  volume?: number;
  unidade_volume?: string;
}): ValidationError[] {
  const errors: ValidationError[] = [];
  if (!input.nome?.trim()) errors.push({ field: 'nome', message: 'O nome da embalagem é obrigatório.' });
  if (!input.tipo_material?.trim()) errors.push({ field: 'tipo_material', message: 'O tipo de material é obrigatório.' });
  if (Number(input.custo_unitario) <= 0 || Number.isNaN(Number(input.custo_unitario))) {
    errors.push({ field: 'custo_unitario', message: 'Custo e volume da embalagem devem ser maiores que zero (RN-04).' });
  }
  if (Number(input.volume) <= 0 || Number.isNaN(Number(input.volume))) {
    errors.push({ field: 'volume', message: 'Custo e volume da embalagem devem ser maiores que zero (RN-04).' });
  }
  if (!['ml', 'L', 'cl'].includes(String(input.unidade_volume ?? ''))) {
    errors.push({ field: 'unidade_volume', message: 'A unidade do volume deve ser ml, L ou cl (RN-04).' });
  }
  return errors;
}

/**
 * Resolve o melhor preço vigente (RN-11):
 * Se houver 1 ou mais campanhas ativas na data de emissão para o produto, retorna o menor preço promocional.
 * Caso contrário, retorna o preço normal atual.
 */
export function resolveEffectivePrice(
  precoNormal: number,
  activeCampaignPrices: Array<{ id_campanha: number; preco_promocional: number }>
): { preco_unitario: number; id_campanha_aplicada: number | null } {
  if (!activeCampaignPrices.length) {
    return { preco_unitario: Number(precoNormal.toFixed(2)), id_campanha_aplicada: null };
  }
  const best = activeCampaignPrices.reduce((min, curr) =>
    curr.preco_promocional < min.preco_promocional ? curr : min
  );
  return {
    preco_unitario: Number(best.preco_promocional.toFixed(2)),
    id_campanha_aplicada: best.id_campanha
  };
}

export function calculateOrderTotals(
  items: Array<{ quantidade: number; preco_unitario: number; percentual_comissao: number }>
): { valor_total: number; valor_comissao_total: number } {
  let total = 0;
  let comissao = 0;
  for (const item of items) {
    const subtotal = item.quantidade * item.preco_unitario;
    total += subtotal;
    comissao += subtotal * (item.percentual_comissao / 100);
  }
  return {
    valor_total: Number(total.toFixed(2)),
    valor_comissao_total: Number(comissao.toFixed(2))
  };
}
