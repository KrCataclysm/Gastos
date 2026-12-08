import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { PageHeader } from "@/components/ui/PageHeader";
import {
  ArrowLeft,
  BarChart3,
  CheckSquare,
  ClipboardList,
  FileText,
  Fish,
  Grid3x3,
  Network,
  Route,
  Target,
  Users,
  GanttChart,
  Kanban,
  LayoutGrid,
  ListChecks,
  RefreshCw,
  ShieldCheck,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import { BoardTool, type BoardColumn } from "@/components/tools/BoardTool";
import { ChecklistTool, type ChecklistSection } from "@/components/tools/ChecklistTool";
import { FlowchartTool } from "@/components/tools/FlowchartTool";
import { GanttTool } from "@/components/tools/GanttTool";
import { ParetoTool } from "@/components/tools/ParetoTool";

const PDCA_SECTIONS: ChecklistSection[] = [
  { id: "plan", label: "Planejar (Plan)", description: "Identifique o problema e planeje as ações." },
  { id: "do", label: "Fazer (Do)", description: "Execute o que foi planejado, em pequena escala se possível." },
  { id: "check", label: "Checar (Check)", description: "Avalie os resultados frente ao que foi planejado." },
  { id: "act", label: "Agir (Act)", description: "Padronize o que funcionou e corrija o que não funcionou." },
];

const FIVE_S_SECTIONS: ChecklistSection[] = [
  { id: "seiri", label: "Seiri · Utilização", description: "Separe o necessário do desnecessário." },
  { id: "seiton", label: "Seiton · Organização", description: "Um lugar para cada coisa, cada coisa em seu lugar." },
  { id: "seiso", label: "Seiso · Limpeza", description: "Mantenha o ambiente limpo e identifique fontes de sujeira." },
  { id: "seiketsu", label: "Seiketsu · Padronização", description: "Crie padrões para manter os 3 primeiros S." },
  { id: "shitsuke", label: "Shitsuke · Disciplina", description: "Transforme os padrões em hábito." },
];

const EISENHOWER_COLUMNS: BoardColumn[] = [
  { id: "urgent-important", label: "Urgente e importante", color: "var(--color-expense)", hint: "Faça agora" },
  { id: "not-urgent-important", label: "Importante, não urgente", color: "var(--color-accent-strong)", hint: "Planeje" },
  { id: "urgent-not-important", label: "Urgente, não importante", color: "var(--color-warning)", hint: "Delegue" },
  { id: "not-urgent-not-important", label: "Nem urgente, nem importante", color: "var(--color-text-muted)", hint: "Elimine" },
];

const ISHIKAWA_COLUMNS: BoardColumn[] = [
  { id: "metodo", label: "Método" },
  { id: "mao-de-obra", label: "Mão de obra" },
  { id: "maquina", label: "Máquina" },
  { id: "material", label: "Material" },
  { id: "meio-ambiente", label: "Meio ambiente" },
  { id: "medida", label: "Medida" },
];

const KANBAN_COLUMNS: BoardColumn[] = [
  { id: "todo", label: "A fazer" },
  { id: "doing", label: "Em andamento" },
  { id: "done", label: "Concluído" },
];

const GTD_COLUMNS: BoardColumn[] = [
  { id: "inbox", label: "Caixa de entrada" },
  { id: "next", label: "Próximas ações" },
  { id: "waiting", label: "Aguardando" },
  { id: "someday", label: "Algum dia / Talvez" },
  { id: "reference", label: "Referência" },
  { id: "done", label: "Concluído" },
];

const SWOT_COLUMNS: BoardColumn[] = [
  { id: "strengths", label: "Forças", color: "var(--color-income)" },
  { id: "weaknesses", label: "Fraquezas", color: "var(--color-expense)" },
  { id: "opportunities", label: "Oportunidades", color: "var(--color-accent-strong)" },
  { id: "threats", label: "Ameaças", color: "var(--color-warning)" },
];


const SIPOC_COLUMNS: BoardColumn[] = [
  { id: "fornecedores", label: "S · Fornecedores", hint: "Quem fornece o que o processo usa" },
  { id: "entradas", label: "I · Entradas", hint: "O que entra no processo" },
  { id: "processo", label: "P · Processo", hint: "As etapas principais" },
  { id: "saidas", label: "O · Saídas", hint: "O que o processo entrega" },
  { id: "clientes", label: "C · Clientes", hint: "Quem recebe e avalia" },
];
const RACI_COLUMNS: BoardColumn[] = [
  { id: "r", label: "R · Responsável", hint: "Executa a atividade" },
  { id: "a", label: "A · Autoridade", hint: "Responde pela atividade" },
  { id: "c", label: "C · Consultado", hint: "Opina antes da decisão" },
  { id: "i", label: "I · Informado", hint: "É avisado do resultado" },
];
const CTQ_COLUMNS: BoardColumn[] = [
  { id: "necessidade", label: "Necessidade do cliente", hint: "Voz do cliente" },
  { id: "requisito", label: "Requisito (CTQ)", hint: "Característica crítica para a qualidade" },
  { id: "indicador", label: "Indicador mensurável", hint: "Como medir, com meta" },
];
const W5H2_COLUMNS: BoardColumn[] = [
  { id: "what", label: "O quê (What)" }, { id: "why", label: "Por quê (Why)" }, { id: "where", label: "Onde (Where)" },
  { id: "when", label: "Quando (When)" }, { id: "who", label: "Quem (Who)" }, { id: "how", label: "Como (How)" }, { id: "how-much", label: "Quanto custa (How much)" },
];
const AFINIDADE_COLUMNS: BoardColumn[] = [
  { id: "soltas", label: "Ideias soltas", hint: "Despeje tudo aqui" },
  { id: "g1", label: "Grupo 1" }, { id: "g2", label: "Grupo 2" }, { id: "g3", label: "Grupo 3" },
];
const ARVORE_COLUMNS: BoardColumn[] = [
  { id: "objetivo", label: "Objetivo", hint: "O que fazer?" },
  { id: "meios1", label: "Meios (nível 1)", hint: "Como fazer?" },
  { id: "meios2", label: "Meios (nível 2)", hint: "Detalhe cada meio" },
];
const DMAIC_SECTIONS: ChecklistSection[] = [
  { id: "d", label: "D · Definir", description: "Problema, meta, escopo, clientes, SIPOC e contrato de melhoria." },
  { id: "m", label: "M · Medir", description: "Estratificar, coletar dados confiáveis e validar o sistema de medição." },
  { id: "a", label: "A · Analisar", description: "Ishikawa, Pareto, dispersão e FMEA para achar a causa fundamental." },
  { id: "i", label: "I · Melhorar", description: "Gerar soluções, testar em pequena escala e montar o 5W2H." },
  { id: "c", label: "C · Controlar", description: "Poka-yoke, padrões, treinamento, OCAP e acompanhamento." },
];
const CONTRATO_SECTIONS: ChecklistSection[] = [
  { id: "problema", label: "Problema", description: "Qual resultado indesejável ou oportunidade?" },
  { id: "meta", label: "Meta", description: "De quanto para quanto, até quando?" },
  { id: "escopo", label: "Escopo", description: "O que entra e o que fica de fora." },
  { id: "equipe", label: "Equipe e stakeholders", description: "Quem participa e quem é afetado." },
  { id: "ganho", label: "Ganho estimado e prazo", description: "Retorno esperado e cronograma." },
];
const A3_SECTIONS: ChecklistSection[] = [
  { id: "contexto", label: "1. Contexto e problema" }, { id: "atual", label: "2. Situação atual" }, { id: "meta", label: "3. Meta" },
  { id: "causa", label: "4. Análise da causa raiz" }, { id: "contramedidas", label: "5. Contramedidas" }, { id: "plano", label: "6. Plano de ação" }, { id: "acompanhamento", label: "7. Acompanhamento e padronização" },
];
const MASP_SECTIONS: ChecklistSection[] = [
  { id: "1", label: "1. Identificação do problema" }, { id: "2", label: "2. Observação" }, { id: "3", label: "3. Análise" }, { id: "4", label: "4. Plano de ação" },
  { id: "5", label: "5. Ação" }, { id: "6", label: "6. Verificação dos resultados" }, { id: "7", label: "7. Padronização" }, { id: "8", label: "8. Conclusão" },
];
const FOLHA_SECTIONS: ChecklistSection[] = [
  { id: "o-que", label: "O que vou registrar?", description: "Defina o evento contado (ex.: gasto por impulso)." },
  { id: "estratos", label: "Estratos", description: "Por dia, local, categoria, forma de pagamento ou humor." },
  { id: "periodo", label: "Período de coleta", description: "Quantas semanas e quando começam." },
  { id: "registros", label: "Registros", description: "Marque cada ocorrência aqui." },
];
const OCAP_SECTIONS: ChecklistSection[] = [
  { id: "gatilho", label: "Gatilho", description: "Se o gasto passar de X…" },
  { id: "reacao", label: "Reação", description: "…eu faço Y." },
  { id: "responsavel", label: "Responsável e prazo", description: "Quem age e em quanto tempo." },
  { id: "poka", label: "Poka-yoke", description: "Travas que impedem o erro: limite, aviso, confirmação." },
];

interface ToolDef {
  id: string;
  label: string;
  description: string;
  icon: LucideIcon;
  render: () => React.ReactNode;
}

const TOOLS: ToolDef[] = [
  {
    id: "pareto",
    label: "Diagrama de Pareto (80/20)",
    description: "Descubra quais categorias concentram a maior parte dos seus gastos.",
    icon: BarChart3,
    render: () => <ParetoTool />,
  },
  {
    id: "pdca",
    label: "Ciclo PDCA",
    description: "Planejar, Fazer, Checar, Agir — melhoria contínua.",
    icon: RefreshCw,
    render: () => <ChecklistTool storageKey="pdca" sections={PDCA_SECTIONS} />,
  },
  {
    id: "eisenhower",
    label: "Matriz de Eisenhower",
    description: "Priorize tarefas por urgência e importância.",
    icon: LayoutGrid,
    render: () => <BoardTool storageKey="eisenhower" columns={EISENHOWER_COLUMNS} />,
  },
  {
    id: "5s",
    label: "Metodologia 5S",
    description: "Utilização, organização, limpeza, padronização e disciplina.",
    icon: CheckSquare,
    render: () => <ChecklistTool storageKey="5s" sections={FIVE_S_SECTIONS} />,
  },
  {
    id: "ishikawa",
    label: "Diagrama de Ishikawa",
    description: "Analise causas raiz de um problema (espinha de peixe).",
    icon: Fish,
    render: () => <BoardTool storageKey="ishikawa" columns={ISHIKAWA_COLUMNS} allowMove={false} />,
  },
  {
    id: "kanban",
    label: "Método Kanban",
    description: "Organize tarefas em A fazer, Em andamento e Concluído.",
    icon: Kanban,
    render: () => <BoardTool storageKey="kanban" columns={KANBAN_COLUMNS} />,
  },
  {
    id: "gtd",
    label: "GTD (Getting Things Done)",
    description: "Capture, organize e execute suas tarefas sem sobrecarga mental.",
    icon: ListChecks,
    render: () => <BoardTool storageKey="gtd" columns={GTD_COLUMNS} />,
  },
  {
    id: "flowchart",
    label: "Fluxograma",
    description: "Monte a sequência de etapas de um processo.",
    icon: Workflow,
    render: () => <FlowchartTool />,
  },
  {
    id: "gantt",
    label: "Gráfico de Gantt",
    description: "Visualize tarefas e prazos em uma linha do tempo.",
    icon: GanttChart,
    render: () => <GanttTool />,
  },
  {
    id: "swot",
    label: "Análise SWOT",
    description: "Forças, fraquezas, oportunidades e ameaças.",
    icon: ShieldCheck,
    render: () => <BoardTool storageKey="swot" columns={SWOT_COLUMNS} allowMove={false} />,
  },
  { id: "dmaic", label: "Roteiro DMAIC", description: "Checklist das 5 etapas do Seis Sigma.", icon: Route, render: () => <ChecklistTool storageKey="dmaic" sections={DMAIC_SECTIONS} /> },
  { id: "contrato", label: "Contrato de melhoria", description: "Termo de abertura da etapa Definir.", icon: FileText, render: () => <ChecklistTool storageKey="contrato" sections={CONTRATO_SECTIONS} /> },
  { id: "sipoc", label: "SIPOC", description: "Fornecedores, entradas, processo, saídas e clientes.", icon: Network, render: () => <BoardTool storageKey="sipoc" columns={SIPOC_COLUMNS} allowMove={false} /> },
  { id: "ctq", label: "Árvore CTQ", description: "Da voz do cliente ao indicador mensurável.", icon: Target, render: () => <BoardTool storageKey="ctq" columns={CTQ_COLUMNS} /> },
  { id: "raci", label: "Planilha RACI", description: "Quem executa, responde, é consultado e informado.", icon: Users, render: () => <BoardTool storageKey="raci" columns={RACI_COLUMNS} /> },
  { id: "5w2h", label: "Plano de ação 5W2H", description: "Transforme a decisão em tarefa com dono e prazo.", icon: ClipboardList, render: () => <BoardTool storageKey="5w2h" columns={W5H2_COLUMNS} allowMove={false} /> },
  { id: "afinidades", label: "Diagrama de afinidades", description: "Agrupe ideias semelhantes.", icon: Grid3x3, render: () => <BoardTool storageKey="afinidades" columns={AFINIDADE_COLUMNS} /> },
  { id: "arvore", label: "Diagrama de árvore", description: "Desdobre o objetivo em meios.", icon: Network, render: () => <BoardTool storageKey="arvore" columns={ARVORE_COLUMNS} allowMove={false} /> },
  { id: "folha", label: "Folha de verificação", description: "Planeje a coleta de dados.", icon: ListChecks, render: () => <ChecklistTool storageKey="folha" sections={FOLHA_SECTIONS} /> },
  { id: "masp", label: "MASP", description: "Método de análise e solução de problemas em 8 passos.", icon: Route, render: () => <ChecklistTool storageKey="masp" sections={MASP_SECTIONS} /> },
  { id: "a3", label: "Relatório A3", description: "Registre uma melhoria em uma página.", icon: FileText, render: () => <ChecklistTool storageKey="a3" sections={A3_SECTIONS} /> },
  { id: "ocap", label: "OCAP e poka-yoke", description: "Plano de reação e travas contra o erro.", icon: ShieldCheck, render: () => <ChecklistTool storageKey="ocap" sections={OCAP_SECTIONS} /> },
];

export function ToolsPage() {
  const [params] = useSearchParams();
  const [activeId, setActiveId] = useState<string | null>(() => TOOLS.find((t) => t.id === params.get("ferramenta"))?.id ?? null);
  const active = TOOLS.find((t) => t.id === activeId) ?? null;

  if (active) {
    return (
      <div className="stack">
        <PageHeader eyebrow={active.description} title={active.label}>
          <button className="btn btn--secondary btn--sm" onClick={() => setActiveId(null)}><ArrowLeft size={15} /> Ferramentas</button>
        </PageHeader>
        <section className="card">{active.render()}</section>
      </div>
    );
  }

  return (
    <div className="stack">
      <PageHeader eyebrow="Gestão da Qualidade" title="Ferramentas" />
      <p className="text-muted" style={{ fontSize: 14, marginTop: -8, maxWidth: "62ch", lineHeight: 1.55 }}>
        Métodos de produtividade e gestão para organizar tarefas, processos e decisões.
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))", gap: 14 }}>
        {TOOLS.map((tool) => (
          <button
            key={tool.id}
            className="card card--interactive"
            style={{ textAlign: "left", cursor: "pointer", display: "flex", flexDirection: "column", gap: 10 }}
            onClick={() => setActiveId(tool.id)}
          >
            <span className="menu-row__icon" style={{ color: "var(--color-accent-strong)" }}><tool.icon size={17} strokeWidth={1.7} aria-hidden /></span>
            <div style={{ fontWeight: 600, fontSize: 14.5 }}>{tool.label}</div>
            <div className="text-muted" style={{ fontSize: 12.5, lineHeight: 1.5 }}>{tool.description}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
