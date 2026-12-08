import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Check, ChevronDown } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { AULAS, COBERTURA, GLOSSARIO, TRILHAS, type Aula, type AulaTrilha } from "@/lib/aulas";
import { gravarProgresso, lerProgresso, resumoProgresso, type Progresso } from "@/lib/progress";
import { SERVQUAL_DIMENSIONS, capability, capabilityVerdict, dpmo, gut, rpn, servqualGaps, sigmaLevel, type ServqualDimension } from "@/lib/sixsigma";

type Aba = "trilha" | "calculadoras" | "cobertura" | "glossario";
const ABAS: { id: Aba; label: string }[] = [
  { id: "trilha", label: "Trilha" },
  { id: "calculadoras", label: "Calculadoras" },
  { id: "cobertura", label: "Cobertura" },
  { id: "glossario", label: "Glossário" },
];

const num = (s: string): number | null => {
  const n = Number(s.replace(",", "."));
  return s.trim() === "" || !Number.isFinite(n) ? null : n;
};
const f2 = (n: number) => n.toLocaleString("pt-BR", { maximumFractionDigits: 2 });

function AulaCard({ aula, progresso, onChange }: { aula: Aula; progresso: Progresso; onChange: (p: Progresso) => void }) {
  const [open, setOpen] = useState(false);
  const [resp, setResp] = useState<(number | null)[]>(() => aula.quiz.map(() => null));
  const [conferido, setConferido] = useState(false);
  const feita = progresso[aula.id]?.concluida === true;
  const acertos = aula.quiz.filter((q, i) => resp[i] === q.certa).length;

  const conferir = () => {
    setConferido(true);
    onChange({ ...progresso, [aula.id]: { concluida: acertos === aula.quiz.length, acertos, total: aula.quiz.length } });
  };

  return (
    <article className="card learn" id={`aula-${aula.id}`}>
      <div className="eyebrow">Aula {aula.numero} · {TRILHAS[aula.trilha]}{feita ? " · concluída" : ""}</div>
      <h2 style={{ fontSize: "1.1rem", fontWeight: 600, margin: "6px 0", display: "flex", gap: 8, alignItems: "center" }}>
        {aula.titulo}
        {feita && <Check size={16} aria-label="Concluída" style={{ color: "var(--color-income)" }} />}
      </h2>
      <p style={{ fontSize: 14, lineHeight: 1.55 }}>{aula.resumo}</p>
      <button type="button" className="learn__toggle" aria-expanded={open} aria-controls={`corpo-${aula.id}`} onClick={() => setOpen(!open)}>
        {open ? "Fechar" : "Estudar"} <ChevronDown size={15} aria-hidden style={{ transform: open ? "rotate(180deg)" : undefined, transition: "transform 0.2s" }} />
      </button>
      <div id={`corpo-${aula.id}`} className="learn__body" hidden={!open}>
        <h3 className="eyebrow" style={{ margin: "12px 0 4px" }}>Pontos principais</h3>
        <ul style={{ paddingLeft: 18, fontSize: 13.5, lineHeight: 1.6 }}>{aula.pontos.map((p) => <li key={p}>{p}</li>)}</ul>
        <h3 className="eyebrow" style={{ margin: "12px 0 4px" }}>No seu dinheiro</h3>
        <p style={{ fontSize: 13.5, lineHeight: 1.6 }} className="text-muted">{aula.noDinheiro}</p>
        {aula.atalho && <Link to={aula.atalho.to} className="btn btn--secondary btn--sm" style={{ marginTop: 10 }}>{aula.atalho.label}</Link>}

        <h3 className="eyebrow" style={{ margin: "16px 0 6px" }}>Teste rápido</h3>
        {aula.quiz.map((q, i) => (
          <fieldset key={q.q} style={{ border: 0, padding: 0, margin: "0 0 12px" }}>
            <legend style={{ fontSize: 13.5, fontWeight: 600, marginBottom: 6 }}>{i + 1}. {q.q}</legend>
            {q.opcoes.map((o, k) => {
              const marcada = resp[i] === k;
              const certa = conferido && k === q.certa;
              const errada = conferido && marcada && k !== q.certa;
              return (
                <label key={o} style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 13.5, padding: "3px 0", color: certa ? "var(--color-income)" : errada ? "var(--color-expense)" : undefined }}>
                  <input type="radio" name={`${aula.id}-${i}`} checked={marcada} onChange={() => { setConferido(false); setResp(resp.map((r, j) => (j === i ? k : r))); }} />
                  {o}
                </label>
              );
            })}
            {conferido && <p className="text-muted" style={{ fontSize: 12.5, marginTop: 4 }}>{resp[i] === q.certa ? "Correto. " : "Não foi dessa vez. "}{q.porque}</p>}
          </fieldset>
        ))}
        <button type="button" className="btn btn--primary btn--sm" disabled={resp.some((r) => r === null)} onClick={conferir}>Conferir respostas</button>
        {conferido && <p role="status" style={{ fontSize: 13, marginTop: 8 }}>{acertos} de {aula.quiz.length} corretas{acertos === aula.quiz.length ? ": aula concluída." : ". Revise os pontos e tente de novo."}</p>}
      </div>
    </article>
  );
}

function Campo({ id, label, value, onChange, hint }: { id: string; label: string; value: string; onChange: (v: string) => void; hint?: string }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} className="input mono" inputMode="decimal" value={value} onChange={(e) => onChange(e.target.value)} />
      {hint && <p className="text-muted" style={{ fontSize: 12 }}>{hint}</p>}
    </div>
  );
}

function SigmaCalc() {
  const [d, setD] = useState("3"); const [u, setU] = useState("30"); const [o, setO] = useState("1");
  const dp = dpmo(num(d) ?? NaN, num(u) ?? NaN, num(o) ?? 1);
  const s = dp === null ? null : sigmaLevel(dp);
  return (
    <section className="card stack" aria-labelledby="c-sigma">
      <h2 id="c-sigma" style={{ fontSize: "1.05rem", fontWeight: 600 }}>Nível sigma dos seus dias</h2>
      <p className="text-muted" style={{ fontSize: 13 }}>Defeito = dia que passou do limite. Exemplo fictício: 3 dias estourados em 30.</p>
      <Campo id="sg-d" label="Defeitos (dias acima do limite)" value={d} onChange={setD} />
      <Campo id="sg-u" label="Unidades (dias observados)" value={u} onChange={setU} />
      <Campo id="sg-o" label="Oportunidades por unidade" value={o} onChange={setO} hint="Use 1 se cada dia só pode falhar de uma forma." />
      <p role="status" style={{ fontSize: 14 }}>{dp === null ? "Preencha valores válidos (defeitos não podem passar das oportunidades)." : <>DPMO: <strong>{f2(dp)}</strong> · Rendimento: <strong>{f2(100 - dp / 10000)}%</strong> · Nível sigma: <strong>{s === null ? "indefinido (sem defeitos ou 100% defeitos)" : f2(s)}</strong></>}</p>
    </section>
  );
}

function CapCalc() {
  const [m, setM] = useState("1000"); const [sg, setSg] = useState("2,5"); const [hi, setHi] = useState("1015"); const [lo, setLo] = useState("985");
  const c = capability(num(m) ?? NaN, num(sg) ?? NaN, num(hi) ?? NaN, num(lo) ?? NaN);
  const v = c ? capabilityVerdict(c.cpk) : null;
  return (
    <section className="card stack" aria-labelledby="c-cap">
      <h2 id="c-cap" style={{ fontSize: "1.05rem", fontWeight: 600 }}>Capacidade do processo (Cp e Cpk)</h2>
      <p className="text-muted" style={{ fontSize: 13 }}>Exemplo da aula 11: envase de 1000 g com tolerância de ±15 g e σ = 2,5 g.</p>
      <Campo id="cp-m" label="Média" value={m} onChange={setM} />
      <Campo id="cp-s" label="Desvio padrão (σ)" value={sg} onChange={setSg} />
      <Campo id="cp-h" label="Limite superior (LSE)" value={hi} onChange={setHi} />
      <Campo id="cp-l" label="Limite inferior (LIE)" value={lo} onChange={setLo} />
      <p role="status" style={{ fontSize: 14 }}>{c && v ? <>Cp: <strong>{f2(c.cp)}</strong> · Cpk: <strong>{f2(c.cpk)}</strong> · {v.label}</> : "Informe σ maior que zero e LSE maior que LIE."}</p>
    </section>
  );
}

function FmeaCalc() {
  const [linhas, setLinhas] = useState([{ nome: "Esquecer de registrar gasto", s: "6", o: "8", d: "7" }, { nome: "Fatura chegar acima do esperado", s: "8", o: "4", d: "5" }, { nome: "Compra por impulso no app", s: "5", o: "7", d: "8" }]);
  const itens = useMemo(() => linhas.map((l) => ({ ...l, npr: rpn(num(l.s) ?? NaN, num(l.o) ?? NaN, num(l.d) ?? NaN) })).sort((a, b) => (b.npr ?? -1) - (a.npr ?? -1)), [linhas]);
  const set = (i: number, k: "nome" | "s" | "o" | "d", v: string) => setLinhas(linhas.map((l, j) => (j === i ? { ...l, [k]: v } : l)));
  return (
    <section className="card stack" aria-labelledby="c-fmea">
      <h2 id="c-fmea" style={{ fontSize: "1.05rem", fontWeight: 600 }}>FMEA: quais falhas atacar primeiro</h2>
      <p className="text-muted" style={{ fontSize: 13 }}>Notas de 1 a 10 para Severidade, Ocorrência e Detecção (10 = difícil de detectar). NPR = S × O × D. Dados fictícios de exemplo.</p>
      {linhas.map((l, i) => (
        <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr repeat(3, 56px)", gap: 6 }}>
          <input className="input" aria-label={`Falha ${i + 1}`} value={l.nome} maxLength={80} onChange={(e) => set(i, "nome", e.target.value)} />
          {(["s", "o", "d"] as const).map((k) => <input key={k} className="input mono" aria-label={`${k === "s" ? "Severidade" : k === "o" ? "Ocorrência" : "Detecção"} da falha ${i + 1}`} inputMode="numeric" value={l[k]} onChange={(e) => set(i, k, e.target.value)} />)}
        </div>
      ))}
      <button type="button" className="btn btn--secondary btn--sm" onClick={() => setLinhas([...linhas, { nome: "", s: "5", o: "5", d: "5" }])} disabled={linhas.length >= 12}>Adicionar falha</button>
      <ol style={{ paddingLeft: 18, fontSize: 13.5, lineHeight: 1.7 }}>{itens.map((l, i) => <li key={i}>{l.nome || "Sem nome"}: <strong>{l.npr ?? "notas inválidas"}</strong></li>)}</ol>
    </section>
  );
}

function GutCalc() {
  const [g, setG] = useState("4"); const [u, setU] = useState("3"); const [t, setT] = useState("4");
  const r = gut(num(g) ?? NaN, num(u) ?? NaN, num(t) ?? NaN);
  return (
    <section className="card stack" aria-labelledby="c-gut">
      <h2 id="c-gut" style={{ fontSize: "1.05rem", fontWeight: 600 }}>Matriz GUT</h2>
      <p className="text-muted" style={{ fontSize: 13 }}>Notas de 1 a 5. Exemplo da aula 7: 5 × 5 × 5 = 125 (prioridade máxima).</p>
      <Campo id="gut-g" label="Gravidade" value={g} onChange={setG} />
      <Campo id="gut-u" label="Urgência" value={u} onChange={setU} />
      <Campo id="gut-t" label="Tendência" value={t} onChange={setT} />
      <p role="status" style={{ fontSize: 14 }}>{r === null ? "Use notas inteiras de 1 a 5." : <>GUT: <strong>{r}</strong> de 125</>}</p>
    </section>
  );
}

function ServqualCalc() {
  const [rows, setRows] = useState<{ dimension: ServqualDimension; e: string; p: string }[]>(SERVQUAL_DIMENSIONS.map((d, i) => ({ dimension: d, e: "4,5", p: ["4", "3,5", "4", "4,5", "3"][i] })));
  const gaps = servqualGaps(rows.map((r) => ({ dimension: r.dimension, expectation: num(r.e) ?? NaN, perception: num(r.p) ?? NaN })));
  const set = (i: number, k: "e" | "p", v: string) => setRows(rows.map((r, j) => (j === i ? { ...r, [k]: v } : r)));
  return (
    <section className="card stack" aria-labelledby="c-sq">
      <h2 id="c-sq" style={{ fontSize: "1.05rem", fontWeight: 600 }}>SERVQUAL: avalie um serviço que você usa</h2>
      <p className="text-muted" style={{ fontSize: 13 }}>Notas de 1 a 5 para o que você esperava e o que percebeu. Lacuna = percepção − expectativa. Exemplo fictício de banco digital.</p>
      {rows.map((r, i) => (
        <div key={r.dimension} style={{ display: "grid", gridTemplateColumns: "1fr 64px 64px 64px", gap: 6, alignItems: "center", fontSize: 13.5 }}>
          <span>{r.dimension}</span>
          <input className="input mono" aria-label={`Expectativa: ${r.dimension}`} inputMode="decimal" value={r.e} onChange={(e) => set(i, "e", e.target.value)} />
          <input className="input mono" aria-label={`Percepção: ${r.dimension}`} inputMode="decimal" value={r.p} onChange={(e) => set(i, "p", e.target.value)} />
          <strong style={{ color: Number.isFinite(gaps[i].gap) && gaps[i].gap < 0 ? "var(--color-expense)" : undefined }}>{Number.isFinite(gaps[i].gap) ? f2(gaps[i].gap) : "–"}</strong>
        </div>
      ))}
      <p className="text-muted" style={{ fontSize: 12 }}>Colunas: expectativa, percepção, lacuna. Lacuna negativa = serviço abaixo do esperado.</p>
    </section>
  );
}

export function AulasPage() {
  const [params, setParams] = useSearchParams();
  const aba: Aba = ABAS.some((a) => a.id === params.get("aba")) ? (params.get("aba") as Aba) : "trilha";
  const [progresso, setProgresso] = useState<Progresso>(lerProgresso);
  const [trilha, setTrilha] = useState<AulaTrilha | "todas">("todas");
  const [q, setQ] = useState("");
  const resumo = resumoProgresso(progresso, AULAS.map((a) => a.id));
  const lista = AULAS.filter((a) => trilha === "todas" || a.trilha === trilha);
  const termos = GLOSSARIO.filter((g) => !q.trim() || `${g.termo} ${g.definicao}`.toLowerCase().includes(q.trim().toLowerCase()));
  const salvar = (p: Progresso) => { setProgresso(p); gravarProgresso(p); };

  return (
    <div className="stack">
      <PageHeader eyebrow="Gestão da Qualidade" title="Aulas" />
      <p className="text-muted" style={{ fontSize: 14, lineHeight: 1.6, maxWidth: "64ch" }}>
        As 16 aulas da disciplina, da evolução do conceito ao DMAIC, com a aplicação ao seu dinheiro, testes rápidos e calculadoras. Seu progresso fica só neste aparelho.
      </p>
      <section className="card" aria-label="Progresso">
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13.5, marginBottom: 8 }}><span>Progresso na trilha</span><strong>{resumo.feitas} de {resumo.total} aulas</strong></div>
        <ProgressBar pct={resumo.pct} color="var(--color-accent-strong)" />
      </section>

      <div className="seg" role="group" aria-label="Seção">
        {ABAS.map((a) => <button key={a.id} type="button" aria-pressed={aba === a.id} onClick={() => setParams(a.id === "trilha" ? {} : { aba: a.id })}>{a.label}</button>)}
      </div>

      {aba === "trilha" && (
        <>
          <div className="seg" role="group" aria-label="Filtrar por trilha">
            <button type="button" aria-pressed={trilha === "todas"} onClick={() => setTrilha("todas")}>Todas</button>
            {(Object.keys(TRILHAS) as AulaTrilha[]).map((t) => <button key={t} type="button" aria-pressed={trilha === t} onClick={() => setTrilha(t)}>{TRILHAS[t]}</button>)}
          </div>
          <div className="grid grid--2 stagger">{lista.map((a) => <AulaCard key={a.id} aula={a} progresso={progresso} onChange={salvar} />)}</div>
        </>
      )}

      {aba === "calculadoras" && (
        <>
          <p className="text-muted" style={{ fontSize: 13 }}>Os valores iniciais são exemplos fictícios para demonstração. Nada aqui é gravado no banco.</p>
          <div className="grid grid--2"><SigmaCalc /><CapCalc /><FmeaCalc /><GutCalc /><ServqualCalc /></div>
        </>
      )}

      {aba === "cobertura" && (
        <section className="card" aria-label="Cobertura da disciplina">
          <p className="text-muted" style={{ fontSize: 13.5, marginBottom: 12 }}>Onde cada aula virou funcionalidade no app. {COBERTURA.reduce((n, c) => n + c.itens.length, 0)} pontos de contato em {COBERTURA.length} aulas.</p>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.5 }}>
              <thead><tr style={{ textAlign: "left" }}><th scope="col" style={{ padding: "6px 8px" }}>Aula</th><th scope="col" style={{ padding: "6px 8px" }}>No app</th></tr></thead>
              <tbody>
                {COBERTURA.map((c) => {
                  const a = AULAS.find((x) => x.id === c.aula);
                  return (
                    <tr key={c.aula} style={{ borderTop: "1px solid var(--color-border)", verticalAlign: "top" }}>
                      <th scope="row" style={{ padding: "8px", fontWeight: 600, whiteSpace: "nowrap" }}>{a ? `Aula ${a.numero} · ${a.titulo}` : c.aula}</th>
                      <td style={{ padding: "8px", lineHeight: 1.9 }}>{c.itens.map((i, k) => <span key={i.label}>{k > 0 && " · "}<Link to={i.to}>{i.label}</Link></span>)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {aba === "glossario" && (
        <section className="card stack">
          <label htmlFor="gl-q" className="sr-only">Buscar termo</label>
          <input id="gl-q" className="input" placeholder="Buscar termo…" value={q} onChange={(e) => setQ(e.target.value)} />
          {termos.length === 0 ? <p className="text-muted" style={{ fontSize: 14 }}>Nenhum termo encontrado.</p> : <dl style={{ display: "grid", gap: 10 }}>{termos.map((g) => <div key={g.termo}><dt style={{ fontWeight: 600, fontSize: 14 }}>{g.termo}</dt><dd className="text-muted" style={{ fontSize: 13.5, margin: 0 }}>{g.definicao}</dd></div>)}</dl>}
        </section>
      )}
    </div>
  );
}
