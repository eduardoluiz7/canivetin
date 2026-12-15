import { calcularINSS, calcularIRRF, arred } from './impostos';
import { FGTS_ALIQUOTA } from './tabelas-2026';
import {
  anosCompletos,
  diasEntre,
  mesesComFracao,
  parseData,
  somarDias,
  somarMeses,
  ultimoDiaDoMes,
} from './datas';

export type Motivo = 'sem-justa-causa' | 'pedido' | 'acordo' | 'justa-causa';
export type Aviso = 'indenizado' | 'trabalhado' | 'nao-cumprido';

export interface EntradaRescisao {
  salario: number;
  admissao: string; // AAAA-MM-DD
  saida: string; // último dia trabalhado, AAAA-MM-DD
  motivo: Motivo;
  aviso: Aviso;
  feriasVencidas: number; // períodos completos ainda não tirados
  dependentes: number;
  saldoFgts: number | null; // null = estimar
  adiantamento13: number;
}

export interface Linha {
  id: string;
  descricao: string;
  detalhe: string;
  valor: number;
}

export interface ResultadoRescisao {
  proventos: Linha[];
  descontos: Linha[];
  totalProventos: number;
  totalDescontos: number;
  liquido: number;
  fgts: {
    saldoInformado: boolean;
    saldo: number;
    depositoRescisao: number;
    multa: number;
    percentualMulta: number;
    sacavel: number;
    percentualSaque: number;
  };
  info: {
    anosDeCasa: number;
    diasAviso: number;
    dataProjetada: Date;
    seguroDesemprego: boolean;
  };
}

export type ErroRescisao = { erro: string };

const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

/** Avos de 13º: meses do calendário com 15 dias ou mais de trabalho, em cada ano entre a saída e a projeção. */
function avosDecimoTerceiro(admissao: Date, saida: Date, fim: Date): number {
  let avos = 0;
  for (let ano = saida.getUTCFullYear(); ano <= fim.getUTCFullYear(); ano++) {
    for (let mes = 0; mes < 12; mes++) {
      const ini = new Date(Date.UTC(ano, mes, 1));
      const ult = new Date(Date.UTC(ano, mes, ultimoDiaDoMes(ano, mes)));
      const de = admissao > ini ? admissao : ini;
      const ate = fim < ult ? fim : ult;
      if (ate >= de && diasEntre(de, ate) >= 15) avos++;
    }
  }
  return avos;
}

export function calcularRescisao(e: EntradaRescisao): ResultadoRescisao | ErroRescisao {
  const admissao = parseData(e.admissao);
  const saida = parseData(e.saida);
  if (!(e.salario > 0)) return { erro: 'Informe o salário bruto.' };
  if (!admissao) return { erro: 'Informe a data de admissão.' };
  if (!saida) return { erro: 'Informe a data de saída.' };
  if (saida < admissao) return { erro: 'A data de saída vem antes da admissão.' };

  const s = e.salario;
  const diaria = s / 30;
  const anos = anosCompletos(admissao, saida);
  const empregadorDispensou = e.motivo === 'sem-justa-causa' || e.motivo === 'acordo';
  const justaCausa = e.motivo === 'justa-causa';

  // Aviso prévio proporcional (Lei 12.506/2011): 30 dias + 3 por ano completo, até 90.
  const diasAvisoLei = empregadorDispensou ? Math.min(30 + 3 * anos, 90) : 30;
  let diasIndenizados = 0;
  if (empregadorDispensou) {
    const base = e.aviso === 'indenizado' ? diasAvisoLei : diasAvisoLei - 30;
    diasIndenizados = e.motivo === 'acordo' ? Math.floor(base / 2) : base;
  }
  // O aviso indenizado conta como tempo de serviço para 13º e férias.
  const projetada = somarDias(saida, diasIndenizados);

  const proventos: Linha[] = [];
  const descontos: Linha[] = [];

  // Saldo de salário
  const ultimoDia = ultimoDiaDoMes(saida.getUTCFullYear(), saida.getUTCMonth());
  const diasMes = saida.getUTCDate() === ultimoDia ? 30 : Math.min(saida.getUTCDate(), 30);
  const inicioMes = new Date(Date.UTC(saida.getUTCFullYear(), saida.getUTCMonth(), 1));
  const diasTrabalhados = admissao > inicioMes ? Math.min(diasEntre(admissao, saida), 30) : diasMes;
  const saldoSalario = arred(diaria * diasTrabalhados);
  proventos.push({
    id: 'saldo',
    descricao: 'Saldo de salário',
    detalhe: plural(diasTrabalhados, 'dia trabalhado', 'dias trabalhados') + ' no mês',
    valor: saldoSalario,
  });

  // Aviso prévio indenizado
  const avisoIndenizado = arred(diaria * diasIndenizados);
  if (diasIndenizados > 0) {
    proventos.push({
      id: 'aviso',
      descricao: 'Aviso prévio indenizado',
      detalhe:
        plural(diasIndenizados, 'dia', 'dias') +
        (e.motivo === 'acordo' ? ', metade por ser acordo' : '') +
        (e.aviso === 'trabalhado' ? ', proporcional além dos 30 trabalhados' : ''),
      valor: avisoIndenizado,
    });
  }

  // 13º proporcional
  let decimo = 0;
  if (!justaCausa) {
    const avos = avosDecimoTerceiro(admissao, saida, projetada);
    decimo = arred((s / 12) * avos);
    if (avos > 0) {
      proventos.push({ id: '13', descricao: '13º salário proporcional', detalhe: `${avos}/12 avos`, valor: decimo });
    }
  }

  // Férias vencidas + 1/3
  const vencidas = Math.max(0, Math.min(2, Math.floor(e.feriasVencidas)));
  if (vencidas > 0) {
    const v = arred(s * vencidas);
    proventos.push({ id: 'ferias-venc', descricao: 'Férias vencidas', detalhe: plural(vencidas, 'período', 'períodos'), valor: v });
    proventos.push({ id: 'ferias-venc-terco', descricao: '1/3 sobre férias vencidas', detalhe: 'adicional constitucional', valor: arred(v / 3) });
  }

  // Férias proporcionais + 1/3 (a partir do último aniversário de admissão)
  if (!justaCausa) {
    const inicioPeriodo = somarMeses(admissao, anos * 12);
    const avos = mesesComFracao(inicioPeriodo, projetada);
    if (avos > 0) {
      const v = arred((s / 12) * avos);
      proventos.push({ id: 'ferias-prop', descricao: 'Férias proporcionais', detalhe: `${avos}/12 avos`, valor: v });
      proventos.push({ id: 'ferias-prop-terco', descricao: '1/3 sobre férias proporcionais', detalhe: 'adicional constitucional', valor: arred(v / 3) });
    }
  }

  // Descontos
  if (e.motivo === 'pedido' && e.aviso === 'nao-cumprido') {
    descontos.push({ id: 'aviso-desc', descricao: 'Aviso prévio não cumprido', detalhe: '30 dias, art. 487 da CLT', valor: arred(s) });
  }
  if (e.adiantamento13 > 0 && decimo > 0) {
    descontos.push({ id: 'adiant-13', descricao: 'Adiantamento do 13º', detalhe: 'primeira parcela já recebida', valor: arred(Math.min(e.adiantamento13, decimo)) });
  }

  const inssSaldo = calcularINSS(saldoSalario);
  const inss13 = calcularINSS(decimo);
  if (inssSaldo + inss13 > 0) {
    descontos.push({ id: 'inss', descricao: 'INSS', detalhe: 'sobre saldo de salário e 13º', valor: arred(inssSaldo + inss13) });
  }
  const irSaldo = calcularIRRF(saldoSalario, { inss: inssSaldo, dependentes: e.dependentes, permitirSimplificado: true });
  const ir13 = calcularIRRF(decimo, { inss: inss13, dependentes: e.dependentes, permitirSimplificado: false });
  if (irSaldo + ir13 > 0) {
    descontos.push({ id: 'irrf', descricao: 'Imposto de renda', detalhe: 'sobre saldo de salário e 13º', valor: arred(irSaldo + ir13) });
  }

  const totalProventos = arred(proventos.reduce((t, l) => t + l.valor, 0));
  const totalDescontos = arred(Math.min(descontos.reduce((t, l) => t + l.valor, 0), totalProventos));

  // FGTS
  const depositoRescisao = arred(FGTS_ALIQUOTA * (saldoSalario + avisoIndenizado + decimo));
  const saldoInformado = e.saldoFgts !== null && e.saldoFgts >= 0;
  const meses = mesesComFracao(admissao, saida);
  // Estimativa: 8% do salário por mês, mais o 13º e o terço de férias de cada ano.
  const saldo = saldoInformado ? e.saldoFgts! : arred(FGTS_ALIQUOTA * s * meses * (1 + 1 / 12 + 1 / 36));
  const percentualMulta = e.motivo === 'sem-justa-causa' ? 0.4 : e.motivo === 'acordo' ? 0.2 : 0;
  const multa = arred((saldo + depositoRescisao) * percentualMulta);
  const percentualSaque = e.motivo === 'sem-justa-causa' ? 1 : e.motivo === 'acordo' ? 0.8 : 0;
  const sacavel = arred((saldo + depositoRescisao) * percentualSaque + (percentualSaque > 0 ? multa : 0));

  return {
    proventos,
    descontos,
    totalProventos,
    totalDescontos,
    liquido: arred(totalProventos - totalDescontos),
    fgts: { saldoInformado, saldo, depositoRescisao, multa, percentualMulta, sacavel, percentualSaque },
    info: {
      anosDeCasa: anos,
      diasAviso: diasAvisoLei,
      dataProjetada: projetada,
      seguroDesemprego: e.motivo === 'sem-justa-causa',
    },
  };
}
