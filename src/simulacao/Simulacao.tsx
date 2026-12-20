import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { InfoIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";
import { inferir, VARIAVEIS, type Tri, type VarId } from "../engine";
import { PERGUNTAS } from "../questions";
import { BarraDoFluxo } from "../prototipo/Moldura";
import Veredito from "../prototipo/Veredito";
import { enterEhDoElemento } from "../prototipo/teclado";
import { paraFatos, type CasoSimulado, type FatoSimulado } from "./casos";

type Etapa = "demanda" | "fatos" | "veredito";

const ETAPAS: { id: Etapa; nome: string }[] = [
  { id: "demanda", nome: "Pedido" },
  { id: "fatos", nome: "Fatos" },
  { id: "veredito", nome: "Veredito" },
];

/** Atraso de entrada de cada fato: curto e irregular, para não parecer metrônomo. */
const ATRASOS = [0, 50, 90, 120, 145, 165];

const OPCOES: { valor: Tri; rotulo: string }[] = [
  { valor: "V", rotulo: "Verdadeiro" },
  { valor: "F", rotulo: "Falso" },
  { valor: "?", rotulo: "Não sei" },
];

interface Props {
  caso: CasoSimulado;
  aoVoltar: () => void;
}

export default function Simulacao({ caso, aoVoltar }: Props) {
  const reduzir = useMemo(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  );
  const [etapa, setEtapa] = useState<Etapa>("demanda");
  const [fatos, setFatos] = useState<Record<VarId, FatoSimulado>>(caso.fatos);
  const [lendo, setLendo] = useState(false);
  const [ativo, setAtivo] = useState<VarId | null>(null);

  const palavras = useMemo(() => caso.demanda.split(" "), [caso.demanda]);
  const [mostradas, setMostradas] = useState(reduzir ? palavras.length : 0);
  const digitando = mostradas < palavras.length;

  // Efeito de digitação do pedido, palavra por palavra.
  useEffect(() => {
    if (etapa !== "demanda" || !digitando) return;
    const t = setTimeout(() => setMostradas((n) => n + 1), 35);
    return () => clearTimeout(t);
  }, [etapa, digitando, mostradas]);

  // "Lendo o pedido" antes de mostrar os fatos. O estado liga em extrair(),
  // no mesmo render que troca de etapa, para a lista não aparecer antes.
  useEffect(() => {
    if (!lendo) return;
    const t = setTimeout(() => setLendo(false), 1100);
    return () => clearTimeout(t);
  }, [lendo]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [etapa]);

  const resultado = useMemo(
    () => (etapa === "veredito" ? inferir(paraFatos(fatos)) : null),
    [etapa, fatos],
  );

  const recomecar = useCallback(() => {
    setFatos(caso.fatos);
    setMostradas(reduzir ? palavras.length : 0);
    setAtivo(null);
    setEtapa("demanda");
  }, [caso.fatos, palavras.length, reduzir]);

  const extrair = useCallback(() => {
    setMostradas(palavras.length);
    setLendo(!reduzir);
    setEtapa("fatos");
  }, [palavras.length, reduzir]);

  const corrigir = (v: VarId, valor: Tri) =>
    setFatos((f) => ({ ...f, [v]: { ...f[v], valor } }));

  useEffect(() => {
    function aoTeclar(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        aoVoltar();
      } else if (e.key === "Enter" && etapa === "veredito" && !enterEhDoElemento(e)) {
        e.preventDefault();
        recomecar();
      }
    }
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [aoVoltar, etapa, recomecar]);

  const corrigidos = VARIAVEIS.filter((v) => fatos[v].valor !== caso.fatos[v].valor);
  // O comentário dos slides só vale para os fatos originais do caso.
  const comentario =
    corrigidos.length === 0
      ? caso.comentario
      : `Você corrigiu ${corrigidos.join(", ")}. Este resultado não é o do caso apresentado nos slides.`;

  const barra = (
    <BarraDoFluxo aoVoltar={aoVoltar} larga={etapa === "veredito"}>
      <Etapas atual={etapa} />
    </BarraDoFluxo>
  );

  if (etapa === "veredito" && resultado) {
    return (
      <>
        {barra}
        <div className="mx-auto mb-10 max-w-4xl">
          <div className="max-w-2xl">
            <AvisoSimulacao />
          </div>
        </div>
        <Veredito
          facts={paraFatos(fatos)}
          resultado={resultado}
          comentario={comentario}
          aoRecomecar={recomecar}
          rotuloRecomecar="Refazer este caso"
          aoVoltar={aoVoltar}
        />
      </>
    );
  }

  const texto = digitando ? palavras.slice(0, mostradas).join(" ") : caso.demanda;

  return (
    <>
      {barra}
      <div className="mx-auto max-w-2xl">
        <AvisoSimulacao />

        <h1 className="mt-10 text-3xl font-semibold tracking-tight text-balance">
          {caso.titulo}
        </h1>
        <p className="mt-1 text-muted-foreground">{caso.subtitulo}</p>

        <section className="mt-8" aria-labelledby="pedido">
          <h2 id="pedido" className="text-sm font-medium">
            Pedido do solicitante
          </h2>
          <blockquote
            aria-busy={digitando}
            className="mt-2 rounded-lg border bg-muted/40 p-4 leading-relaxed text-pretty"
          >
            {etapa === "fatos" && !lendo ? (
              <Destacado demanda={caso.demanda} fatos={caso.fatos} ativo={ativo} />
            ) : (
              <>
                {texto}
                {digitando && (
                  <span
                    aria-hidden
                    className="ml-0.5 inline-block h-[1.1em] w-0.5 translate-y-[0.2em] animate-piscar bg-foreground motion-reduce:animate-none"
                  />
                )}
              </>
            )}
          </blockquote>
        </section>

        {etapa === "demanda" && (
          <>
            <p className="mt-4 text-sm text-pretty text-muted-foreground">
              Nos slides, a entrada é um questionário fechado, porque texto livre exigiria PLN.
              Esta tela simula como um LLM faria essa leitura: ele só extrai os fatos, quem decide
              é o motor de regras.
            </p>
            <Button size="lg" className="mt-6" onClick={extrair}>
              Extrair os fatos
            </Button>
          </>
        )}

        {etapa === "fatos" && (
          <section className="mt-10" aria-labelledby="leitura">
            <h2 id="leitura" className="text-sm font-medium">
              Leitura do LLM
            </h2>
            {lendo ? (
              <div
                role="status"
                data-lendo
                className="mt-3 flex items-center gap-2 text-sm text-muted-foreground"
              >
                <Spinner role="presentation" aria-hidden />
                Lendo o pedido
              </div>
            ) : (
              <>
                <p className="mt-2 text-sm text-pretty text-muted-foreground">
                  Li o pedido e respondi as 6 perguntas com base no texto. Onde o texto não diz,
                  deixei sem informação. Confira e corrija o que estiver errado.
                </p>
                <ul aria-label="Fatos extraídos" className="mt-4 divide-y border-y">
                  {VARIAVEIS.map((v, i) => {
                    const pergunta = PERGUNTAS.find((p) => p.id === v)!;
                    const original = caso.fatos[v];
                    const corrigido = fatos[v].valor !== original.valor;
                    return (
                      <li
                        key={v}
                        className="flex flex-col gap-3 py-3 motion-safe:animate-entrar motion-reduce:animate-aparecer sm:flex-row sm:items-center sm:justify-between sm:gap-6"
                        style={{ animationDelay: `${ATRASOS[i]}ms` }}
                        onMouseEnter={() => setAtivo(v)}
                        onMouseLeave={() => setAtivo(null)}
                        onFocus={() => setAtivo(v)}
                        onBlur={() => setAtivo(null)}
                      >
                        <div className="flex min-w-0 gap-3 text-sm">
                          <span className="w-3 shrink-0 font-medium text-muted-foreground">
                            {v}
                          </span>
                          <div className="min-w-0">
                            <p className="font-medium">
                              {pergunta.curto}
                              {corrigido && (
                                <Badge variant="secondary" className="ml-2 align-middle">
                                  Corrigido
                                </Badge>
                              )}
                            </p>
                            <p className="mt-0.5 text-muted-foreground">
                              {original.evidencia ? `“${original.evidencia}”` : "O texto não diz."}
                            </p>
                          </div>
                        </div>
                        <ToggleGroup
                          variant="outline"
                          size="sm"
                          value={[fatos[v].valor]}
                          // Clicar no valor já marcado não desmarca: sempre há um valor.
                          onValueChange={(valores) => valores[0] && corrigir(v, valores[0] as Tri)}
                          aria-label={`${v}: ${pergunta.curto}`}
                          className="w-full shrink-0 sm:w-72"
                        >
                          {OPCOES.map((o) => (
                            <ToggleGroupItem
                              key={o.valor}
                              value={o.valor}
                              className="max-sm:h-10 data-pressed:bg-primary/10 data-pressed:font-semibold data-pressed:text-primary"
                            >
                              {o.rotulo}
                            </ToggleGroupItem>
                          ))}
                        </ToggleGroup>
                      </li>
                    );
                  })}
                </ul>
                <p className="mt-4 text-sm text-muted-foreground">
                  O LLM só lê e organiza. Quem decide é o motor de regras.
                </p>
                <Button size="lg" className="mt-6" onClick={() => setEtapa("veredito")}>
                  Rodar as regras
                </Button>
              </>
            )}
          </section>
        )}
      </div>
    </>
  );
}

/** Fica visível em todas as etapas: nada aqui é um modelo de verdade. */
function AvisoSimulacao() {
  return (
    <Alert role="note">
      <InfoIcon aria-hidden />
      <AlertTitle>Simulação com dados fictícios</AlertTitle>
      <AlertDescription>
        O pedido e a leitura do LLM são um roteiro fixo. Nenhum modelo de IA é chamado.
      </AlertDescription>
    </Alert>
  );
}

function Etapas({ atual }: { atual: Etapa }) {
  const indiceAtual = ETAPAS.findIndex((e) => e.id === atual);
  return (
    <ol aria-label="Etapas da simulação" className="flex items-center gap-3 text-sm sm:gap-5">
      {ETAPAS.map((e, i) => {
        const eAtual = i === indiceAtual;
        return (
          <li
            key={e.id}
            aria-current={eAtual ? "step" : undefined}
            className={cn(
              "flex items-center gap-2",
              eAtual ? "font-medium text-foreground" : "text-muted-foreground",
            )}
          >
            <span
              className={cn(
                "flex size-5 items-center justify-center rounded-full border text-xs tabular-nums",
                eAtual && "border-primary bg-primary text-primary-foreground",
                i < indiceAtual && "border-primary/40 text-primary",
              )}
            >
              {i + 1}
            </span>
            <span className={cn(!eAtual && "max-sm:sr-only")}>{e.nome}</span>
          </li>
        );
      })}
    </ol>
  );
}

/** O pedido com os trechos usados como evidência destacados. */
function Destacado({
  demanda,
  fatos,
  ativo,
}: {
  demanda: string;
  fatos: Record<VarId, FatoSimulado>;
  ativo: VarId | null;
}) {
  const trechos = VARIAVEIS.flatMap((v) => {
    const ev = fatos[v].evidencia;
    const inicio = ev ? demanda.indexOf(ev) : -1;
    return ev && inicio >= 0 ? [{ v, inicio, fim: inicio + ev.length }] : [];
  }).sort((a, b) => a.inicio - b.inicio);

  const partes: ReactNode[] = [];
  let pos = 0;
  for (const t of trechos) {
    if (t.inicio < pos) continue;
    partes.push(demanda.slice(pos, t.inicio));
    partes.push(
      <mark
        key={t.v}
        className={cn(
          // Os destaques acendem junto com os fatos (starting-style) e reagem ao passar o mouse.
          "rounded-sm bg-primary/10 px-0.5 text-foreground transition-[background-color] duration-200 ease-[ease] starting:bg-transparent",
          ativo === t.v && "bg-primary/25",
        )}
      >
        {demanda.slice(t.inicio, t.fim)}
        <sup className="ml-0.5 text-[0.7em] font-semibold text-primary">{t.v}</sup>
      </mark>,
    );
    pos = t.fim;
  }
  partes.push(demanda.slice(pos));
  return <>{partes}</>;
}
