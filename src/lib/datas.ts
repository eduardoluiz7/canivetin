/** Datas só com dia, mês e ano, sempre em UTC para não sofrer com fuso e horário de verão. */

const DIA_MS = 86_400_000;

export function parseData(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return null;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.getUTCDate() === +m[3] ? d : null;
}

export function somarDias(d: Date, dias: number): Date {
  return new Date(d.getTime() + dias * DIA_MS);
}

export function diasEntre(inicio: Date, fim: Date): number {
  return Math.round((fim.getTime() - inicio.getTime()) / DIA_MS) + 1;
}

export function ultimoDiaDoMes(ano: number, mes: number): number {
  return new Date(Date.UTC(ano, mes + 1, 0)).getUTCDate();
}

/** Soma meses mantendo o dia, ou o último dia do mês quando ele não existe (31/01 + 1 = 28/02). */
export function somarMeses(d: Date, meses: number): Date {
  const total = d.getUTCMonth() + meses;
  const ano = d.getUTCFullYear() + Math.floor(total / 12);
  const mes = ((total % 12) + 12) % 12;
  const dia = Math.min(d.getUTCDate(), ultimoDiaDoMes(ano, mes));
  return new Date(Date.UTC(ano, mes, dia));
}

/** Anos completos entre a admissão e a data final. */
export function anosCompletos(admissao: Date, fim: Date): number {
  let anos = fim.getUTCFullYear() - admissao.getUTCFullYear();
  if (somarMeses(admissao, anos * 12) > fim) anos--;
  return Math.max(0, anos);
}

/**
 * Meses contados a partir de `inicio` até `fim` (inclusive).
 * A fração final de 15 dias ou mais conta como mês inteiro, como na CLT.
 */
export function mesesComFracao(inicio: Date, fim: Date): number {
  if (fim < inicio) return 0;
  let meses = 0;
  while (somarDias(somarMeses(inicio, meses + 1), -1) <= fim) meses++;
  const resto = diasEntre(somarMeses(inicio, meses), fim);
  return resto >= 15 ? meses + 1 : meses;
}

export function formatarData(d: Date): string {
  return d.toLocaleDateString('pt-BR', { timeZone: 'UTC' });
}
