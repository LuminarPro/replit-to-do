import { useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  Blocks,
  Check,
  CirclePause,
  Gamepad2,
  Pencil,
  Route,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

const activities: { id: string; label: string; Icon: LucideIcon; tone: string }[] = [
  { id: "desenhar", label: "Desenhar", Icon: Pencil, tone: "bg-[#D6EBF6]" },
  { id: "historia", label: "Ler ou ouvir história", Icon: BookOpen, tone: "bg-[#E9DCF5]" },
  { id: "construir", label: "Construir", Icon: Blocks, tone: "bg-[#DDF0DF]" },
  { id: "jogo", label: "Jogo de mesa", Icon: Gamepad2, tone: "bg-[#FCEBC0]" },
  { id: "percurso", label: "Fazer um percurso", Icon: Route, tone: "bg-[#FADDDC]" },
  { id: "brincadeira", label: "Inventar uma brincadeira", Icon: Sparkles, tone: "bg-[#E9DCF5]" },
];

type ChildChoice = string | "passar" | "outra" | null;

export function Rec34Interactive({ onBack }: { onBack: () => void }) {
  const [available, setAvailable] = useState<string[]>([]);
  const [presenting, setPresenting] = useState(false);
  const [choice, setChoice] = useState<ChildChoice>(null);

  const toggleActivity = (id: string) => {
    setChoice(null);
    setAvailable((current) => {
      if (current.includes(id)) return current.filter((item) => item !== id);
      if (current.length >= 4) return current;
      return [...current, id];
    });
  };

  const startPresentation = () => {
    if (!available.length) return;
    setChoice(null);
    setPresenting(true);
  };

  const reset = () => {
    setChoice(null);
    setPresenting(false);
    setAvailable([]);
  };

  const selectedActivities = activities.filter((activity) => available.includes(activity.id));
  const choiceLabel = selectedActivities.find((activity) => activity.id === choice)?.label;

  return (
    <main className="mx-auto w-full max-w-[var(--content-max)] px-[var(--space-page)] py-5 sm:py-7">
      <button
        type="button"
        onClick={onBack}
        className="mb-5 inline-flex min-h-10 items-center gap-2 rounded-full border border-foreground/10 bg-paper px-4 text-sm font-semibold text-foreground hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Voltar ao recurso
      </button>

      {!presenting ? (
        <section aria-labelledby="rec34-setup-title" className="mx-auto max-w-4xl rounded-[var(--radius-card)] border border-foreground/10 bg-paper p-5 shadow-[var(--shadow-card)] sm:p-8">
          <p className="text-[10px] font-extrabold uppercase tracking-[.15em] text-coral-dark">REC-34 · Escolha da atividade</p>
          <h1 id="rec34-setup-title" className="mt-2 font-display text-3xl font-semibold text-foreground sm:text-4xl">Prepare as opções disponíveis</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">Selecione de uma a quatro atividades que realmente possam acontecer neste encontro. A criança verá somente as opções que você escolher.</p>

          <div className="mt-6 grid grid-cols-1 gap-3 min-[520px]:grid-cols-2 lg:grid-cols-3" aria-label="Atividades que podem ser apresentadas">
            {activities.map(({ id, label, Icon, tone }) => {
              const selected = available.includes(id);
              const limitReached = available.length === 4 && !selected;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={selected}
                  disabled={limitReached}
                  onClick={() => toggleActivity(id)}
                  className={`relative flex min-h-[112px] items-center gap-3 rounded-2xl border p-4 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral disabled:cursor-not-allowed disabled:opacity-50 ${selected ? "border-[#458D89] ring-2 ring-[#458D89]/20" : "border-foreground/10 hover:border-foreground/25"} ${tone}`}
                >
                  <span className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-white/80 text-foreground">
                    <Icon className="size-7" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1 text-sm font-bold leading-5 text-foreground">{label}</span>
                  {selected && <Check className="absolute right-3 top-3 size-4 text-[#286B68]" aria-label="Selecionada" />}
                </button>
              );
            })}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-foreground/10 pt-4">
            <p className="text-xs text-muted-foreground" aria-live="polite">{available.length} de 4 opções selecionadas</p>
            <button
              type="button"
              disabled={!available.length}
              onClick={startPresentation}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-coral px-5 text-sm font-bold text-white transition hover:bg-coral-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral disabled:cursor-not-allowed disabled:opacity-45"
            >
              Apresentar opções <span aria-hidden="true">→</span>
            </button>
          </div>
          <p className="mt-3 text-[11px] leading-5 text-muted-foreground">A seleção e a resposta ficam somente nesta tela. Ao sair, elas são apagadas.</p>
        </section>
      ) : (
        <section aria-labelledby="rec34-child-title" className="mx-auto max-w-5xl">
          <div className="mb-5 text-center">
            <p className="text-[10px] font-extrabold uppercase tracking-[.15em] text-coral-dark">Escolha da atividade</p>
            <h1 id="rec34-child-title" className="mt-2 font-display text-3xl font-semibold text-foreground sm:text-4xl">O que você gostaria de fazer?</h1>
            <p className="mt-2 text-sm text-muted-foreground">Você pode escolher uma opção, contar outra ideia ou deixar para depois.</p>
          </div>

          <div className="grid grid-cols-1 gap-3 min-[520px]:grid-cols-2 lg:grid-cols-3" aria-label="Opções de atividade">
            {selectedActivities.map(({ id, label, Icon, tone }) => {
              const selected = choice === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setChoice(id)}
                  className={`flex min-h-[150px] flex-col items-center justify-center gap-3 rounded-[1.5rem] border-2 p-5 text-center transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral ${selected ? "border-[#458D89] ring-4 ring-[#458D89]/15" : "border-white hover:border-foreground/20"} ${tone}`}
                >
                  <span className="flex size-16 items-center justify-center rounded-2xl bg-white/85 text-foreground"><Icon className="size-8" aria-hidden="true" /></span>
                  <span className="text-base font-bold leading-5 text-foreground">{label}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              aria-pressed={choice === "outra"}
              onClick={() => setChoice("outra")}
              className={`flex min-h-[68px] items-center justify-center gap-3 rounded-2xl border border-foreground/10 bg-white px-4 text-sm font-bold text-foreground hover:bg-[#DDF0DF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral ${choice === "outra" ? "ring-2 ring-[#458D89]" : ""}`}
            >
              <Sparkles className="size-5 text-[#458D89]" aria-hidden="true" />
              Tenho outra ideia
            </button>
            <button
              type="button"
              aria-pressed={choice === "passar"}
              onClick={() => setChoice("passar")}
              className={`flex min-h-[68px] items-center justify-center gap-3 rounded-2xl border border-[#E3D7EF] bg-[#F4ECF8] px-4 text-sm font-bold text-foreground hover:bg-[#E9DCF5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral ${choice === "passar" ? "ring-2 ring-[#8E73A8]" : ""}`}
            >
              <CirclePause className="size-5 text-[#765C91]" aria-hidden="true" />
              Prefiro não escolher agora
            </button>
          </div>

          <p className="mt-5 min-h-12 rounded-2xl bg-white/80 px-4 py-3 text-center text-sm font-semibold text-foreground" role="status" aria-live="polite">
            {choiceLabel ? `Você escolheu: ${choiceLabel}.` : choice === "passar" ? "Tudo bem. Você pode deixar para depois." : choice === "outra" ? "Você pode contar sua ideia à psicóloga." : "Você pode mudar de ideia quando quiser."}
          </p>

          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button type="button" onClick={() => { setChoice(null); setPresenting(false); }} className="min-h-10 rounded-full border border-foreground/15 bg-paper px-4 text-xs font-bold text-foreground hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral">Editar opções</button>
            <button type="button" onClick={reset} className="min-h-10 rounded-full px-4 text-xs font-bold text-muted-foreground hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral">Preparar nova escolha</button>
          </div>
        </section>
      )}
    </main>
  );
}

