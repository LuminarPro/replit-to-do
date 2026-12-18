import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, CalendarRange, Info, Layers3 } from "lucide-react";

import { BonusCard } from "@/components/bonus-card";
import { HeroIllustration } from "@/components/hero-illustration";
import { SectionHeading } from "@/components/section-heading";
import { StatusBadge } from "@/components/status-badge";
import { bonuses, fronts, moments, officialMetrics, situations } from "@/data/toolbox";

const situationArtwork: Record<string, { src: string; position?: string; sprite?: boolean }> = {
  recusa: {
    src: "/interface-art/situation-shortcuts/situations-sprite.png",
    position: "0%",
    sprite: true,
  },
  frustracao: {
    src: "/interface-art/situation-shortcuts/situations-sprite.png",
    position: "50%",
    sprite: true,
  },
  "esperar-a-vez": { src: "/interface-art/situation-shortcuts/wait-turn.png" },
  irritabilidade: {
    src: "/interface-art/situation-shortcuts/situations-sprite.png",
    position: "100%",
    sprite: true,
  },
  engajamento: { src: "/interface-art/situation-shortcuts/engagement.png" },
  alternativa: { src: "/interface-art/situation-shortcuts/alternative.png" },
};

const situationTones: Record<string, string> = {
  recusa: "bg-[#F6E2DC] text-[#A94F45]",
  frustracao: "bg-[#D6EBF6] text-[#365F78]",
  "esperar-a-vez": "bg-[#FCEBC0] text-[#765F25]",
  irritabilidade: "bg-[#FADDDC] text-[#9B514A]",
  engajamento: "bg-[#E9DCF5] text-[#68527E]",
  alternativa: "bg-[#DDF0DF] text-[#48694E]",
};

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "TOD | Caixa de Ferramentas Terapêuticas" },
      {
        name: "description",
        content:
          "Acesse recursos e guias profissionais, use os filtros do catálogo e explore os bônus disponíveis na biblioteca.",
      },
      { property: "og:title", content: "TOD | Caixa de Ferramentas Terapêuticas" },
      {
        property: "og:description",
        content:
          "Biblioteca profissional com recursos, guias, filtros e bônus interativo.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  return (
    <main id="topo">
      <section className="border-b border-foreground/10 bg-paper">
        <div className="mx-auto w-full max-w-[1280px] px-5 py-10 sm:px-8 sm:py-14 lg:px-12">
          <div className="grid items-center gap-3 sm:grid-cols-[minmax(0,1fr)_190px] sm:gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div className="max-w-3xl">
            <StatusBadge>Biblioteca profissional</StatusBadge>
            <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.03] tracking-[-0.05em] text-foreground sm:text-5xl lg:text-6xl">
              Encontre um recurso para sua próxima sessão.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground">
              Explore os materiais, consulte os guias de aplicação e use os filtros para chegar ao que procura.
            </p>
            </div>
            <div className="mx-auto w-full max-w-[140px] sm:max-w-none">
              <HeroIllustration />
            </div>
          </div>
          <nav aria-label="Atalhos da biblioteca" className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Link
              to="/recursos"
              search={{}}
              className="group flex min-h-[112px] items-center justify-between gap-4 rounded-2xl border border-foreground/10 bg-[#D6EBF6]/60 px-5 py-4 transition-all hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
            >
              <span>
                <span className="block text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#365F78]">Catálogo</span>
                <span className="mt-1 block text-lg font-bold text-foreground">Explorar recursos</span>
                <span className="mt-1 block text-xs leading-5 text-muted-foreground">Filtre por frente, idade, situação ou formato.</span>
              </span>
              <ArrowRight className="size-5 shrink-0 text-coral-dark transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
            <Link
              to="/guias-profissionais"
              className="group flex min-h-[112px] items-center justify-between gap-4 rounded-2xl border border-foreground/10 bg-[#FADDDC]/55 px-5 py-4 transition-all hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
            >
              <span>
                <span className="block text-[10px] font-extrabold uppercase tracking-[0.16em] text-coral-dark">Orientação</span>
                <span className="mt-1 block text-lg font-bold text-foreground">Consultar guias</span>
                <span className="mt-1 block text-xs leading-5 text-muted-foreground">Encontre a orientação ligada a cada recurso.</span>
              </span>
              <ArrowRight className="size-5 shrink-0 text-coral-dark transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
            <Link
              to="/bonus"
              className="group flex min-h-[112px] items-center justify-between gap-4 rounded-2xl border border-foreground/10 bg-[#E9DCF5]/65 px-5 py-4 transition-all hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
            >
              <span>
                <span className="block text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#68527E]">Complementos</span>
                <span className="mt-1 block text-lg font-bold text-foreground">Acessar bônus</span>
                <span className="mt-1 block text-xs leading-5 text-muted-foreground">Veja as coleções e abra o jogo disponível.</span>
              </span>
              <ArrowRight className="size-5 shrink-0 text-coral-dark transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </nav>
        </div>
      </section>

      <section aria-label="Indicadores oficiais" className="border-b border-foreground/10 bg-paper">
        <div className="mx-auto grid w-full max-w-[1280px] grid-cols-2 px-5 sm:px-8 lg:grid-cols-4 lg:px-12">
          {officialMetrics.map((metric, index) => (
            <div
              key={metric.label}
              className={`py-7 sm:py-9 ${index % 2 === 1 ? "border-l border-foreground/10 pl-5 sm:pl-8" : ""} ${index > 1 ? "border-t border-foreground/10 lg:border-t-0" : ""} ${index > 0 ? "lg:border-l lg:border-foreground/10 lg:pl-8" : ""}`}
            >
              <div className="flex items-baseline gap-2">
                <strong className="font-display text-4xl font-semibold tracking-[-0.05em] text-foreground sm:text-5xl">
                  {metric.value}
                </strong>
                <span className="text-xs font-bold uppercase tracking-[0.1em] text-coral-dark">
                  oficial
                </span>
              </div>
              <p className="mt-2 text-sm font-bold capitalize text-foreground">{metric.label}</p>
              <p className="mt-1 text-[11px] text-muted-foreground sm:text-xs">{metric.detail}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section-space">
        <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <SectionHeading
            eyebrow="Navegação por momento"
            title="Antes, durante e depois."
            description="Três recortes para organizar a navegação do catálogo. A seleção de um momento apenas filtra a estrutura, sem indicar conduta ou recomendação clínica."
          />
          <div className="grid overflow-hidden rounded-[28px] border border-foreground/10 bg-paper md:grid-cols-3">
            {moments.map((moment, index) => (
              <Link
                key={moment.id}
                to="/recursos"
                search={{ momento: moment.id }}
                className={`group flex min-h-[180px] flex-col justify-between p-6 transition-colors hover:bg-coral-soft/40 sm:p-8 ${index > 0 ? "border-t border-foreground/10 md:border-l md:border-t-0" : ""}`}
              >
                <div className="flex items-center justify-between">
                  <span className="flex size-10 items-center justify-center rounded-full border border-foreground/15 text-foreground">
                    <CalendarRange className="size-4" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-bold tracking-[0.15em] text-foreground/35">
                    0{index + 1}
                  </span>
                </div>
                <div className="mt-8">
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="font-display text-3xl tracking-[-0.035em] text-foreground">
                      {moment.label}
                    </h3>
                    <ArrowUpRight
                      className="size-5 text-coral-dark transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">{moment.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-foreground/10 bg-secondary/55 section-space">
        <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <SectionHeading
            eyebrow="Atalhos de situação"
            title="Encontre um recorte do catálogo."
            description="Atalhos de navegação para explorar relações do catálogo. Eles não automatizam recomendações; a profissional decide se cada material faz sentido no contexto."
          />
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-foreground/10 bg-paper p-4 text-sm leading-6 text-muted-foreground">
            <Info className="mt-1 size-4 shrink-0 text-coral-dark" aria-hidden="true" />
            <p>
              Estes atalhos funcionam somente como filtros de catálogo e nunca como recomendação
              clínica.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {situations.map((situation) => {
              const artwork = situationArtwork[situation.id];
              if (!artwork) return null;
              return (
                <Link
                  key={situation.id}
                  to="/recursos"
                  search={{ situacao: situation.id }}
                  aria-label={`Explorar no catálogo: ${situation.label}`}
                  className="group relative flex min-h-[176px] flex-col overflow-hidden rounded-[22px] border border-foreground/10 bg-paper p-4 transition-all duration-300 hover:-translate-y-1 hover:border-coral/40 hover:shadow-soft focus-visible:z-10 sm:min-h-[184px] sm:rounded-[24px] sm:p-5"
                >
                  <div className="flex items-start justify-between">
                    <span
                      className={`relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-[20px] p-1 ${situationTones[situation.id] ?? "bg-secondary text-foreground"}`}
                      aria-hidden="true"
                    >
                      {artwork.sprite ? (
                        <span
                          className="absolute inset-1 rounded-[15px] bg-no-repeat"
                          style={{
                            backgroundImage: `url("${artwork.src}")`,
                            backgroundSize: "300% 100%",
                            backgroundPosition: `${artwork.position} center`,
                          }}
                        />
                      ) : (
                        <img
                          src={artwork.src}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          className="size-full rounded-[15px] bg-paper/60 object-contain"
                        />
                      )}
                    </span>
                    <ArrowUpRight
                      className="mt-1 size-4 text-foreground/35 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-coral-dark"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="mt-auto pt-4">
                    <h3 className="text-sm font-bold leading-snug text-foreground">
                      {situation.label}
                    </h3>
                    <p className="mt-1.5 text-[11px] font-medium text-muted-foreground">
                      Explorar materiais
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section id="frentes" className="scroll-mt-24 section-space">
        <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <SectionHeading
            eyebrow="Navegue por frente"
            title="Escolha um tema para explorar."
            description="Cada atalho abre os recursos relacionados à frente selecionada."
            action={
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-muted-foreground">
                <Layers3 className="size-4" aria-hidden="true" />
                5 filtros do catálogo
              </span>
            }
          />
          <nav aria-label="Filtrar recursos por frente" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {fronts.map((front) => (
              <Link
                key={front.id}
                to="/recursos"
                search={{ frente: front.id }}
                className="group flex min-h-[112px] flex-col justify-between rounded-2xl border border-foreground/10 p-4 transition-all hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
                style={{ backgroundColor: front.hex }}
              >
                <span className="text-[10px] font-extrabold tracking-[0.14em] text-foreground/60">FRENTE {front.number}</span>
                <span className="mt-4 flex items-end justify-between gap-2">
                  <span>
                    <span className="block text-sm font-bold leading-snug text-foreground">{front.name}</span>
                    <span className="mt-1 block text-[11px] font-medium text-muted-foreground">Filtrar recursos</span>
                  </span>
                  <ArrowUpRight className="mb-1 size-4 shrink-0 text-coral-dark transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </nav>
        </div>
      </section>

      <section className="border-t border-foreground/10 bg-paper section-space">
        <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <SectionHeading
            eyebrow="Bônus"
            title="Bônus da biblioteca"
            description="Acesse as cinco coleções de PDFs protegidos e o jogo interativo Desafio Freio Rápido."
            action={
              <Link
                to="/bonus"
                className="inline-flex items-center gap-2 text-sm font-bold text-foreground underline decoration-coral decoration-2 underline-offset-8"
              >
                Explorar bônus
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            }
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {bonuses.map((bonus) => (
              <BonusCard key={bonus.id} bonus={bonus} />
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 py-12 sm:px-8 sm:py-16 lg:px-12">
        <div className="mx-auto flex w-full max-w-[1180px] flex-col items-start justify-between gap-6 rounded-[28px] border border-foreground/10 bg-coral-soft p-7 sm:p-10 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-coral-dark">
              Comece por aqui
            </p>
            <h2 className="mt-3 font-display text-2xl leading-tight tracking-[-0.03em] text-foreground sm:text-3xl">
              Como encontrar o que você precisa
            </h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Abra Recursos para consultar materiais e filtrar por frente, idade, situação ou formato. Em Guias profissionais, encontre a orientação correspondente; em Bônus, consulte as cinco coleções e abra o jogo.
            </p>
          </div>
          <StatusBadge>Biblioteca disponível</StatusBadge>
        </div>
      </section>
    </main>
  );
}
