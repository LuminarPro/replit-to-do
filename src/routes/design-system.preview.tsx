import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { BonusCard } from "@/components/bonus-card";
import { Brand } from "@/components/brand";
import {
  DetailLayout,
  EmptyState,
  PageContainer,
  ResponsiveGrid,
  SectionHeader,
  SidebarLayout,
  WorkspaceLayout,
} from "@/components/layout-primitives";
import { ResourceCard } from "@/components/resource-card";
import { GuideCard } from "@/components/guide-card";
import { SearchInput, FilterChip } from "@/components/search-input";
import { FrontCard } from "@/components/front-card";
import { officialResources } from "@/data/resources";
import { bonuses, fronts } from "@/data/toolbox";

export const Route = createFileRoute("/design-system/preview")({ component: DesignSystemPage });

function DesignSystemPage() {
  const [query, setQuery] = useState("");
  if (!import.meta.env.DEV)
    return (
      <main className="p-8">
        <h1 className="font-display text-3xl">Página interna</h1>
        <p className="mt-2 text-muted-foreground">Esta rota só existe durante o desenvolvimento.</p>
      </main>
    );
  const resource = officialResources[0];
  if (!resource)
    return (
      <main className="p-8">
        <h1 className="font-display text-2xl">Nenhum recurso oficial encontrado</h1>
      </main>
    );
  return (
    <main className="min-h-screen py-8 sm:py-12">
      <PageContainer>
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.18em] text-coral-dark">
              Área interna · Stage 02
            </p>
            <h1 className="mt-2 font-display text-4xl text-foreground">
              Sistema visual da biblioteca
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Amostras reutilizáveis com dados oficiais e prévias autorizadas.
            </p>
          </div>
          <Brand />
        </div>
        <section className="mb-12">
          <SectionHeader
            eyebrow="Navegação"
            title="Shell da aplicação"
            description="No desktop, navegação lateral persistente. Em telas menores, cabeçalho compacto com menu acessível."
          />
          <div className="rounded-3xl border border-foreground/10 bg-paper p-5">
            <p className="text-xs font-semibold text-muted-foreground">
              A navegação real fica na moldura global e não se duplica nesta área.
            </p>
          </div>
        </section>
        <section className="mb-12">
          <SectionHeader eyebrow="Catálogo" title="Prévia de material e hierarquia do cartão" />
          <ResponsiveGrid className="xl:grid-cols-3">
            <ResourceCard resource={resource} />
          </ResponsiveGrid>
        </section>
        <section className="mb-12">
          <SectionHeader eyebrow="Frentes oficiais" title="Coleção ilustrada" />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {fronts.map((front) => (
              <FrontCard key={front.id} front={front} />
            ))}
          </div>
        </section>
        <section className="mb-12">
          <SectionHeader eyebrow="Coleções complementares" title="Capas oficiais" />
          <ResponsiveGrid>
            {bonuses.slice(0, 2).map((bonus) => (
              <BonusCard key={bonus.id} bonus={bonus} />
            ))}
          </ResponsiveGrid>
        </section>
        <section className="mb-12">
          <SectionHeader eyebrow="Guias profissionais" title="Apresentação editorial" />
          <GuideCard resource={resource} />
        </section>
        <section className="mb-12">
          <SectionHeader eyebrow="Filtros" title="Busca, critérios e filtros ativos" />
          <div className="flex flex-wrap items-center gap-3 rounded-3xl border border-foreground/10 bg-paper p-5">
            <SearchInput value={query} onChange={setQuery} className="w-full sm:max-w-sm" />
            <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
              <SlidersHorizontal className="size-4" aria-hidden="true" />
              Filtros do catálogo
            </span>
            <FilterChip label="Tolerância à frustração" />
            <FilterChip label="4–6 anos" />
            <span className="text-xs text-muted-foreground">
              40 resultados estruturais · filtros do catálogo na etapa seguinte
            </span>
          </div>
        </section>
        <section className="mb-12">
          <SectionHeader eyebrow="Detalhe" title="Composição editorial do recurso" />
          <DetailLayout
            gallery={
              <div
                className="flex aspect-[1.4] items-center justify-center rounded-3xl border border-foreground/10 p-6"
                style={{ backgroundColor: "#D6EBF6" }}
              >
                <img
                  src="/interface-art/resources/REC-01.webp"
                  alt="Prévia reduzida de Cartas de situações"
                  width={640}
                  height={400}
                  className="h-full w-full object-contain"
                />
              </div>
            }
            children={
              <div className="rounded-3xl border border-foreground/10 bg-paper p-6">
                <p className="text-xs font-bold uppercase tracking-wider text-coral-dark">
                  REC-01 · Em revisão
                </p>
                <h3 className="mt-3 font-display text-3xl text-foreground">{resource.name}</h3>
                <p className="mt-3 text-sm text-muted-foreground">
                  {resource.front} · 4–6, 7–9 e 10–12 anos · {resource.format}
                </p>
                <h4 className="mt-7 text-sm font-bold text-foreground">Escolha como utilizar</h4>
                <div className="mt-3 grid gap-2">
                  <div className="grid gap-2">
                    <p className="flex min-h-11 items-center gap-2 rounded-xl border border-foreground/10 px-3 text-sm text-muted-foreground">
                      <ArrowRight className="size-4" aria-hidden="true" />
                      Material para impressão{" "}
                      <span className="ml-auto text-[10px] font-bold uppercase">Em revisão</span>
                    </p>
                    <p className="flex min-h-11 items-center gap-2 rounded-xl border border-foreground/10 px-3 text-sm text-muted-foreground">
                      <ArrowRight className="size-4" aria-hidden="true" />
                      Visualização na tela{" "}
                      <span className="ml-auto text-[10px] font-bold uppercase">Em revisão</span>
                    </p>
                  </div>
                </div>
              </div>
            }
          />
        </section>
        <section className="mb-12">
          <SectionHeader
            eyebrow="Área de trabalho"
            title="Estrutura para uma experiência dedicada"
          />
          <WorkspaceLayout
            toolbar={
              <div className="flex items-center justify-between border-b border-foreground/10 px-4 py-3">
                <span className="text-sm font-bold text-foreground">Material selecionado</span>
                <span className="text-xs text-muted-foreground">Aguardando aprovação</span>
              </div>
            }
          >
            <div className="flex h-full min-h-64 items-center justify-center p-4">
              <EmptyState
                title="Experiência em preparação"
                description="O espaço de uso será definido após a revisão do material e do guia profissional."
              />
            </div>
          </WorkspaceLayout>
        </section>
        <section>
          <SidebarLayout
            sidebar={
              <div className="rounded-3xl border border-foreground/10 bg-paper p-5">
                <h3 className="font-bold text-foreground">Organizar catálogo</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Filtros compactos, combináveis e removíveis.
                </p>
              </div>
            }
          >
            <EmptyState
              title="Nenhum material liberado"
              description="Os recursos seguem em preparação e revisão."
            />
          </SidebarLayout>
        </section>
      </PageContainer>
    </main>
  );
}
