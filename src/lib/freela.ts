import { arred } from './impostos';
import { DAS_MEI_SERVICOS, MEI_LIMITE_ANUAL } from './tabelas-2026';

export type Regime = 'mei' | 'simples' | 'outro';

export interface EntradaFreela {
  rendaDesejada: number; // quanto quer tirar por mês, livre
  custosMensais: number; // software, internet, equipamento, contador...
  horasPorDia: number;
  diasPorSemana: number;
  semanasDeFolga: number; // por ano: férias, feriados, doença
  percentualNaoFaturavel: number; // 0 a 0.9: prospecção, administrativo, estudo
  regime: Regime;
  aliquota: number; // usada em 'simples' e 'outro', de 0 a 0.6
  reserva: number; // margem pra imprevistos e meses fracos, 0 a 1
}

export interface ResultadoFreela {
  horasFaturaveisMes: number;
  faturamentoMensal: number;
  impostoMensal: number;
  reservaMensal: number;
  valorHora: number;
  valorDia: number;
  faturamentoAnual: number;
  passaLimiteMei: boolean;
}

export type ErroFreela = { erro: string };

export function calcularFreela(e: EntradaFreela): ResultadoFreela | ErroFreela {
  if (!(e.rendaDesejada > 0)) return { erro: 'Informe quanto você quer ganhar por mês.' };
  if (!(e.horasPorDia > 0 && e.horasPorDia <= 16)) return { erro: 'As horas por dia vão de 1 a 16.' };
  if (!(e.diasPorSemana > 0 && e.diasPorSemana <= 7)) return { erro: 'Os dias por semana vão de 1 a 7.' };
  const semanasTrabalhadas = 52 - Math.min(Math.max(0, e.semanasDeFolga), 40);
  const naoFaturavel = Math.min(Math.max(0, e.percentualNaoFaturavel), 0.9);
  const horasFaturaveisMes = (e.horasPorDia * e.diasPorSemana * semanasTrabalhadas * (1 - naoFaturavel)) / 12;

  const reservaMensal = Math.max(0, e.rendaDesejada * e.reserva);
  const necessario = e.rendaDesejada + Math.max(0, e.custosMensais) + reservaMensal;

  let faturamentoMensal: number;
  let impostoMensal: number;
  if (e.regime === 'mei') {
    impostoMensal = DAS_MEI_SERVICOS;
    faturamentoMensal = necessario + impostoMensal;
  } else {
    const a = Math.min(Math.max(0, e.aliquota), 0.6);
    faturamentoMensal = necessario / (1 - a);
    impostoMensal = faturamentoMensal * a;
  }

  return {
    horasFaturaveisMes: Math.round(horasFaturaveisMes * 10) / 10,
    faturamentoMensal: arred(faturamentoMensal),
    impostoMensal: arred(impostoMensal),
    reservaMensal: arred(reservaMensal),
    valorHora: arred(faturamentoMensal / horasFaturaveisMes),
    valorDia: arred((faturamentoMensal / horasFaturaveisMes) * e.horasPorDia),
    faturamentoAnual: arred(faturamentoMensal * 12),
    passaLimiteMei: e.regime === 'mei' && faturamentoMensal * 12 > MEI_LIMITE_ANUAL,
  };
}
