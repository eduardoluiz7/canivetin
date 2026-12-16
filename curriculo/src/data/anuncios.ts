/**
 * AdSense. O client vem do .env (PUBLIC_ADSENSE_CLIENT) ou usa o da conta do Canivetin.
 * PUBLIC_ADSENSE_CLIENT=off desliga o script (útil em desenvolvimento).
 */
const env = import.meta.env.PUBLIC_ADSENSE_CLIENT;
export const ADSENSE_CLIENT: string | null = env === 'off' ? null : env || 'ca-pub-2175379835751281';

/**
 * IDs numéricos dos blocos de anúncio criados no painel do AdSense (Anúncios > Por bloco de anúncios,
 * tipo "Anúncios de display", formato horizontal). Enquanto um ID estiver vazio, o espaço daquela
 * posição não aparece: nada de caixa vazia na página.
 *
 * Regra do site: anúncios discretos. No máximo um bloco por página, depois da ferramenta.
 * Nada de anúncios automáticos, âncora, vinheta ou entre o formulário e o resultado.
 */
export const BLOCOS = {
  meio: '1981445163',
  topo: '1981445163',
} as const satisfies Record<string, string>;

export type PosicaoAnuncio = keyof typeof BLOCOS;
