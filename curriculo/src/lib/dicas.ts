/** Verbos de ação, exemplo de realização e habilidades comuns por área. */

export interface Area {
  id: string;
  nome: string;
  verbos: string[];
  verbosEn: string[];
  exemplo: string;
  habilidades: string[];
}

export const areas: Area[] = [
  {
    id: 'administrativo',
    nome: 'Administrativo e financeiro',
    verbos: ['Organizei', 'Reduzi', 'Padronizei', 'Controlei', 'Conciliei', 'Negociei', 'Automatizei', 'Implantei', 'Elaborei', 'Acompanhei'],
    verbosEn: ['Streamlined', 'Reconciled', 'Reduced', 'Negotiated', 'Automated', 'Standardized', 'Implemented', 'Tracked'],
    exemplo: 'Reduzi de 8 para 4 dias o fechamento mensal ao padronizar a conciliação bancária',
    habilidades: ['Excel avançado', 'Contas a pagar e receber', 'Conciliação bancária', 'Emissão de notas fiscais', 'ERP (SAP, TOTVS)', 'Fluxo de caixa'],
  },
  {
    id: 'vendas',
    nome: 'Vendas e atendimento',
    verbos: ['Vendi', 'Superei', 'Conquistei', 'Fidelizei', 'Atendi', 'Negociei', 'Prospectei', 'Recuperei', 'Aumentei', 'Resolvi'],
    verbosEn: ['Closed', 'Exceeded', 'Grew', 'Generated', 'Prospected', 'Retained', 'Resolved', 'Upsold'],
    exemplo: 'Superei a meta de vendas em 6 dos 12 meses de 2025, com média de 115% do objetivo',
    habilidades: ['Técnicas de negociação', 'CRM (Salesforce, RD Station)', 'Atendimento ao cliente', 'Pós-venda', 'Prospecção ativa', 'Metas e indicadores'],
  },
  {
    id: 'ti',
    nome: 'Tecnologia',
    verbos: ['Desenvolvi', 'Implementei', 'Migrei', 'Automatizei', 'Otimizei', 'Projetei', 'Integrei', 'Reduzi', 'Lancei', 'Mantive'],
    verbosEn: ['Built', 'Shipped', 'Designed', 'Migrated', 'Automated', 'Optimized', 'Led', 'Refactored'],
    exemplo: 'Migrei a API de pagamentos para Go e reduzi o tempo de resposta de 800 ms para 120 ms',
    habilidades: ['JavaScript/TypeScript', 'Python', 'SQL', 'Git', 'Cloud (AWS, Azure)', 'Testes automatizados', 'APIs REST'],
  },
  {
    id: 'saude',
    nome: 'Saúde',
    verbos: ['Atendi', 'Acompanhei', 'Administrei', 'Orientei', 'Monitorei', 'Implantei', 'Capacitei', 'Registrei', 'Reduzi', 'Coordenei'],
    verbosEn: ['Treated', 'Monitored', 'Administered', 'Educated', 'Coordinated', 'Implemented', 'Trained', 'Documented'],
    exemplo: 'Acompanhei em média 18 pacientes por plantão na clínica médica, com registro completo no prontuário eletrônico',
    habilidades: ['Prontuário eletrônico', 'Biossegurança', 'Administração de medicamentos', 'Acolhimento', 'Protocolos de segurança do paciente'],
  },
  {
    id: 'educacao',
    nome: 'Educação',
    verbos: ['Lecionei', 'Planejei', 'Criei', 'Orientei', 'Coordenei', 'Adaptei', 'Elevei', 'Implantei', 'Avaliei', 'Formei'],
    verbosEn: ['Taught', 'Designed', 'Mentored', 'Coordinated', 'Adapted', 'Improved', 'Assessed', 'Launched'],
    exemplo: 'Criei um projeto de leitura que elevou de 62% para 81% a aprovação da turma em português',
    habilidades: ['Planejamento de aulas', 'BNCC', 'Ensino híbrido', 'Google Sala de Aula', 'Educação inclusiva', 'Avaliação formativa'],
  },
  {
    id: 'logistica',
    nome: 'Logística e produção',
    verbos: ['Reduzi', 'Organizei', 'Controlei', 'Implantei', 'Coordenei', 'Otimizei', 'Inventariei', 'Expedi', 'Treinei', 'Eliminei'],
    verbosEn: ['Reduced', 'Optimized', 'Coordinated', 'Implemented', 'Shipped', 'Trained', 'Eliminated', 'Managed'],
    exemplo: 'Reorganizei o estoque por curva ABC e reduzi em 30% o tempo de separação dos pedidos',
    habilidades: ['Controle de estoque', 'WMS', 'Curva ABC', 'Empilhadeira (com curso)', '5S', 'Lean', 'Indicadores de produção'],
  },
  {
    id: 'marketing',
    nome: 'Marketing e comunicação',
    verbos: ['Lancei', 'Aumentei', 'Criei', 'Planejei', 'Gerenciei', 'Produzi', 'Escrevi', 'Conduzi', 'Dobrei', 'Reposicionei'],
    verbosEn: ['Launched', 'Grew', 'Created', 'Managed', 'Produced', 'Wrote', 'Doubled', 'Repositioned'],
    exemplo: 'Dobrei o alcance orgânico do Instagram da marca em 6 meses com um calendário de conteúdo semanal',
    habilidades: ['Redes sociais', 'Google Ads', 'Meta Ads', 'SEO', 'Canva', 'Google Analytics', 'Copywriting'],
  },
  {
    id: 'primeiro',
    nome: 'Primeiro emprego e estágio',
    verbos: ['Organizei', 'Participei', 'Criei', 'Apresentei', 'Ajudei a organizar', 'Representei', 'Conquistei', 'Concluí', 'Aprendi', 'Coordenei'],
    verbosEn: ['Organized', 'Created', 'Presented', 'Volunteered', 'Represented', 'Completed', 'Earned', 'Coordinated'],
    exemplo: 'Organizei as inscrições de 60 projetos na feira de ciências da escola',
    habilidades: ['Pacote Office', 'Digitação', 'Comunicação', 'Trabalho em equipe', 'Organização', 'Atendimento ao público'],
  },
];
