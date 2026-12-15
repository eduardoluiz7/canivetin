import { arred, calcularINSS, calcularIRRF } from './impostos';

export interface EntradaFerias {
  salario: number;
  mediaVariaveis: number; // média de horas extras, comissões etc.
  dias: number; // dias de descanso
  venderDias: boolean; // abono pecuniário de 10 dias
  adiantar13: boolean;
  dependentes: number;
}

export interface ResultadoFerias {
  dias: number;
  ferias: number;
  terco: number;
  abono: number;
  tercoAbono: number;
  adiantamento13: number;
  inss: number;
  irrf: number;
  bruto: number;
  liquido: number;
}

export type ErroFerias = { erro: string };

export function calcularFerias(e: EntradaFerias): ResultadoFerias | ErroFerias {
  if (!(e.salario > 0)) return { erro: 'Informe o salário.' };
  const dias = Math.floor(e.dias);
  if (dias < 5 || dias > 30) return { erro: 'Cada período de férias tem entre 5 e 30 dias.' };
  if (e.venderDias && dias + 10 > 30) return { erro: 'Pra vender 10 dias, tire no máximo 20 de descanso.' };

  const base = e.salario + Math.max(0, e.mediaVariaveis);
  const diaria = base / 30;
  const ferias = arred(diaria * dias);
  const terco = arred(ferias / 3);
  // Abono pecuniário (art. 143 da CLT): 1/3 das férias convertido em dinheiro, sem INSS e sem IR.
  const abono = e.venderDias ? arred(diaria * 10) : 0;
  const tercoAbono = arred(abono / 3);
  const adiantamento13 = e.adiantar13 ? arred(base / 2) : 0;

  const tributavel = ferias + terco;
  const inss = calcularINSS(tributavel);
  const irrf = calcularIRRF(tributavel, { inss, dependentes: e.dependentes, permitirSimplificado: true });
  const bruto = arred(ferias + terco + abono + tercoAbono + adiantamento13);
  return {
    dias,
    ferias,
    terco,
    abono,
    tercoAbono,
    adiantamento13,
    inss,
    irrf,
    bruto,
    liquido: arred(bruto - inss - irrf),
  };
}

export interface EntradaDecimo {
  salario: number;
  mediaVariaveis: number;
  meses: number; // meses com 15 dias ou mais de trabalho no ano
  dependentes: number;
}

export interface ResultadoDecimo {
  meses: number;
  bruto: number;
  primeiraParcela: number;
  inss: number;
  irrf: number;
  segundaParcela: number;
  liquidoTotal: number;
}

export function calcularDecimo(e: EntradaDecimo): ResultadoDecimo | ErroFerias {
  if (!(e.salario > 0)) return { erro: 'Informe o salário.' };
  const meses = Math.floor(e.meses);
  if (meses < 1 || meses > 12) return { erro: 'Os meses trabalhados vão de 1 a 12.' };
  const base = e.salario + Math.max(0, e.mediaVariaveis);
  const bruto = arred((base / 12) * meses);
  // A 1ª parcela sai sem descontos; INSS e IR ficam todos na 2ª.
  const primeiraParcela = arred(bruto / 2);
  const inss = calcularINSS(bruto);
  // O 13º tem tributação exclusiva: não usa o desconto simplificado.
  const irrf = calcularIRRF(bruto, { inss, dependentes: e.dependentes, permitirSimplificado: false });
  const segundaParcela = arred(bruto - primeiraParcela - inss - irrf);
  return { meses, bruto, primeiraParcela, inss, irrf, segundaParcela, liquidoTotal: arred(bruto - inss - irrf) };
}
