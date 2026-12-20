import type { ReactNode } from "react";
import { ArrowLeftIcon, ExternalLinkIcon } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const URL_SLIDES = `${import.meta.env.BASE_URL}slides.pdf`;

/** Topo e rodapé iguais em todas as telas, com o conteúdo direto na página. */
export function Moldura({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
          <span className="font-semibold tracking-tight">Triador de IA</span>
          <a
            href={URL_SLIDES}
            target="_blank"
            rel="noreferrer"
            className={cn(
              buttonVariants({ variant: "ghost", size: "sm" }),
              "-mr-2.5 text-muted-foreground",
            )}
          >
            Slides da apresentação
            <ExternalLinkIcon aria-hidden />
          </a>
        </div>
      </header>
      <main className="flex-1 px-5 py-8 sm:px-8 sm:py-12">{children}</main>
      <footer className="mx-auto w-full max-w-5xl px-5 pb-5 text-center text-sm text-muted-foreground sm:px-8">
        Trabalho final de Introdução à Inteligência Artificial, UFTM, 2026
      </footer>
    </div>
  );
}

/** Linha acima do conteúdo nas telas de fluxo: voltar ao início à esquerda, contexto à direita. */
export function BarraDoFluxo({
  aoVoltar,
  larga = false,
  children,
}: {
  aoVoltar: () => void;
  /** Alinha com a coluna larga do veredito em vez da coluna de leitura. */
  larga?: boolean;
  children?: ReactNode;
}) {
  return (
    <div
      className={cn(
        "mx-auto mb-8 flex min-h-8 items-center justify-between gap-4 sm:mb-10",
        larga ? "max-w-4xl" : "max-w-2xl",
      )}
    >
      <Button variant="ghost" size="sm" className="-ml-2.5" onClick={aoVoltar}>
        <ArrowLeftIcon aria-hidden />
        Início
      </Button>
      {children}
    </div>
  );
}
