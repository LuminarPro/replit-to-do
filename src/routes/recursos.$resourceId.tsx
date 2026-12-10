import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight, BookOpen, ShieldCheck } from "lucide-react";
import { DetailLayout } from "@/components/layout-primitives";
import { StatusBadge } from "@/components/status-badge";
import { officialResources } from "@/data/resources";
import { fronts } from "@/data/toolbox";

export const Route = createFileRoute("/recursos/$resourceId")({ component: ResourceDetailPage });

function ResourceDetailPage() {
  const { resourceId } = Route.useParams();
  const resource = officialResources.find((item) => item.id.toLocaleLowerCase() === resourceId.toLocaleLowerCase());
  if (!resource) return <main className="mx-auto max-w-3xl px-5 py-16 text-center"><h1 className="font-display text-3xl">Recurso não encontrado</h1><Link to="/recursos" className="mt-5 inline-flex text-sm font-bold text-coral-dark">Voltar ao catálogo</Link></main>;

  const front = fronts.find((item) => item.name === resource.front);
  const ages = resource.adaptationBands.map((age) => age + " anos").join(" · ");

  return <main className="mx-auto w-full max-w-[var(--content-max)] px-[var(--space-page)] py-7 sm:py-10">
    <Link to="/recursos" className="mb-5 inline-flex min-h-9 items-center gap-2 text-xs font-bold text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" aria-hidden="true" />Recursos</Link>
    <DetailLayout gallery={<div className="rounded-[var(--radius-card)] border border-foreground/10 p-4 sm:p-6" style={{ backgroundColor: front?.hex }}><img src={"/interface-art/resources/" + resource.id + ".webp"} alt={"Prévia reduzida de " + resource.name} width={480} height={304} className="mx-auto aspect-[1.58] w-full max-w-3xl rounded-2xl object-cover" /><p className="mt-3 text-center text-[11px] text-foreground/70">Composição visual reduzida a partir do material oficial.</p></div>}>
      <div className="rounded-[var(--radius-card)] border border-foreground/10 bg-paper p-5 sm:p-7">
        <div className="flex flex-wrap items-center gap-2"><span className="text-[10px] font-extrabold uppercase tracking-[.14em] text-coral-dark">{resource.id}</span><StatusBadge>{resource.format}</StatusBadge></div>
        <h1 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-[-.035em] text-foreground sm:text-4xl">{resource.name}</h1>
        <p className="mt-3 text-sm text-muted-foreground">{resource.front} · {ages}</p>
        <section className="mt-6 border-t border-foreground/10 pt-5"><h2 className="text-xs font-extrabold uppercase tracking-[.12em] text-muted-foreground">Objetivo descrito no catálogo</h2><p className="mt-2 text-sm leading-6 text-foreground">{resource.objective}</p></section>
        <section className="mt-5 border-t border-foreground/10 pt-5"><h2 className="text-xs font-extrabold uppercase tracking-[.12em] text-muted-foreground">Contexto de uso descrito no catálogo</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">{resource.situations}</p></section>
        <section className="mt-6 rounded-2xl border border-foreground/10 bg-background p-4"><h2 className="font-display text-xl text-foreground">Escolha como utilizar</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">O arquivo integral ainda não está disponível nesta biblioteca. Esta tela apresenta somente os metadados oficiais e uma prévia reduzida.</p><div className="mt-4 flex flex-wrap gap-2"><span className="inline-flex min-h-9 items-center gap-2 rounded-full border border-foreground/15 bg-paper px-3 text-xs font-semibold text-muted-foreground"><ShieldCheck className="size-4" aria-hidden="true"/>Material para impressão · acesso protegido pendente</span><span className="inline-flex min-h-9 items-center gap-2 rounded-full border border-foreground/15 bg-paper px-3 text-xs font-semibold text-muted-foreground"><BookOpen className="size-4" aria-hidden="true"/>Guia profissional · acesso protegido pendente</span></div></section>
        <Link to="/recursos" className="mt-5 inline-flex min-h-10 items-center gap-2 text-xs font-bold text-coral-dark">Voltar ao catálogo<ArrowUpRight className="size-4" aria-hidden="true"/></Link>
      </div>
    </DetailLayout>
  </main>;
}
