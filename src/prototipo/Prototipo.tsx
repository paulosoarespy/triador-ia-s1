import { useCallback, useEffect, useState } from "react";
import { buttonVariants, Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CASOS, type CasoSimulado } from "../simulacao/casos";
import Simulacao from "../simulacao/Simulacao";
import { Moldura } from "./Moldura";
import Questionario from "./Questionario";

type Tela =
  | { tipo: "inicio" }
  | { tipo: "perguntas" }
  | { tipo: "simulacao"; caso: CasoSimulado };

export default function Prototipo() {
  const [tela, setTela] = useState<Tela>({ tipo: "inicio" });
  const inicio = useCallback(() => setTela({ tipo: "inicio" }), []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [tela]);

  return (
    <Moldura>
      {tela.tipo === "inicio" && (
        <Inicio
          aoResponder={() => setTela({ tipo: "perguntas" })}
          aoAbrirCaso={(caso) => setTela({ tipo: "simulacao", caso })}
        />
      )}
      {tela.tipo === "perguntas" && <Questionario aoVoltar={inicio} />}
      {tela.tipo === "simulacao" && (
        <Simulacao key={tela.caso.id} caso={tela.caso} aoVoltar={inicio} />
      )}
    </Moldura>
  );
}

function Inicio({
  aoResponder,
  aoAbrirCaso,
}: {
  aoResponder: () => void;
  aoAbrirCaso: (caso: CasoSimulado) => void;
}) {
  return (
    <div className="mx-auto max-w-2xl sm:pt-4">
      <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
        A sua demanda é caso de IA?
      </h1>
      <p className="mt-4 text-lg text-pretty text-muted-foreground">
        Responda 6 perguntas sobre a tarefa que você quer automatizar. O triador recomenda um
        caminho e mostra as regras que levaram até ele.
      </p>
      <Button size="lg" className="mt-8" onClick={aoResponder}>
        Responder as 6 perguntas
      </Button>
      <p className="mt-3 text-sm text-muted-foreground">
        Nenhum veredito é decisão. Toda recomendação vai para uma pessoa.
      </p>

      <section className="mt-16" aria-labelledby="casos">
        <h2 id="casos" className="text-lg font-semibold tracking-tight">
          Casos da apresentação
        </h2>
        <p className="mt-1 text-sm text-pretty text-muted-foreground">
          Simulação de um LLM lendo o pedido em texto livre. O roteiro é fixo, com dados
          fictícios, e nenhum modelo de IA é chamado.
        </p>
        <ul className="mt-5 divide-y border-y">
          {CASOS.map((c) => (
            <li key={c.id}>
              <button
                className="group flex w-full items-center justify-between gap-4 rounded-md py-4 text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                onClick={() => aoAbrirCaso(c)}
              >
                <span>
                  <span className="block font-medium">{c.titulo}</span>
                  <span className="block text-sm text-muted-foreground">{c.subtitulo}</span>
                </span>
                <span
                  aria-hidden
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                    "group-hover:bg-accent group-active:scale-[0.97]",
                  )}
                >
                  Abrir simulação
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
