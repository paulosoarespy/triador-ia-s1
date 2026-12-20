import { CircleAlertIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { cn } from "@/lib/utils";
import { PERGUNTAS } from "../questions";
import type { Facts, Resultado, TraceStatus, Tri } from "../engine";

const VALOR: Record<Tri, { texto: string; classe?: string }> = {
  V: { texto: "Verdadeiro" },
  F: { texto: "Falso" },
  "?": { texto: "Sem informação", classe: "text-amber-700" },
};

const STATUS: Record<
  TraceStatus,
  { texto: string; variante: "default" | "outline" | "secondary" | "warning" }
> = {
  disparou: { texto: "Disparou", variante: "default" },
  "nao-disparou": { texto: "Não disparou", variante: "outline" },
  indeterminada: { texto: "Indeterminada", variante: "warning" },
  "nao-alcancada": { texto: "Não alcançada", variante: "secondary" },
};

/** Primeira letra maiúscula e ponto final, para o motivo virar frase. */
const frase = (s: string) => {
  const t = s.charAt(0).toUpperCase() + s.slice(1);
  return t.endsWith(".") ? t : `${t}.`;
};

interface Props {
  facts: Facts;
  resultado: Resultado;
  /** Leitura do caso, quando o veredito vem de um caso dos slides. */
  comentario?: string;
  aoRecomecar: () => void;
  rotuloRecomecar?: string;
  aoVoltar: () => void;
}

export default function Veredito({
  facts,
  resultado,
  comentario,
  aoRecomecar,
  rotuloRecomecar = "Triar outra demanda",
  aoVoltar,
}: Props) {
  const inconclusivo = resultado.veredito.id === "inconclusivo";

  return (
    <section className="mx-auto max-w-4xl" aria-labelledby="veredito">
      <Badge variant={inconclusivo ? "warning" : "outline"}>
        {inconclusivo ? "Sem recomendação" : "Recomendação para análise humana"}
      </Badge>
      <h1
        id="veredito"
        className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl"
      >
        {resultado.veredito.titulo}
      </h1>
      <p className="mt-3 max-w-2xl text-lg text-pretty text-muted-foreground">
        {frase(resultado.motivo ?? resultado.veredito.descricao)}
      </p>

      {resultado.faltando.length > 0 && (
        <Alert variant="warning" className="mt-6 max-w-2xl">
          <CircleAlertIcon aria-hidden />
          <AlertTitle>Sem resposta: {resultado.faltando.join(", ")}</AlertTitle>
          <AlertDescription>Devolver ao solicitante para completar.</AlertDescription>
        </Alert>
      )}

      {comentario && (
        <p className="mt-6 max-w-2xl border-l-2 border-primary pl-4 text-sm leading-relaxed text-pretty">
          {comentario}
        </p>
      )}

      <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12">
        <section aria-labelledby="respostas">
          <h2 id="respostas" className="font-semibold tracking-tight">
            Respostas
          </h2>
          <dl className="mt-3 divide-y border-y">
            {PERGUNTAS.map((p) => {
              const valor = VALOR[facts[p.id]];
              return (
                <div key={p.id} className="flex items-baseline gap-3 py-2.5 text-sm">
                  <dt className="flex flex-1 items-baseline gap-3">
                    <span className="w-3 font-medium text-muted-foreground">{p.id}</span>
                    {p.curto}
                  </dt>
                  <dd className={cn("text-right font-medium", valor.classe)}>{valor.texto}</dd>
                </div>
              );
            })}
          </dl>
        </section>

        <section aria-labelledby="regras">
          <h2 id="regras" className="font-semibold tracking-tight">
            Regras, na ordem
          </h2>
          <ol className="mt-3 divide-y border-y">
            {resultado.trace.map((s) => {
              const status = STATUS[s.status];
              return (
                <li
                  key={s.id}
                  className={cn(
                    "grid grid-cols-[1.75rem_1fr_auto] items-baseline gap-x-2 py-2.5 text-sm",
                    s.status === "nao-alcancada" && "text-muted-foreground",
                  )}
                >
                  <span className="font-medium">{s.id}</span>
                  <p>
                    Se {s.se}, então {s.entao}
                  </p>
                  <Badge variant={status.variante}>{status.texto}</Badge>
                  {s.status !== "nao-alcancada" && (
                    <p className="col-start-2 mt-0.5 text-muted-foreground">{s.porque}</p>
                  )}
                </li>
              );
            })}
          </ol>
        </section>
      </div>

      <div className="mt-12 flex flex-wrap gap-3">
        <Button size="lg" onClick={aoRecomecar}>
          {rotuloRecomecar}
          <Kbd className="bg-white/20 text-primary-foreground max-sm:hidden">Enter</Kbd>
        </Button>
        <Button size="lg" variant="outline" onClick={aoVoltar}>
          Voltar ao início
          <Kbd className="max-sm:hidden">Esc</Kbd>
        </Button>
      </div>
    </section>
  );
}
