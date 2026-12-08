/** Trilha da disciplina Gestão da Qualidade (16 aulas), com a aplicação de cada tema às finanças pessoais. Conteúdo estático: nada é gravado no banco. */

export type AulaTrilha = "fundamentos" | "ferramentas" | "seis-sigma" | "pratica";

export const TRILHAS: Record<AulaTrilha, string> = {
  fundamentos: "Fundamentos",
  ferramentas: "Ferramentas",
  "seis-sigma": "Seis Sigma e DMAIC",
  pratica: "Na prática",
};

export interface Pergunta { q: string; opcoes: string[]; certa: number; porque: string }

export interface Aula {
  id: string;
  numero: number;
  titulo: string;
  trilha: AulaTrilha;
  resumo: string;
  pontos: string[];
  noDinheiro: string;
  quiz: Pergunta[];
  atalho?: { to: string; label: string };
}

export const AULAS: Aula[] = [
  {
    id: "evolucao", numero: 2, titulo: "Evolução do conceito de qualidade", trilha: "fundamentos",
    resumo: "A qualidade passou de olhar o produto pronto a gerir toda a organização.",
    pontos: [
      "Inspeção do produto: peças verificadas uma a uma. Acha defeito, mas não garante qualidade.",
      "Controle de processo: verificação por amostragem, necessária com a produção em massa.",
      "Garantia da qualidade: o processo é controlado, com ênfase em prevenir defeitos.",
      "Gestão da Qualidade Total: foco no cliente, melhoria contínua e envolvimento de todas as pessoas.",
      "ISO (2000): qualidade é o grau em que um conjunto de características satisfaz requisitos.",
      "Prêmios e normas: Prêmio Deming (Japão, 1951) e Prêmio Nacional da Qualidade (Brasil).",
    ],
    noDinheiro: "Conferir a fatura só no fim do mês é inspeção. Registrar no dia e ter limite por categoria é controle de processo. Planejar antes de gastar é prevenção.",
    quiz: [
      { q: "Qual estágio enfatiza a prevenção de defeitos e a responsabilidade de toda a empresa?", opcoes: ["Inspeção do produto", "Garantia da qualidade", "Verificação um a um"], certa: 1, porque: "A garantia da qualidade controla o processo e previne defeitos, em vez de só encontrá-los no fim." },
      { q: "O Prêmio Deming foi criado em que país?", opcoes: ["Estados Unidos", "Brasil", "Japão"], certa: 2, porque: "Foi criado no Japão em 1951. O equivalente brasileiro é o Prêmio Nacional da Qualidade." },
    ],
  },
  {
    id: "conceitos", numero: 3, titulo: "Fundamentos: o que é qualidade", trilha: "fundamentos",
    resumo: "Qualidade não se vê diretamente: enxergamos suas características.",
    pontos: [
      "O dicionário a define como propriedade ou atributo que distingue e determina a natureza das coisas.",
      "O que se observa são características: desempenho, durabilidade, segurança, confiabilidade.",
      "Características objetivas podem ser medidas. As subjetivas dependem de quem percebe, como a beleza de um carro.",
      "Qualidade se confunde com produtividade, eficácia e eficiência, mas não é o mesmo conceito.",
      "A satisfação do cliente nasce da relação entre expectativa e percepção no momento do consumo.",
    ],
    noDinheiro: "“Gastar bem” é subjetivo até virar característica mensurável: valor por mês, frequência, % da renda. Meça para discutir com dados.",
    quiz: [
      { q: "Qual é um exemplo de característica objetiva?", opcoes: ["Beleza de um carro", "Desempenho de um carro", "Simpatia do vendedor"], certa: 1, porque: "Desempenho pode ser medido. A beleza varia de pessoa para pessoa." },
      { q: "A satisfação do cliente depende de…", opcoes: ["Só do preço", "Expectativa × percepção", "Só da marca"], certa: 1, porque: "Satisfeito é quem percebe pelo menos o que esperava." },
    ],
  },
  {
    id: "estrategia", numero: 4, titulo: "Qualidade como estratégia", trilha: "fundamentos",
    resumo: "Depois de 1970, qualidade ganhou valor comercial e competitivo.",
    pontos: [
      "Adequação ao uso e conformidade com requisitos são apenas aspectos da qualidade (ISO 9000).",
      "Enfoque da perda: quanto maior a perda causada após a venda, menor a qualidade.",
      "Qualidade tem várias dimensões: do produto, do projeto, do processo, de conformação e de serviços associados.",
      "Estratégia é definir metas de longo prazo e alocar recursos para atingi-las.",
      "Fundamentos: foco no cliente, liderança, envolvimento, visão de processos, decisão baseada em fatos e melhoria contínua.",
      "Stakeholders têm expectativas diferentes: consumidor, funcionários, fornecedores, acionistas e órgãos reguladores.",
      "Kaizen é a melhoria contínua em pequenos passos. O Relatório A3 registra melhorias.",
    ],
    noDinheiro: "Sua estratégia financeira tem metas de longo prazo (reserva, formatura, intercâmbio) e decisões diárias que as servem. O Prumo mostra se o dia a dia está alinhado.",
    quiz: [
      { q: "Qual fundamento diz para decidir com dados e não com opinião?", opcoes: ["Liderança", "Decisão baseada em fatos", "Visão sistêmica"], certa: 1, porque: "Gestão baseada em fatos e dados é um dos fundamentos da gestão da qualidade." },
      { q: "Kaizen significa…", opcoes: ["Inspeção final", "Melhoria contínua", "Controle estatístico"], certa: 1, porque: "“Hoje melhor do que ontem, amanhã melhor do que hoje.”" },
    ],
  },
  {
    id: "parametros", numero: 5, titulo: "Parâmetros da qualidade", trilha: "fundamentos",
    resumo: "As dimensões em que um produto pode ser avaliado.",
    pontos: [
      "Desempenho técnico e funcional: o quanto o produto cumpre suas funções.",
      "Disponibilidade: estar pronto para uso quando requisitado.",
      "Confiabilidade: probabilidade de cumprir a função sem falhar, em certo tempo e condições.",
      "Durabilidade: vida útil média, do ponto de vista técnico e econômico.",
      "Conformidade: aderência às especificações do projeto.",
      "Interface com o usuário e com o meio ambiente, além da estética.",
    ],
    noDinheiro: "Ao comprar algo, compare durabilidade e confiabilidade, não só o preço. O barato que quebra em 6 meses custa mais que o durável.",
    quiz: [
      { q: "Probabilidade de cumprir a função básica sem falhar é…", opcoes: ["Durabilidade", "Disponibilidade", "Confiabilidade"], certa: 2, porque: "Confiabilidade é a probabilidade de não falhar sob certas condições e tempo." },
      { q: "Vida útil média de um produto, técnica e economicamente, é…", opcoes: ["Durabilidade", "Estética", "Conformidade"], certa: 0, porque: "Durabilidade considera quanto o produto dura e se compensa mantê-lo." },
    ],
  },
  {
    id: "gurus", numero: 5, titulo: "Gurus da qualidade", trilha: "fundamentos",
    resumo: "Juran, Feigenbaum, Deming e Ishikawa moldaram a gestão da qualidade.",
    pontos: [
      "Juran (1950): Manual de Controle da Qualidade e relação cliente-fornecedor.",
      "Feigenbaum (1951): Controle da Qualidade Total, do projeto ao produto.",
      "Deming: técnicas estatísticas, TQC japonês e o ciclo PDCA. Seus 14 pontos incluem não depender da inspeção e melhorar continuamente.",
      "Ishikawa: qualidade total com participação de todos, Círculos de Controle da Qualidade e o Diagrama de Causa e Efeito.",
    ],
    noDinheiro: "Aplique o PDCA do Deming ao seu orçamento: planeje o limite, execute, cheque no fim do mês e ajuste.",
    quiz: [
      { q: "Quem criou o Diagrama de Causa e Efeito?", opcoes: ["Deming", "Ishikawa", "Juran"], certa: 1, porque: "Ishikawa, que também propôs os Círculos de Controle da Qualidade." },
      { q: "O ciclo PDCA é associado a…", opcoes: ["Deming", "Feigenbaum", "Ishikawa"], certa: 0, porque: "Deming difundiu o PDCA e o TQC no Japão." },
    ],
    atalho: { to: "/ferramentas", label: "Abrir o PDCA" },
  },
  {
    id: "basicas", numero: 6, titulo: "As 7 ferramentas básicas", trilha: "ferramentas",
    resumo: "Estratificação, folha de verificação, Pareto, Ishikawa, histograma, dispersão e gráfico de controle.",
    pontos: [
      "Estratificação: dividir o grupo em subgrupos por turno, local, pessoa, método ou condição.",
      "Folha de verificação: planeja a coleta de dados para análise futura.",
      "Pareto: poucos problemas vitais causam a maior parte das perdas.",
      "Ishikawa: relaciona um efeito a todas as causas possíveis (6M).",
      "Histograma: mostra a forma da distribuição. Número de classes pela regra de Sturges, c = 1 + 3,3·log10(n).",
      "Dispersão e Pearson: r de +1 a −1; acima de 0,75 em módulo a correlação é forte.",
      "Gráfico de controle: média, LSC e LIC. Pontos aleatórios dentro dos limites indicam processo sob controle.",
    ],
    noDinheiro: "O Prumo já traz Pareto, Ishikawa, histograma, dispersão e controle nos seus gastos reais, em Relatórios.",
    quiz: [
      { q: "Quantas classes sugere Sturges para n = 100?", opcoes: ["Cerca de 5", "Cerca de 8", "Cerca de 20"], certa: 1, porque: "1 + 3,3 × log10(100) = 7,6, ou seja, cerca de 8 classes." },
      { q: "Um r de Pearson de 0,8 indica…", opcoes: ["Correlação forte positiva", "Nenhuma correlação", "Correlação negativa"], certa: 0, porque: "Acima de 0,75 é forte, e o sinal positivo mostra que as variáveis sobem juntas." },
      { q: "Pontos dentro dos limites e sem padrão indicam…", opcoes: ["Processo fora de controle", "Só causas aleatórias", "Defeito certo"], certa: 1, porque: "Sob controle significa que só causas aleatórias atuam no processo." },
    ],
    atalho: { to: "/relatorios", label: "Ver nos Relatórios" },
  },
  {
    id: "gerenciais", numero: 7, titulo: "Ferramentas gerenciais (as 7 novas)", trilha: "ferramentas",
    resumo: "Organizam ideias e apoiam as fases de planejamento e ação.",
    pontos: [
      "Diagrama de afinidades: agrupa ideias semelhantes e elimina redundâncias.",
      "Diagrama de relações: mapa de causa e efeito. Muitas setas saindo indicam causa primária e muitas entrando indicam gargalo.",
      "Diagrama de árvore: o objetivo responde “o que fazer?” e os meios respondem “como fazer?”. Leva ao 5W2H.",
      "Matriz de relações: tipos L, T, Y e X, conforme o número de conjuntos comparados.",
      "Matriz de priorização (GUT): Gravidade × Urgência × Tendência, de 1 a 5, máximo 125.",
      "Processo decisório (PDPC): antecipa desvios e prepara planos de contingência.",
      "Diagrama de setas: rede de atividades do PERT/CPM, com caminho crítico.",
    ],
    noDinheiro: "Use a matriz GUT para decidir qual hábito atacar primeiro e o 5W2H para transformar a decisão em tarefa.",
    quiz: [
      { q: "Qual é o produto máximo da matriz GUT?", opcoes: ["25", "100", "125"], certa: 2, porque: "5 × 5 × 5 = 125." },
      { q: "No diagrama de relações, muitas setas entrando em um fator indicam…", opcoes: ["Causa primária", "Gargalo", "Meta"], certa: 1, porque: "Mais setas saindo apontam causa primária. Mais setas entrando apontam gargalo." },
    ],
    atalho: { to: "/projetos", label: "Usar GUT e 5W2H num projeto" },
  },
  {
    id: "seis-sigma", numero: 11, titulo: "Seis Sigma", trilha: "seis-sigma",
    resumo: "Estratégia de negócio para reduzir a variabilidade e os desperdícios da não qualidade.",
    pontos: [
      "Surgiu na Motorola em 1987. A GE e a Motorola relataram economias de bilhões de dólares.",
      "Qualidade é inversamente proporcional à variabilidade (Montgomery).",
      "Seis Sigma significa 3,4 falhas por milhão, ou 99,99966% de perfeição.",
      "Estrutura: Champions, Master Black Belts, Black Belts e Green Belts.",
      "Lean Six Sigma integra enxugamento de desperdícios e redução de variação.",
      "Os projetos seguem o método DMAIC.",
    ],
    noDinheiro: "Defina “defeito” (dia acima do limite) e calcule o DPMO e o nível sigma na aba Calculadoras.",
    quiz: [
      { q: "Seis Sigma equivale a quantas falhas por milhão?", opcoes: ["3,4", "34", "340"], certa: 0, porque: "3,4 falhas por milhão, 99,99966% de perfeição." },
      { q: "Em que empresa nasceu o Seis Sigma?", opcoes: ["GE", "Toyota", "Motorola"], certa: 2, porque: "Na Motorola, em 1987." },
    ],
    atalho: { to: "/aulas?aba=calculadoras", label: "Abrir calculadoras" },
  },
  {
    id: "dmaic", numero: 12, titulo: "DMAIC: visão geral", trilha: "seis-sigma",
    resumo: "Método de análise e solução de problemas, estruturado como o PDCA, porém mais detalhado.",
    pontos: [
      "Definir: o problema, o efeito a eliminar, o ganho estimado, as pessoas e o cronograma.",
      "Medir: coletar dados, estratificar, avaliar capacidade (Cp e Cpk) e o sistema de medição.",
      "Analisar: identificar as causas fundamentais e sua relação com o efeito.",
      "Melhorar: planejar e executar ações, validando-as com testes.",
      "Controlar: garantir que o ganho não se perca, com procedimentos e novos controles.",
      "Pontos fortes: ênfase no planejamento, roteiro detalhado, voz do cliente (CTQ), validação do retorno econômico e revisões ao final das etapas.",
    ],
    noDinheiro: "Em Projetos, cada etapa do DMAIC guia você num problema real, como reduzir delivery ou o estouro do lazer.",
    quiz: [
      { q: "Em qual etapa do DMAIC se avalia a capacidade do processo (Cp e Cpk)?", opcoes: ["Definir", "Medir", "Controlar"], certa: 1, porque: "Medir coleta dados e avalia a capacidade e o sistema de medição." },
      { q: "O DMAIC é, em relação ao PDCA…", opcoes: ["Um substituto", "Um complemento mais detalhado", "Igual"], certa: 1, porque: "Tem roteiro mais detalhado e mais ferramentas, mas complementa o PDCA." },
    ],
    atalho: { to: "/projetos", label: "Abrir Projetos" },
  },
  {
    id: "definir", numero: 13, titulo: "D: Definir", trilha: "seis-sigma",
    resumo: "Meta e escopo claros, registrados num contrato de melhoria.",
    pontos: [
      "Perguntas-chave: qual é o problema, a meta, quem é afetado e qual é o processo relacionado.",
      "Termo de abertura (contrato de melhoria): objetivos, meta, pessoas, prazo.",
      "SIPOC: Fornecedores, Entradas, Processo, Saídas e Clientes, antes de mapear ou melhorar.",
      "Diagrama direcionador: organiza as teorias e atividades do projeto.",
      "Árvore CTQ: decompõe os requisitos do cliente em indicadores mensuráveis.",
      "Planilha RACI: Responsável, Autoridade, Consultado e Informado.",
    ],
    noDinheiro: "Escreva o problema com número e prazo: “reduzir delivery de R$ 380 para R$ 250 por mês até dezembro”. O Prumo guarda isso no projeto.",
    quiz: [
      { q: "O que a sigla SIPOC organiza?", opcoes: ["Custos e prazos", "Fornecedores, entradas, processo, saídas e clientes", "Riscos e falhas"], certa: 1, porque: "SIPOC descreve o processo do fornecedor ao cliente antes de mapeá-lo." },
      { q: "A planilha RACI serve para…", opcoes: ["Atribuir responsabilidades", "Calcular o sigma", "Priorizar causas"], certa: 0, porque: "Deixa claro quem executa, quem responde, quem é consultado e quem é informado." },
    ],
  },
  {
    id: "medir", numero: 14, titulo: "M: Medir", trilha: "seis-sigma",
    resumo: "Coletar dados confiáveis para entender o problema e estratificá-lo.",
    pontos: [
      "Perguntas: como estratificar o problema? Existem dados históricos confiáveis? Como foram coletados?",
      "Estratificar pode dividir o problema em projetos menores e mais fáceis.",
      "Ferramentas: estratificação, folha de verificação, amostragem, Pareto, histograma, índices de capacidade, gráficos de controle e Kaizen.",
      "Ao final, a equipe deve explicar de onde vieram os dados, por que foram escolhidos e se o sistema de medição é válido.",
    ],
    noDinheiro: "Registre todo gasto por pelo menos 4 semanas. Sem dado confiável, o diagnóstico é palpite.",
    quiz: [
      { q: "Estratificar o problema serve para…", opcoes: ["Dividi-lo em subgrupos e achar onde ele se concentra", "Eliminá-lo", "Calcular custos"], certa: 0, porque: "Separar por turno, local, pessoa ou categoria revela onde o problema se concentra." },
    ],
    atalho: { to: "/relatorios", label: "Ver minhas medidas" },
  },
  {
    id: "analisar", numero: 15, titulo: "A: Analisar", trilha: "seis-sigma",
    resumo: "Descobrir as causas fundamentais do problema prioritário.",
    pontos: [
      "Fluxograma e mapa de processo mostram etapas, retrabalho e refluxo.",
      "FMEA identifica, hierarquiza e previne falhas potenciais, com avaliação de risco.",
      "Árvore de falhas (FTA) liga falhas primárias à falha final.",
      "Dispersão: relação entre duas variáveis, sejam causas ou efeitos.",
      "Brainstorming, Ishikawa e diagrama de afinidades organizam as causas potenciais.",
      "Priorize e comprove as causas antes de agir.",
    ],
    noDinheiro: "Monte o Ishikawa do seu problema e priorize as causas com a matriz GUT. A calculadora de FMEA ajuda a ranquear riscos.",
    quiz: [
      { q: "Qual ferramenta calcula o Número de Prioridade de Risco?", opcoes: ["FMEA", "SIPOC", "Kanban"], certa: 0, porque: "No FMEA, NPR = Severidade × Ocorrência × Detecção." },
    ],
    atalho: { to: "/aulas?aba=calculadoras", label: "Abrir calculadora de FMEA" },
  },
  {
    id: "melhorar", numero: 16, titulo: "I: Melhorar", trilha: "seis-sigma",
    resumo: "Gerar, priorizar e testar soluções em pequena escala.",
    pontos: [
      "Gere ideias de solução para as causas fundamentais e priorize-as.",
      "Analise stakeholders: quem será afetado e qual o nível de comprometimento de cada um.",
      "Teste em pequena escala na operação antes de implantar, para ajustar.",
      "5S, manutenção produtiva e EVOP (otimização por operação evolutiva) apoiam a melhoria.",
      "Plano de ação 5W2H: o quê, quando, quem, onde, por quê, como e quanto custa.",
    ],
    noDinheiro: "Teste a mudança por um mês, como cozinhar 3 vezes por semana, antes de assumi-la para sempre.",
    quiz: [
      { q: "Por que testar a solução em pequena escala?", opcoes: ["Para gastar menos tempo", "Para identificar ajustes antes da implantação", "Porque é obrigatório por lei"], certa: 1, porque: "O teste revela a necessidade de ajustes e reduz o risco da mudança." },
    ],
    atalho: { to: "/projetos", label: "Montar plano 5W2H" },
  },
  {
    id: "controlar", numero: 17, titulo: "C: Controlar", trilha: "seis-sigma",
    resumo: "Garantir que o ganho se mantenha.",
    pontos: [
      "Poka-yoke: detecta e corrige erros antes de virarem defeitos. Entenda a falha, as causas, verifique a eficácia e implemente.",
      "Gestão visual: o que importa fica à vista. Kanban sinaliza o fluxo.",
      "Padronização e treinamento: divulgar os novos padrões, com instrução direta, manuais e reuniões.",
      "Relatório de anomalias indica ações corretivas para desvios.",
      "OCAP: plano de ação para quando o gráfico de controle indica falta de controle.",
    ],
    noDinheiro: "Escreva o OCAP do seu orçamento: “se passar de X, eu faço Y”. O Prumo avisa de lançamentos duplicados ou fora do padrão (poka-yoke).",
    quiz: [
      { q: "O que é um poka-yoke?", opcoes: ["Relatório mensal", "Dispositivo que previne o erro", "Meta do projeto"], certa: 1, porque: "Evita ou detecta o erro antes que ele chegue ao cliente." },
      { q: "OCAP descreve…", opcoes: ["O que fazer quando o processo sai de controle", "Como coletar dados", "Como medir a capacidade"], certa: 0, porque: "É o plano de reação associado ao gráfico de controle." },
    ],
    atalho: { to: "/projetos", label: "Definir no projeto" },
  },
  {
    id: "5s", numero: 21, titulo: "Programa 5S", trilha: "pratica",
    resumo: "Cuidar da base: ambiente, equipamentos, materiais, métodos, medidas e pessoas.",
    pontos: [
      "Utilização: separar o útil do inútil.",
      "Ordenação: um lugar para cada coisa, cada coisa no seu lugar.",
      "Limpeza: limpar e evitar sujar.",
      "Saúde: padronizar práticas saudáveis, inclusive a financeira.",
      "Autodisciplina: assumir a responsabilidade de seguir os padrões.",
      "“A constância é mais eficaz para sua vitória que a velocidade.”",
    ],
    noDinheiro: "O check-up 5S do Prumo dá uma nota às suas finanças. Comece pela Autodisciplina: registrar todo dia.",
    quiz: [
      { q: "Qual senso trata de manter padrões saudáveis, inclusive os financeiros?", opcoes: ["Utilização", "Saúde", "Limpeza"], certa: 1, porque: "O senso de Saúde padroniza práticas saudáveis: física, mental, social e financeira." },
    ],
    atalho: { to: "/checkup", label: "Fazer o check-up 5S" },
  },
  {
    id: "servicos", numero: 22, titulo: "Qualidade de serviços", trilha: "pratica",
    resumo: "Serviços são intangíveis, perecíveis, inseparáveis e heterogêneos.",
    pontos: [
      "Qualidade de serviço: resolutividade, rapidez, cortesia. A de produto: durabilidade, estética, desempenho.",
      "Resultados genéricos: conveniência geográfica, tamanho do lote, tempo de espera e variedade.",
      "Ferramentas: brainstorming, 5S, Seis Sigma, gestão à vista e MASP.",
      "Cliente oculto: avaliação anônima dos pontos de contato.",
      "SERVQUAL: mede a lacuna entre expectativa e percepção em 5 dimensões (tangibilidade, confiabilidade, responsividade, segurança e empatia).",
      "Scrum e Canvas aparecem como métodos ágeis e de modelo de negócio.",
    ],
    noDinheiro: "Avalie bancos, apps e serviços que você usa com a calculadora SERVQUAL: onde a lacuna é negativa, vale trocar ou reclamar.",
    quiz: [
      { q: "No SERVQUAL, uma lacuna negativa significa…", opcoes: ["Serviço melhor que o esperado", "Serviço abaixo do esperado", "Serviço sem avaliação"], certa: 1, porque: "Lacuna = percepção − expectativa. Negativa significa que a percepção ficou abaixo do esperado." },
      { q: "Qual NÃO é característica de serviços?", opcoes: ["Intangível", "Perecível", "Estocável"], certa: 2, porque: "Serviços são perecíveis: não dá para estocá-los." },
    ],
    atalho: { to: "/aulas?aba=calculadoras", label: "Abrir calculadora SERVQUAL" },
  },
];

export const GLOSSARIO: { termo: string; definicao: string }[] = [
  { termo: "5S", definicao: "Utilização, Ordenação, Limpeza, Saúde e Autodisciplina." },
  { termo: "5W2H", definicao: "O quê, por quê, onde, quando, quem, como e quanto custa." },
  { termo: "Black Belt", definicao: "Profissional que coordena projetos Seis Sigma." },
  { termo: "Champion", definicao: "Alta gerência que defende a estratégia Seis Sigma." },
  { termo: "Cp", definicao: "Capacidade potencial: amplitude da especificação dividida por 6σ." },
  { termo: "Cpk", definicao: "Capacidade real, considera o descentramento do processo." },
  { termo: "CTQ", definicao: "Característica crítica para a qualidade, vinda da voz do cliente." },
  { termo: "DMAIC", definicao: "Definir, Medir, Analisar, Melhorar (Improve) e Controlar." },
  { termo: "DPMO", definicao: "Defeitos por milhão de oportunidades." },
  { termo: "EVOP", definicao: "Operação evolutiva: acha a condição ótima com pequenas mudanças." },
  { termo: "FMEA", definicao: "Análise do modo e efeito de falha." },
  { termo: "GUT", definicao: "Gravidade × Urgência × Tendência." },
  { termo: "Kaizen", definicao: "Melhoria contínua em pequenos passos." },
  { termo: "Kanban", definicao: "Sinalização visual do fluxo de trabalho." },
  { termo: "LIC / LSC", definicao: "Limites inferior e superior de controle." },
  { termo: "MASP", definicao: "Método de análise e solução de problemas." },
  { termo: "OCAP", definicao: "Plano de ação para processo fora de controle." },
  { termo: "Pareto", definicao: "Poucas causas vitais respondem pela maior parte do problema." },
  { termo: "PDCA", definicao: "Planejar, Fazer, Checar e Agir." },
  { termo: "Poka-yoke", definicao: "Dispositivo que evita ou detecta o erro." },
  { termo: "RACI", definicao: "Responsável, Autoridade, Consultado, Informado." },
  { termo: "SERVQUAL", definicao: "Escala que mede a lacuna entre expectativa e percepção." },
  { termo: "SIPOC", definicao: "Fornecedores, entradas, processo, saídas e clientes." },
  { termo: "Stakeholder", definicao: "Parte interessada afetada pelo projeto." },
  { termo: "Sturges", definicao: "Regra do número de classes do histograma: 1 + 3,3·log10(n)." },
];

/** Contagem de perguntas e checagem de integridade, usada nos testes. */
export function totalPerguntas(aulas: readonly Aula[] = AULAS): number {
  return aulas.reduce((n, a) => n + a.quiz.length, 0);
}

export interface Cobertura { aula: string; itens: { label: string; to: string }[] }

/** Mapa disciplina → app: onde cada aula vira funcionalidade. Rotas conferidas em tests/aulas.test.ts. */
export const COBERTURA: Cobertura[] = [
  { aula: "evolucao", itens: [{ label: "Check-up 5S das finanças", to: "/checkup" }] },
  { aula: "conceitos", itens: [{ label: "Relatórios (medidas objetivas dos seus gastos)", to: "/relatorios" }] },
  { aula: "estrategia", itens: [{ label: "Metas de longo prazo", to: "/metas" }, { label: "Relatório A3", to: "/ferramentas?ferramenta=a3" }] },
  { aula: "parametros", itens: [{ label: "Glossário e testes da trilha", to: "/aulas?aba=glossario" }] },
  { aula: "gurus", itens: [{ label: "Ciclo PDCA", to: "/ferramentas?ferramenta=pdca" }, { label: "Diagrama de Ishikawa", to: "/ferramentas?ferramenta=ishikawa" }] },
  { aula: "basicas", itens: [{ label: "Pareto, histograma, dispersão e controle (Relatórios)", to: "/relatorios" }, { label: "Folha de verificação", to: "/ferramentas?ferramenta=folha" }, { label: "Fluxograma", to: "/ferramentas?ferramenta=flowchart" }] },
  { aula: "gerenciais", itens: [{ label: "Diagrama de afinidades", to: "/ferramentas?ferramenta=afinidades" }, { label: "Diagrama de árvore", to: "/ferramentas?ferramenta=arvore" }, { label: "Matriz GUT", to: "/aulas?aba=calculadoras" }, { label: "Plano 5W2H", to: "/ferramentas?ferramenta=5w2h" }, { label: "Gráfico de Gantt (setas/PERT)", to: "/ferramentas?ferramenta=gantt" }] },
  { aula: "seis-sigma", itens: [{ label: "Calculadora de nível sigma e DPMO", to: "/aulas?aba=calculadoras" }] },
  { aula: "dmaic", itens: [{ label: "Projetos de melhoria", to: "/projetos" }, { label: "Roteiro DMAIC", to: "/ferramentas?ferramenta=dmaic" }] },
  { aula: "definir", itens: [{ label: "Contrato de melhoria", to: "/ferramentas?ferramenta=contrato" }, { label: "SIPOC", to: "/ferramentas?ferramenta=sipoc" }, { label: "Árvore CTQ", to: "/ferramentas?ferramenta=ctq" }, { label: "Planilha RACI", to: "/ferramentas?ferramenta=raci" }] },
  { aula: "medir", itens: [{ label: "Relatórios com seus dados reais", to: "/relatorios" }, { label: "Calculadora Cp e Cpk", to: "/aulas?aba=calculadoras" }] },
  { aula: "analisar", itens: [{ label: "FMEA", to: "/aulas?aba=calculadoras" }, { label: "Ishikawa", to: "/ferramentas?ferramenta=ishikawa" }, { label: "Dispersão (Relatórios)", to: "/relatorios" }] },
  { aula: "melhorar", itens: [{ label: "Plano 5W2H", to: "/ferramentas?ferramenta=5w2h" }, { label: "Kanban", to: "/ferramentas?ferramenta=kanban" }] },
  { aula: "controlar", itens: [{ label: "OCAP e poka-yoke", to: "/ferramentas?ferramenta=ocap" }, { label: "Kanban (gestão visual)", to: "/ferramentas?ferramenta=kanban" }, { label: "MASP", to: "/ferramentas?ferramenta=masp" }] },
  { aula: "5s", itens: [{ label: "Check-up 5S", to: "/checkup" }, { label: "Checklist 5S", to: "/ferramentas?ferramenta=5s" }] },
  { aula: "servicos", itens: [{ label: "Calculadora SERVQUAL", to: "/aulas?aba=calculadoras" }, { label: "Matriz SWOT", to: "/ferramentas?ferramenta=swot" }, { label: "Kanban e Scrum (quadro)", to: "/ferramentas?ferramenta=kanban" }] },
];
