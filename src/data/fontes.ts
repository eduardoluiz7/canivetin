/** Leis, tabelas e manuais oficiais citados nas calculadoras e nos guias. */
export const FONTES = {
  clt: { nome: 'Consolidação das Leis do Trabalho (CLT), no Planalto', url: 'https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452compilado.htm' },
  reforma: { nome: 'Lei 13.467/2017, que criou a demissão por acordo (art. 484-A da CLT)', url: 'https://www.planalto.gov.br/ccivil_03/_Ato2015-2018/2017/Lei/L13467.htm' },
  avisoPrevio: { nome: 'Lei 12.506/2011, aviso prévio proporcional', url: 'https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2011/lei/l12506.htm' },
  fgts: { nome: 'Lei 8.036/1990, FGTS', url: 'https://www.planalto.gov.br/ccivil_03/leis/l8036consol.htm' },
  decimo: { nome: 'Lei 4.749/1965, prazos do 13º salário', url: 'https://www.planalto.gov.br/ccivil_03/leis/l4749.htm' },
  valeTransporte: { nome: 'Lei 7.418/1985, vale-transporte', url: 'https://www.planalto.gov.br/ccivil_03/leis/l7418.htm' },
  inss: { nome: 'Portaria Interministerial MPS/MF nº 13/2026, tabela do INSS', url: 'https://www.normaslegais.com.br/legislacao/portaria-interministerial-mps-mf-13-2026.htm' },
  irrf: { nome: 'Receita Federal, tabelas do imposto de renda de 2026', url: 'https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/tabelas/2026' },
  reducaoIr: { nome: 'Lei 15.270/2025, isenção até R$ 5.000 e redução até R$ 7.350', url: 'https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/L15270.htm' },
  seguro: { nome: 'Lei 7.998/1990, seguro-desemprego', url: 'https://www.planalto.gov.br/ccivil_03/leis/l7998compilado.htm' },
  seguroValores: { nome: 'Agência Gov, valores do seguro-desemprego em 2026', url: 'https://agenciagov.ebc.com.br/noticias/202601/mte-reajusta-valores-do-beneficio-seguro-desemprego' },
  seguroPedido: { nome: 'Gov.br, solicitar o seguro-desemprego', url: 'https://www.gov.br/pt-br/servicos/solicitar-o-seguro-desemprego' },
  mei: { nome: 'Senado, novo limite de faturamento do MEI', url: 'https://www12.senado.leg.br/noticias/materias/2026/10/21/nova-lei-amplia-limite-de-faturamento-do-mei-e-preve-perdao-de-dividas' },
  pix: { nome: 'Banco Central, manual de padrões para iniciação do Pix', url: 'https://www.bcb.gov.br/content/estabilidadefinanceira/pix/Regulamento_Pix/II_ManualdePadroesparaIniciacaodoPix.pdf' },
} as const;

export type IdFonte = keyof typeof FONTES;
