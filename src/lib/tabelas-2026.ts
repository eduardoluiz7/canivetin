/**
 * Tabelas oficiais usadas nos cálculos de 2026.
 *
 * INSS: Portaria Interministerial MPS/MF nº 13, de 9 de janeiro de 2026.
 * IRRF: tabela progressiva mensal vigente desde maio de 2025, com a redução
 * da Lei 15.270/2025 (isenção até R$ 5.000 e redução parcial até R$ 7.350).
 *
 * Quando as tabelas mudarem, basta atualizar este arquivo.
 */

export const ANO_TABELAS = 2026;
export const SALARIO_MINIMO = 1621.0;

export const INSS_FAIXAS = [
  { ate: 1621.0, aliquota: 0.075 },
  { ate: 2902.84, aliquota: 0.09 },
  { ate: 4354.27, aliquota: 0.12 },
  { ate: 8475.55, aliquota: 0.14 },
] as const;

export const IRRF_FAIXAS = [
  { ate: 2428.8, aliquota: 0, deducao: 0 },
  { ate: 2826.65, aliquota: 0.075, deducao: 182.16 },
  { ate: 3751.05, aliquota: 0.15, deducao: 394.16 },
  { ate: 4664.68, aliquota: 0.225, deducao: 675.49 },
  { ate: Infinity, aliquota: 0.275, deducao: 908.73 },
] as const;

export const IRRF_DEDUCAO_DEPENDENTE = 189.59;
export const IRRF_DESCONTO_SIMPLIFICADO = 607.2;

/** Lei 15.270/2025: redução do imposto mensal. */
export const IRRF_REDUCAO = {
  isencaoAte: 5000.0,
  reducaoMaximaIsencao: 312.89,
  transicaoAte: 7350.0,
  constante: 978.62,
  fator: 0.133145,
} as const;

export const FGTS_ALIQUOTA = 0.08;

/** DAS do MEI de prestação de serviços: 5% do salário mínimo de INSS + R$ 5 de ISS. */
export const DAS_MEI_SERVICOS = Math.round((SALARIO_MINIMO * 0.05 + 5) * 100) / 100;
export const MEI_LIMITE_ANUAL = 81000;

/** Seguro-desemprego, valores desde 11/01/2026 (Resolução Codefat 957/2022, reajuste pelo INPC). */
export const SEGURO_DESEMPREGO = {
  faixa1: 2222.17,
  faixa2: 3703.99,
  baseFaixa2: 1777.74,
  teto: 2518.65,
} as const;
