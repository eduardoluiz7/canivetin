import { arred, calcularINSS, detalharIRRF, type DetalheIRRF } from './impostos';

export interface EntradaSalario {
  bruto: number;
  dependentes: number;
  valeTransporte: boolean;
  outrosDescontos: number;
}

export interface ResultadoSalario {
  bruto: number;
  inss: number;
  irrf: DetalheIRRF;
  valeTransporte: number;
  outrosDescontos: number;
  totalDescontos: number;
  liquido: number;
  /** Quanto do bruto vai para INSS + IR. */
  aliquotaEfetiva: number;
}

export function calcularSalario(e: EntradaSalario): ResultadoSalario {
  const bruto = Math.max(0, e.bruto);
  const inss = calcularINSS(bruto);
  const irrf = detalharIRRF(bruto, { inss, dependentes: e.dependentes, permitirSimplificado: true });
  // O desconto do vale-transporte é de até 6% do salário base (Lei 7.418/85).
  const valeTransporte = e.valeTransporte ? arred(bruto * 0.06) : 0;
  const outros = Math.max(0, e.outrosDescontos);
  const totalDescontos = arred(inss + irrf.imposto + valeTransporte + outros);
  return {
    bruto,
    inss,
    irrf,
    valeTransporte,
    outrosDescontos: outros,
    totalDescontos,
    liquido: arred(bruto - totalDescontos),
    aliquotaEfetiva: bruto > 0 ? (inss + irrf.imposto) / bruto : 0,
  };
}
