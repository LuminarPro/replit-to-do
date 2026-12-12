import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, Maximize, Minus, Plus, type LucideIcon } from "lucide-react";
import * as pdfjsLib from "pdfjs-dist";
import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist";
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import type { OfficialResourceMetadata } from "@/data/resources";
import { protectedDocumentUrl } from "@/lib/protected-documents";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export function ScreenPresentation({ resource, onBack }: { resource: OfficialResourceMetadata; onBack: () => void }) {
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageCount, setPageCount] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [loading, setLoading] = useState(true);
  const [rendering, setRendering] = useState(false);
  const [error, setError] = useState("");
  const [fullscreen, setFullscreen] = useState(false);
  const viewerRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const currentTask = useRef<RenderTask | null>(null);

  useEffect(() => {
    let disposed = false;
    let loadingTask: ReturnType<typeof pdfjsLib.getDocument> | undefined;
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(protectedDocumentUrl(resource.id, "resource"), {
          credentials: "same-origin",
          cache: "no-store",
        });
        if (!response.ok) throw new Error("Não foi possível abrir o PDF oficial (" + response.status + ").");
        const bytes = new Uint8Array(await response.arrayBuffer());
        loadingTask = pdfjsLib.getDocument({ data: bytes });
        const document = await loadingTask.promise;
        if (disposed) {
          await document.destroy();
          return;
        }
        setPdf(document);
        setPageCount(document.numPages);
        setPageNumber(1);
      } catch (cause) {
        if (!disposed) setError(cause instanceof Error ? cause.message : "Não foi possível abrir o PDF oficial.");
      } finally {
        if (!disposed) setLoading(false);
      }
    };
    void load();
    return () => {
      disposed = true;
      currentTask.current?.cancel();
      if (loadingTask) void loadingTask.destroy();
    };
  }, [resource.id]);

  useEffect(() => {
    const updateFullscreen = () => setFullscreen(document.fullscreenElement === viewerRef.current);
    document.addEventListener("fullscreenchange", updateFullscreen);
    return () => document.removeEventListener("fullscreenchange", updateFullscreen);
  }, []);

  useEffect(() => {
    if (!pdf) return;
    let disposed = false;
    let task: RenderTask | null = null;
    const renderPage = async () => {
      const stage = stageRef.current;
      const canvas = canvasRef.current;
      if (!stage || !canvas || stage.clientWidth < 40) return;
      task?.cancel();
      currentTask.current?.cancel();
      setRendering(true);
      try {
        const page = await pdf.getPage(pageNumber);
        if (disposed) return;
        const baseViewport = page.getViewport({ scale: 1 });
        const fitScale = Math.min((stage.clientWidth - 28) / baseViewport.width, 2);
        const pixelRatio = Math.min(Math.max(window.devicePixelRatio || 1, 1), 2);
        const logicalScale = fitScale * zoom;
        const viewport = page.getViewport({ scale: logicalScale * pixelRatio });
        const context = canvas.getContext("2d");
        if (!context || disposed) return;
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        canvas.style.width = `${viewport.width / pixelRatio}px`;
        canvas.style.height = `${viewport.height / pixelRatio}px`;
        task = page.render({ canvasContext: context, viewport });
        currentTask.current = task;
        await task.promise;
      } catch (cause) {
        if (!(cause instanceof Error) || cause.name !== "RenderingCancelledException") {
          if (!disposed) setError("Não foi possível exibir esta página do PDF.");
        }
      } finally {
        if (!disposed) setRendering(false);
      }
    };
    const observer = new ResizeObserver(() => void renderPage());
    if (stageRef.current) observer.observe(stageRef.current);
    void renderPage();
    return () => {
      disposed = true;
      observer.disconnect();
      task?.cancel();
    };
  }, [pdf, pageNumber, zoom]);

  const changePage = (delta: number) => setPageNumber((current) => Math.min(Math.max(current + delta, 1), pageCount));
  const toggleFullscreen = async () => {
    const element = viewerRef.current;
    if (!element) return;
    try {
      if (document.fullscreenElement === element) await document.exitFullscreen();
      else await element.requestFullscreen();
    } catch {
      setError("O navegador não permitiu abrir a tela cheia.");
    }
  };

  return (
    <main ref={viewerRef} className="min-h-[calc(100dvh-5rem)] bg-background px-4 py-5 text-foreground sm:px-7">
      <div className="mx-auto w-full max-w-6xl">
        <button type="button" onClick={onBack} className="mb-4 inline-flex min-h-10 items-center gap-2 rounded-full border border-foreground/10 bg-paper px-4 text-sm font-semibold hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-coral">
          <ArrowLeft className="size-4" aria-hidden="true" />Voltar ao recurso
        </button>

        <header className="mb-4 rounded-2xl border border-foreground/10 bg-paper p-4 sm:p-5">
          <p className="text-[10px] font-extrabold uppercase tracking-[.15em] text-coral-dark">{resource.id} · Apoio visual na tela</p>
          <h1 className="mt-1 font-display text-2xl font-semibold sm:text-3xl">{resource.name}</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">PDF oficial para a profissional apresentar as imagens e conduzir a atividade. A criança pode apontar ou conversar; esta visualização não registra escolhas.</p>
        </header>

        <section aria-label={`Apresentação do material ${resource.name}`} className="overflow-hidden rounded-2xl border border-foreground/10 bg-paper shadow-[var(--shadow-card)]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-foreground/10 px-3 py-3 sm:px-5">
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setZoom((value) => Math.max(0.7, Number((value - 0.15).toFixed(2))))} disabled={zoom <= 0.7} aria-label="Diminuir ampliação" className="inline-flex size-10 items-center justify-center rounded-full border border-foreground/15 bg-background disabled:opacity-40"><Minus className="size-4" aria-hidden="true" /></button>
              <span className="min-w-12 text-center text-xs font-semibold tabular-nums">{Math.round(zoom * 100)}%</span>
              <button type="button" onClick={() => setZoom((value) => Math.min(2, Number((value + 0.15).toFixed(2))))} disabled={zoom >= 2} aria-label="Aumentar ampliação" className="inline-flex size-10 items-center justify-center rounded-full border border-foreground/15 bg-background disabled:opacity-40"><Plus className="size-4" aria-hidden="true" /></button>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => changePage(-1)} disabled={pageNumber <= 1 || loading} aria-label="Página anterior" className="inline-flex min-h-10 items-center gap-1 rounded-full border border-foreground/15 bg-background px-3 text-xs font-semibold disabled:opacity-40"><ChevronLeft className="size-4" aria-hidden="true" /><span className="hidden sm:inline">Anterior</span></button>
              <span className="min-w-20 text-center text-xs font-semibold tabular-nums" aria-live="polite">{loading ? "Carregando…" : `Página ${pageNumber} de ${pageCount}`}</span>
              <button type="button" onClick={() => changePage(1)} disabled={pageNumber >= pageCount || loading} aria-label="Próxima página" className="inline-flex min-h-10 items-center gap-1 rounded-full border border-foreground/15 bg-background px-3 text-xs font-semibold disabled:opacity-40"><span className="hidden sm:inline">Próxima</span><ChevronRight className="size-4" aria-hidden="true" /></button>
              <button type="button" onClick={() => void toggleFullscreen()} aria-label={fullscreen ? "Sair da tela cheia" : "Abrir em tela cheia"} className="inline-flex min-h-10 items-center gap-2 rounded-full bg-foreground px-4 text-xs font-bold text-background"><Maximize className="size-4" aria-hidden="true" /><span className="hidden sm:inline">{fullscreen ? "Sair da tela cheia" : "Tela cheia"}</span></button>
            </div>
          </div>

          <div ref={stageRef} className="flex min-h-[55vh] max-h-[calc(100dvh-15rem)] justify-center overflow-auto bg-[#eae8e1] p-3 sm:p-6">
            {loading && <p role="status" className="self-center text-sm text-muted-foreground">Abrindo o material oficial…</p>}
            {!loading && error && <p role="alert" className="self-center rounded-xl bg-white px-4 py-3 text-sm text-coral-dark">{error}</p>}
            {!loading && !error && <div className="flex items-start justify-center"><canvas ref={canvasRef} aria-label={`Página ${pageNumber} do material ${resource.name}`} className="block max-w-none bg-white shadow-[0_8px_30px_-12px_rgba(32,56,75,.35)]" />{rendering && <span className="sr-only" role="status">Atualizando página</span>}</div>}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-foreground/10 px-4 py-3 text-[11px] text-muted-foreground sm:px-5">
            <span>Use as setas para avançar pelas páginas; a profissional conduz a atividade.</span>
            <span>As escolhas não são guardadas.</span>
          </div>
        </section>
      </div>
    </main>
  );
}
