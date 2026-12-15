/** Contagem de uso no GoatCounter (sem cookies). Nunca envia o que a pessoa digitou. */
declare global {
  interface Window {
    goatcounter?: { count?: (o: { path: string; title?: string; event?: boolean }) => void };
  }
}

const jaRegistrados = new Set<string>();

/** Conta um evento uma vez por visita à página. */
export function registrarUso(evento: string) {
  if (jaRegistrados.has(evento)) return;
  const gc = window.goatcounter;
  if (!gc?.count) return;
  jaRegistrados.add(evento);
  gc.count({ path: evento, title: evento, event: true });
}
