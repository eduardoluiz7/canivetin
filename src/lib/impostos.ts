import {
  INSS_FAIXAS,
  IRRF_FAIXAS,
  IRRF_DEDUCAO_DEPENDENTE,
  IRRF_DESCONTO_SIMPLIFICADO,
  IRRF_REDUCAO,
} from './tabelas-2026';

export const arred = (v: number) => Math.round((v + Number.EPSILON) * 100) / 100;

/** INSS progressivo do empregado, faixa a faixa, limitado ao teto. */
export function calcularINSS(base: number): number {
  if (base <= 0) return 0;
  let total = 0;
  let anterior = 0;
  for (const faixa of INSS_FAIXAS) {
    if (base <= anterior) break;
    const fatia = Math.min(base, faixa.ate) - anterior;
    total += fatia * faixa.aliquota;
    anterior = faixa.ate;
  }
  return arred(total);
}

/** Imposto pela tabela progressiva, sem a redução da Lei 15.270. */
function impostoTabela(base: number): number {
  if (base <= 0) return 0;
  const faixa = IRRF_FAIXAS.find((f) => base <= f.ate)!;
  return Math.max(0, base * faixa.aliquota - faixa.deducao);
}

/** Redução da Lei 15.270/2025, calculada sobre o rendimento bruto tributável. */
export function reducaoLei15270(rendimentoBruto: number): number {
  const r = IRRF_REDUCAO;
  if (rendimentoBruto <= r.isencaoAte) return r.reducaoMaximaIsencao;
  if (rendimentoBruto <= r.transicaoAte) return Math.max(0, r.constante - r.fator * rendimentoBruto);
  return 0;
}

export interface OpcoesIRRF {
  inss: number;
  dependentes: number;
  /** O desconto simplificado só vale para rendimentos mensais, não para o 13º. */
  permitirSimplificado: boolean;
}

/** IRRF mensal: usa a dedução mais vantajosa e depois aplica a redução. */
export function calcularIRRF(rendimentoBruto: number, opcoes: OpcoesIRRF): number {
  if (rendimentoBruto <= 0) return 0;
  const deducoesLegais = opcoes.inss + opcoes.dependentes * IRRF_DEDUCAO_DEPENDENTE;
  const deducao = opcoes.permitirSimplificado
    ? Math.max(deducoesLegais, IRRF_DESCONTO_SIMPLIFICADO)
    : deducoesLegais;
  const imposto = impostoTabela(rendimentoBruto - deducao);
  const reducao = Math.min(imposto, reducaoLei15270(rendimentoBruto));
  return arred(Math.max(0, imposto - reducao));
}
