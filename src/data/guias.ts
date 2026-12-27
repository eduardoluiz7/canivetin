/** Guias publicados no domínio raiz (raiz/src/pages). As calculadoras apontam pra eles. */
export interface Guia {
  slug: string;
  nome: string;
  resumo: string;
  /** Slug da calculadora ligada ao guia. */
  ferramenta: string;
}

export const SITE_RAIZ = 'https://canivetin.com.br';
export const linkDoGuia = (g: Guia) => `${SITE_RAIZ}/${g.slug}`;

export const guias: Guia[] = [
  { slug: 'pedir-demissao-ou-acordo', nome: 'Pedir demissão, fazer acordo ou ser demitido', resumo: 'O mesmo contrato nas três saídas, com a conta de cada uma.', ferramenta: 'calculadora-rescisao' },
  { slug: 'aviso-previo', nome: 'Aviso prévio: quantos dias e quem paga', resumo: 'Tabela por tempo de casa e o que muda quando é você que sai.', ferramenta: 'calculadora-rescisao' },
  { slug: 'seguro-desemprego', nome: 'Seguro-desemprego: valor e parcelas', resumo: 'Quem tem direito, quanto recebe e por quantos meses.', ferramenta: 'calculadora-rescisao' },
  { slug: 'como-conferir-holerite', nome: 'Como conferir o holerite', resumo: 'Refaça as contas do contracheque em cinco passos.', ferramenta: 'salario-liquido' },
  { slug: 'isencao-imposto-de-renda-5-mil', nome: 'Isenção de IR até R$ 5 mil', resumo: 'Quanto sobra em cada salário e o que acontece ao passar do limite.', ferramenta: 'salario-liquido' },
  { slug: 'vender-ferias-vale-a-pena', nome: 'Vender 10 dias de férias vale a pena?', resumo: 'O ganho real é menor do que o recibo faz parecer.', ferramenta: 'calculadora-ferias' },
  { slug: 'segunda-parcela-decimo-terceiro', nome: 'Por que a 2ª parcela do 13º vem menor', resumo: 'Os descontos, os prazos e o valor em vários salários.', ferramenta: 'calculadora-ferias' },
  { slug: 'clt-ou-pj', nome: 'CLT ou PJ: quanto a proposta precisa pagar', resumo: 'Como transformar um salário CLT no valor equivalente da nota.', ferramenta: 'preco-freelancer' },
];
