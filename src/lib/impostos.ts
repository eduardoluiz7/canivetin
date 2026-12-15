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

export interface DetalheIRRF {
  base: number;
  deducao: number;
  usouSimplificado: boolean;
  aliquota: number;
  impostoTabela: number;
  reducao: number;
  imposto: number;
}

/** IRRF mensal: usa a dedução mais vantajosa e depois aplica a redução da Lei 15.270. */
export function detalharIRRF(rendimentoBruto: number, opcoes: OpcoesIRRF): DetalheIRRF {
  const deducoesLegais = opcoes.inss + opcoes.dependentes * IRRF_DEDUCAO_DEPENDENTE;
  const usouSimplificado = opcoes.permitirSimplificado && IRRF_DESCONTO_SIMPLIFICADO > deducoesLegais;
  const deducao = usouSimplificado ? IRRF_DESCONTO_SIMPLIFICADO : deducoesLegais;
  const base = Math.max(0, rendimentoBruto - deducao);
  const faixa = IRRF_FAIXAS.find((f) => base <= f.ate)!;
  const tabela = rendimentoBruto > 0 ? impostoTabela(base) : 0;
  const reducao = Math.min(tabela, reducaoLei15270(rendimentoBruto));
  return {
    base: arred(base),
    deducao: arred(deducao),
    usouSimplificado,
    aliquota: faixa.aliquota,
    impostoTabela: arred(tabela),
    reducao: arred(reducao),
    imposto: arred(Math.max(0, tabela - reducao)),
  };
}

export function calcularIRRF(rendimentoBruto: number, opcoes: OpcoesIRRF): number {
  return detalharIRRF(rendimentoBruto, opcoes).imposto;
}
