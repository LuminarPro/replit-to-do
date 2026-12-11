import { useState } from "react";
import {
  ArrowLeft,
  Check,
  CirclePause,
  Sparkles,
} from "lucide-react";

const activities: { id: string; label: string; tone: string }[] = [
  { id: "desenhar", label: "Desenhar", tone: "bg-[#D6EBF6]" },
  { id: "historia", label: "Ler ou ouvir história", tone: "bg-[#E9DCF5]" },
  { id: "construir", label: "Construir", tone: "bg-[#DDF0DF]" },
  { id: "jogo", label: "Jogo de mesa", tone: "bg-[#FCEBC0]" },
  { id: "percurso", label: "Fazer um percurso", tone: "bg-[#FADDDC]" },
  { id: "brincadeira", label: "Inventar uma brincadeira", tone: "bg-[#E9DCF5]" },
];

function ActivityIllustration({ id, className }: { id: string; className: string }) {
  const navy = "#20384B";
  const paper = "#FFFDF8";
  return (
    <svg viewBox="0 0 128 88" className={className} aria-hidden="true" focusable="false">
      <ellipse cx="64" cy="80" rx="42" ry="4" fill={navy} opacity=".08" />
      {id === "desenhar" && (
        <g stroke={navy} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <rect x="47" y="10" width="53" height="63" rx="5" fill={paper} />
          <circle cx="72" cy="29" r="8" fill="#F6D36E" />
          <path d="m53 59 12-16 9 10 7-8 13 15v7H53Z" fill="#B9D8BE" />
          <path d="M22 66 49 27l7 5-27 39-10 4Z" fill="#D77B69" />
          <path d="m19 75 10-4-7-5" fill="#F6D36E" />
          <path d="M59 39h9M85 39h5" />
        </g>
      )}
      {id === "historia" && (
        <g stroke={navy} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M64 29c-14-9-29-10-46-5v42c17-5 32-4 46 5Z" fill={paper} />
          <path d="M64 29c14-9 29-10 46-5v42c-17-5-32-4-46 5Z" fill="#F7EED9" />
          <path d="M64 29v42M25 34c11-3 22-2 30 2M25 42c9-2 18-1 25 2M74 34c8-3 18-4 28-2" fill="none" />
          <circle cx="89" cy="48" r="7" fill="#F6D36E" />
          <path d="M76 61c4-9 10-12 16-9 4 2 6 5 7 9" fill="#B9D8BE" />
          <path d="M35 57c0-5 4-9 9-9s9 4 9 9" fill="#D6EBF6" />
          <circle cx="44" cy="45" r="6" fill="#D8A17B" />
          <path d="M38 44c1-7 11-9 14-2" fill="#8A5A44" />
        </g>
      )}
      {id === "construir" && (
        <g stroke={navy} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M28 69h71V77H28Z" fill="#D9C6AA" />
          <rect x="35" y="48" width="27" height="21" rx="3" fill="#D6EBF6" />
          <rect x="64" y="48" width="27" height="21" rx="3" fill="#F6D36E" />
          <rect x="49" y="26" width="27" height="21" rx="3" fill="#D77B69" />
          <rect x="78" y="32" width="20" height="15" rx="3" fill="#CBB9DD" />
          <path d="M103 20c-8 0-12 5-14 11l9 8c4-3 8-7 8-13" fill="#D8A17B" />
          <path d="m98 34 8-7" />
          <circle cx="108" cy="18" r="3" fill="#F6D36E" stroke="none" />
        </g>
      )}
      {id === "jogo" && (
        <g stroke={navy} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
          <rect x="20" y="16" width="88" height="58" rx="11" fill={paper} />
          <path d="M32 58c10-12 19-12 28 0s17 12 26 0 13-11 18-7" fill="none" stroke="#D77B69" strokeDasharray="2 5" />
          <circle cx="36" cy="54" r="5" fill="#9CCFE0" />
          <circle cx="60" cy="59" r="5" fill="#B9D8BE" />
          <circle cx="84" cy="56" r="5" fill="#CBB9DD" />
          <rect x="78" y="23" width="20" height="19" rx="4" fill="#F6D36E" transform="rotate(8 88 32)" />
          <circle cx="84" cy="29" r="1.6" fill={navy} stroke="none" />
          <circle cx="92" cy="36" r="1.6" fill={navy} stroke="none" />
          <circle cx="91" cy="28" r="1.6" fill={navy} stroke="none" />
        </g>
      )}
      {id === "percurso" && (
        <g stroke={navy} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 70c16-21 26-14 40-31s26-10 38-25" fill="none" stroke="#97CDB9" strokeWidth="5" strokeDasharray="2 7" />
          <path d="M96 15h19M110 15v19" />
          <path d="M111 16 124 21l-13 6Z" fill="#D77B69" />
          <ellipse cx="30" cy="66" rx="8" ry="4" fill="#D6EBF6" />
          <ellipse cx="52" cy="50" rx="8" ry="4" fill="#F6D36E" />
          <ellipse cx="78" cy="34" rx="8" ry="4" fill="#CBB9DD" />
          <circle cx="39" cy="23" r="7" fill="#D8A17B" />
          <path d="M37 31v14m0-8-9 5m9-5 8 5m-8 3-7 9m7-9 8 8" fill="none" />
          <path d="M34 22c2-8 12-8 14-1" fill="#8A5A44" />
        </g>
      )}
      {id === "brincadeira" && (
        <g stroke={navy} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 31h84v42H22Z" fill="#F7D9D2" />
          <path d="M33 31v42m62-42v42" />
          <path d="M41 73V48c0-8 9-13 23-13s23 5 23 13v25" fill="#FFF6E7" />
          <circle cx="54" cy="52" r="5" fill="#D8A17B" />
          <circle cx="74" cy="52" r="5" fill="#D8A17B" />
          <path d="M49 50c1-8 10-10 13-3m6 3c2-8 11-8 13-1" fill="#8A5A44" />
          <path d="M49 62c4-4 8-4 11 0m8 0c4-4 8-4 11 0" fill="none" />
          <path d="m29 25 5-9 5 9 9 2-7 6 2 9-9-5-8 5 2-9-7-6Z" fill="#F6D36E" />
          <path d="M101 20h10m-5-5v10" />
        </g>
      )}
    </svg>
  );
}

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
            {activities.map(({ id, label, tone }) => {
              const selected = available.includes(id);
              const limitReached = available.length === 4 && !selected;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={selected}
                  disabled={limitReached}
                  onClick={() => toggleActivity(id)}
                  className={`relative flex min-h-[124px] items-center gap-2 rounded-2xl border p-3 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral disabled:cursor-not-allowed disabled:opacity-50 ${selected ? "border-[#458D89] ring-2 ring-[#458D89]/20" : "border-foreground/10 hover:border-foreground/25"} ${tone}`}
                >
                  <ActivityIllustration id={id} className="h-[62px] w-[82px] shrink-0 sm:h-[70px] sm:w-[94px]" />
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
            {selectedActivities.map(({ id, label, tone }) => {
              const selected = choice === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setChoice(id)}
                  className={`flex min-h-[164px] flex-col items-center justify-center gap-2 rounded-[1.5rem] border-2 p-4 text-center transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral ${selected ? "border-[#458D89] ring-4 ring-[#458D89]/15" : "border-white hover:border-foreground/20"} ${tone}`}
                >
                  <ActivityIllustration id={id} className="h-[84px] w-[116px]" />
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

