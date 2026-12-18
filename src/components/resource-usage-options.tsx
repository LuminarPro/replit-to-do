import { Monitor, Printer } from "lucide-react";
import type { OfficialResourceMetadata } from "@/data/resources";

const visualUsageCopy: Record<string, { printed: string; screen: string }> = {
  "REC-05": {
    printed: "Recorte e combine as cenas.",
    screen: "Mostre uma cena; convide a narrar, apontar ou imaginar.",
  },
  "REC-12": {
    printed: "Recorte e reorganize as cenas.",
    screen: "Mostre o PDF; a criança aponta ou conta a ordem.",
  },
  "REC-14": {
    printed: "Recorte e organize as cenas.",
    screen: "Mostre as cenas; convide a narrar ou apontar.",
  },
  "REC-19": {
    printed: "Use o tabuleiro e o peão para percorrer as rotas.",
    screen: "A criança aponta ou traça a rota na tela.",
  },
  "REC-20": {
    printed: "Use os quadros; desenhar e escrever são opcionais.",
    screen: "Conversem usando os quadros; escrever é opcional.",
  },
  "REC-24": {
    printed: "Percorra os quatro quadros; escrever é opcional.",
    screen: "Use os quadros para apoiar a conversa.",
  },
  "REC-29": {
    printed: "Recorte e apresente as missões.",
    screen: "Mostre a missão; explorem o ambiente.",
  },
  "REC-30": {
    printed: "Use o cartão para mostrar a espera e as opções.",
    screen: "Mostre o que está disponível e o que virá.",
  },
  "REC-37": {
    printed: "Use os quadros para criar juntos; lápis é opcional.",
    screen: "Criem uma história por fala, gesto ou silêncio.",
  },
  "REC-39": {
    printed: "Percorra as estações e decidam juntos.",
    screen: "Sigam o mapa apontando e decidindo juntos.",
  },
  "REC-40": {
    printed: "Recorte e organize os cartões da sessão.",
    screen: "Mostre o mapa e aponte as etapas.",
  },
};

export function ResourceUsageOptions({ resource }: { resource: OfficialResourceMetadata }) {
  const copy = visualUsageCopy[resource.id];
  if (!resource.useModes.includes("apoio_visual_tela") || !copy) return null;

  return (
    <div className="mb-3">
      <h2 className="font-display text-xl font-semibold text-foreground sm:text-2xl">Escolha como utilizar</h2>
      <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        <section className="rounded-2xl border border-foreground/10 bg-background/70 p-3" aria-label="Opção impressa">
          <div className="flex items-center gap-2">
            <Printer className="size-4 shrink-0 text-coral-dark" aria-hidden="true" />
            <h3 className="text-xs font-bold text-foreground">Impresso</h3>
          </div>
          <p className="mt-2 text-[11px] leading-4 text-muted-foreground">{copy.printed}</p>
        </section>
        <section className="rounded-2xl border border-foreground/10 bg-background/70 p-3" aria-label="Opção na tela">
          <div className="flex items-center gap-2">
            <Monitor className="size-4 shrink-0 text-foreground" aria-hidden="true" />
            <h3 className="text-xs font-bold text-foreground">Na tela</h3>
          </div>
          <p className="mt-2 text-[11px] leading-4 text-muted-foreground">{copy.screen}</p>
        </section>
      </div>
      <p className="mt-2 text-[11px] font-semibold leading-5 text-foreground">Você escolhe: papel ou tela. Não precisa usar os dois.</p>
    </div>
  );
}
