import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, Maximize, Minus, Plus } from "lucide-react";
import * as pdfjsLib from "pdfjs-dist";
import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist";
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import type { OfficialResourceMetadata } from "@/data/resources";
import { protectedDocumentUrl } from "@/lib/protected-documents";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

const wheelChoices = [
  { id: "space", label: "Pedir espaço", detail: "Uma pausa, se disponível.", start: 60, end: 120, color: "#94CBB2" },
  { id: "help", label: "Pedir ajuda", detail: "Apoio de alguém escolhido.", start: 0, end: 60, color: "#FFD45E" },
  { id: "continue", label: "Continuar", detail: "Seguir, se ainda fizer sentido.", start: -60, end: 0, color: "#41A1C6" },
  { id: "review", label: "Rever juntos", detail: "Conversar sobre a situação.", start: -120, end: -60, color: "#B9A6D3" },
  { id: "communicate", label: "Comunicar", detail: "Falar, apontar ou desenhar.", start: 180, end: 240, color: "#F68169" },
  { id: "end", label: "Encerrar", detail: "Terminar por agora.", start: 120, end: 180, color: "#FFF9E9" },
] as const;

const thermometerBands = [
  { id: "calm", label: "Bem tranquilo / do meu jeito agora", x: 5.6, y: 23.2, width: 68, height: 10.6, color: "#DDF0DF" },
  { id: "mixed", label: "Um pouco mexido", x: 5.6, y: 35.7, width: 68, height: 10.6, color: "#FFE9A6" },
  { id: "difficult", label: "Está ficando difícil", x: 5.6, y: 48.1, width: 68, height: 10.6, color: "#F9D9D8" },
  { id: "intense", label: "Muito intenso para mim agora", x: 5.6, y: 60.7, width: 68, height: 10.6, color: "#E6DCF2" },
];
const thermometerNoChoice = [
  { id: "not_choose_band", label: "Não quero escolher uma faixa", x: 76.2, y: 49.6, width: 16.9, height: 11.8, color: "#D8ECF5" },
  { id: "not_say", label: "Não sei / não quero dizer", x: 76.2, y: 63.6, width: 16.9, height: 11.8, color: "#DDF0DF" },
];
const thermometerSupports = [
  { id: "listen", label: "Escuta", x: 5.6, y: 82.8 },
  { id: "time", label: "Um tempo", x: 34.2, y: 82.8 },
  { id: "calm_voice", label: "Voz tranquila", x: 62.5, y: 82.8 },
  { id: "option", label: "Uma opção", x: 5.6, y: 87.0 },
  { id: "safe_support", label: "Apoio seguro", x: 34.2, y: 87.0 },
  { id: "another_idea", label: "Outra ideia", x: 62.5, y: 87.0 },
];
const actionChoices = [
  { id: "pause", label: "Pausar", x: 5.6, y: 22.3, width: 88.2, height: 15.1, color: "#F68169" },
  { id: "choose", label: "Escolher", x: 5.6, y: 38.9, width: 88.2, height: 15.1, color: "#FFD45E" },
  { id: "continue_or_end", label: "Seguir ou encerrar", x: 5.6, y: 55.7, width: 88.2, height: 15.1, color: "#94CBB2" },
  { id: "pass", label: "Não responder ou não usar esta folha", x: 5.6, y: 78, width: 88.2, height: 5.6, color: "#D8ECF5" },
];

function wheelSectorPath(start: number, end: number) {
  const cx = 50;
  const cy = 41.5;
  const outerRx = 31.5;
  const outerRy = 22.4;
  const innerRx = 6.5;
  const innerRy = 4.5;
  const point = (angle: number, rx: number, ry: number) => {
    const rad = angle * Math.PI / 180;
    return { x: cx + rx * Math.cos(rad), y: cy + ry * Math.sin(rad) };
  };
  const a = point(start, outerRx, outerRy);
  const b = point(start, innerRx, innerRy);
  const c = point(end, innerRx, innerRy);
  const d = point(end, outerRx, outerRy);
  const large = end - start > 180 ? 1 : 0;
  return "M " + a.x + " " + a.y + " L " + b.x + " " + b.y + " A " + innerRx + " " + innerRy + " 0 " + large + " 1 " + c.x + " " + c.y + " L " + d.x + " " + d.y + " A " + outerRx + " " + outerRy + " 0 " + large + " 0 " + a.x + " " + a.y + " Z";
}

const cardSlots = [
  { id: "space", x: 5.6, y: 68.0 }, { id: "help", x: 35.6, y: 68.0 }, { id: "continue", x: 65.5, y: 68.0 },
  { id: "review", x: 5.6, y: 75.5 }, { id: "communicate", x: 35.6, y: 75.5 }, { id: "end", x: 65.5, y: 75.5 },
];

export function ScreenPresentation({ resource, onBack }: { resource: OfficialResourceMetadata; onBack: () => void }) {
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageCount, setPageCount] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [loading, setLoading] = useState(true);
  const [rendering, setRendering] = useState(false);
  const [error, setError] = useState("");
  const [fullscreen, setFullscreen] = useState(false);
  const [canvasSize, setCanvasSize] = useState<{ width: number; height: number } | null>(null);
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [selectedSupports, setSelectedSupports] = useState<string[]>([]);
  const viewerRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const currentTask = useRef<RenderTask | null>(null);
  const renderQueue = useRef<Promise<void>>(Promise.resolve());
  const isInteractiveWheel = resource.id === "REC-13";
  const isInteractiveSelector = ["REC-10", "REC-13", "REC-27"].includes(resource.id);

  useEffect(() => {
    let disposed = false;
    let loadingTask: ReturnType<typeof pdfjsLib.getDocument> | undefined;
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(protectedDocumentUrl(resource.id, "resource"), { credentials: "same-origin", cache: "no-store" });
        if (!response.ok) throw new Error("Não foi possível abrir o PDF oficial (" + response.status + ").");
        loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(await response.arrayBuffer()) });
        const document = await loadingTask.promise;
        if (disposed) {
          await document.destroy();
          return;
        }
        setPdf(document);
        setPageCount(document.numPages);
        setPageNumber(1);
        setSelectedChoice(null);
        setSelectedSupports([]);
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
    let retrying = false;
    const renderPage = () => {
      const queuedRender = renderQueue.current.catch(() => undefined).then(async () => {
        if (disposed) return;
        const stage = stageRef.current;
        const canvas = canvasRef.current;
        if (!stage || !canvas || stage.clientWidth < 40 || stage.clientHeight < 40) return;

        task?.cancel();
        currentTask.current?.cancel();
        setRendering(true);
        setError("");
        setCanvasSize(null);

        try {
          const page = await pdf.getPage(pageNumber);
          if (disposed) return;

          const baseViewport = page.getViewport({ scale: 1 });
          const style = window.getComputedStyle(stage);
          const horizontalPadding = (Number.parseFloat(style.paddingLeft) || 0) + (Number.parseFloat(style.paddingRight) || 0);
          const verticalPadding = (Number.parseFloat(style.paddingTop) || 0) + (Number.parseFloat(style.paddingBottom) || 0);
          const availableWidth = Math.max(1, stage.clientWidth - horizontalPadding - 2);
          const availableHeight = Math.max(1, stage.clientHeight - verticalPadding - 2);
          const fitScale = Math.min(availableWidth / baseViewport.width, availableHeight / baseViewport.height, 2.3);
          const logicalScale = fitScale * zoom;
          const maxPixels = 14_000_000;
          const requestedRatio = Math.min(Math.max(window.devicePixelRatio || 1, 1), 1.5);
          const ratioLimit = Math.sqrt(maxPixels / (baseViewport.width * baseViewport.height * logicalScale * logicalScale));
          const pixelRatio = Math.min(requestedRatio, ratioLimit);
          const logicalViewport = page.getViewport({ scale: logicalScale });

          const draw = async (ratio: number) => {
            const viewport = page.getViewport({ scale: logicalScale * ratio });
            const context = canvas.getContext("2d");
            if (!context || disposed) return;
            canvas.width = Math.ceil(viewport.width);
            canvas.height = Math.ceil(viewport.height);
            canvas.style.width = logicalViewport.width + "px";
            canvas.style.height = logicalViewport.height + "px";
            task = page.render({ canvasContext: context, viewport });
            currentTask.current = task;
            await task.promise;
          };

          try {
            await draw(pixelRatio);
          } catch (firstError) {
            if (disposed || (firstError instanceof Error && firstError.name === "RenderingCancelledException")) throw firstError;
            retrying = true;
            await draw(Math.max(0.65, pixelRatio * 0.55));
          }

          if (!disposed) setCanvasSize({ width: logicalViewport.width, height: logicalViewport.height });
        } catch (cause) {
          if (!disposed && (!(cause instanceof Error) || cause.name !== "RenderingCancelledException")) {
            setError(retrying ? "Não foi possível renderizar esta página. Tente reduzir a ampliação." : "Não foi possível exibir esta página do PDF.");
          }
        } finally {
          if (!disposed) setRendering(false);
        }
      });
      renderQueue.current = queuedRender;
      void queuedRender;
    };
    const observer = new ResizeObserver(() => renderPage());
    if (stageRef.current) observer.observe(stageRef.current);
    void renderPage();
    return () => {
      disposed = true;
      observer.disconnect();
      task?.cancel();
    };
  }, [pdf, pageNumber, zoom]);

  const changePage = (delta: number) => {
    setSelectedChoice(null);
    setPageNumber((current) => Math.min(Math.max(current + delta, 1), pageCount));
  };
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
  const selectChoice = (id: string) => setSelectedChoice(id);
  const toggleSupport = (id: string) => setSelectedSupports((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]);
  const clearSelections = () => { setSelectedChoice(null); setSelectedSupports([]); };
  const onChoiceKey = (event: KeyboardEvent<SVGPathElement | SVGRectElement>, id: string) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      selectChoice(id);
    }
  };
  const choiceLabel = (id: string) => wheelChoices.find((choice) => choice.id === id)?.label
    ?? thermometerBands.find((choice) => choice.id === id)?.label
    ?? thermometerNoChoice.find((choice) => choice.id === id)?.label
    ?? actionChoices.find((choice) => choice.id === id)?.label
    ?? "Possibilidade";

  return (
    <main ref={viewerRef} className="min-h-[calc(100dvh-5rem)] bg-background px-4 py-5 text-foreground sm:px-7">
      <div className="mx-auto w-full max-w-6xl">
        <button type="button" onClick={onBack} className="mb-4 inline-flex min-h-10 items-center gap-2 rounded-full border border-foreground/10 bg-paper px-4 text-sm font-semibold hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-coral">
          <ArrowLeft className="size-4" aria-hidden="true" />Voltar ao recurso
        </button>
        <header className="mb-4 rounded-2xl border border-foreground/10 bg-paper p-4 sm:p-5">
          <p className="text-[10px] font-extrabold uppercase tracking-[.15em] text-coral-dark">{resource.id} · {isInteractiveSelector ? (resource.id === "REC-13" ? "Roda interativa na tela" : "Escolha interativa na tela") : "Apoio visual na tela"}</p>
          <h1 className="mt-1 font-display text-2xl font-semibold sm:text-3xl">{resource.name}</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{isInteractiveWheel ? "Selecione uma possibilidade diretamente na roda ou em um dos cartões. A profissional confirma se a opção está disponível. A criança também pode mudar de ideia ou passar." : resource.id === "REC-10" ? "A criança pode indicar uma faixa se quiser e selecionar formas de apoio. As faixas são exemplos, não uma avaliação; também é possível não responder." : resource.id === "REC-27" ? "Clique em pausar, escolher ou seguir/encerrar. A cor organiza alternativas; não indica nível, nota ou resposta certa. Também é possível passar." : "PDF oficial para a profissional apresentar as imagens e conduzir a atividade. A criança pode apontar ou conversar; esta visualização não registra escolhas."}</p>
        </header>
        <section aria-label={"Apresentação do material " + resource.name} className="overflow-hidden rounded-2xl border border-foreground/10 bg-paper shadow-[var(--shadow-card)]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-foreground/10 px-3 py-3 sm:px-5">
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setZoom((value) => Math.max(0.7, Number((value - 0.15).toFixed(2))))} disabled={zoom <= 0.7} aria-label="Diminuir ampliação" className="inline-flex size-10 items-center justify-center rounded-full border border-foreground/15 bg-background disabled:opacity-40"><Minus className="size-4" aria-hidden="true" /></button>
              <span className="min-w-12 text-center text-xs font-semibold tabular-nums">{Math.round(zoom * 100)}%</span>
              <button type="button" onClick={() => setZoom((value) => Math.min(2, Number((value + 0.15).toFixed(2))))} disabled={zoom >= 2} aria-label="Aumentar ampliação" className="inline-flex size-10 items-center justify-center rounded-full border border-foreground/15 bg-background disabled:opacity-40"><Plus className="size-4" aria-hidden="true" /></button>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => changePage(-1)} disabled={pageNumber <= 1 || loading} aria-label="Página anterior" className="inline-flex min-h-10 items-center gap-1 rounded-full border border-foreground/15 bg-background px-3 text-xs font-semibold disabled:opacity-40"><ChevronLeft className="size-4" aria-hidden="true" /><span className="hidden sm:inline">Anterior</span></button>
              <span className="min-w-20 text-center text-xs font-semibold tabular-nums" aria-live="polite">{loading ? "Carregando…" : "Página " + pageNumber + " de " + pageCount}</span>
              <button type="button" onClick={() => changePage(1)} disabled={pageNumber >= pageCount || loading} aria-label="Próxima página" className="inline-flex min-h-10 items-center gap-1 rounded-full border border-foreground/15 bg-background px-3 text-xs font-semibold disabled:opacity-40"><span className="hidden sm:inline">Próxima</span><ChevronRight className="size-4" aria-hidden="true" /></button>
              <button type="button" onClick={() => void toggleFullscreen()} aria-label={fullscreen ? "Sair da tela cheia" : "Abrir em tela cheia"} className="inline-flex min-h-10 items-center gap-2 rounded-full bg-foreground px-4 text-xs font-bold text-background"><Maximize className="size-4" aria-hidden="true" /><span className="hidden sm:inline">{fullscreen ? "Sair da tela cheia" : "Tela cheia"}</span></button>
            </div>
          </div>
          <div ref={stageRef} className="flex min-h-[55vh] max-h-[calc(100dvh-15rem)] justify-center overflow-hidden bg-[#eae8e1] p-3 sm:p-6">
            {loading && <p role="status" className="self-center text-sm text-muted-foreground">Abrindo o material oficial…</p>}
            {!loading && error && <p role="alert" className="self-center rounded-xl bg-white px-4 py-3 text-sm text-coral-dark">{error}</p>}
            {!loading && !error && (
              <div className="relative shrink-0 self-start bg-white shadow-[0_8px_30px_-12px_rgba(32,56,75,.35)]" style={canvasSize ? { width: canvasSize.width, height: canvasSize.height } : undefined}>
                <canvas ref={canvasRef} aria-label={"Página " + pageNumber + " do material " + resource.name} className="block max-w-none" />
                {isInteractiveSelector && canvasSize && pageNumber === 1 && (
                  <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-label={resource.id === "REC-13" ? "Escolha uma possibilidade na roda ou nos cartões" : resource.id === "REC-10" ? "Selecione uma faixa ou formas de apoio opcionais" : "Selecione uma ação ou passe"}>
                    {resource.id === "REC-13" && wheelChoices.map((choice) => {
                      const selected = selectedChoice === choice.id;
                      return <path key={choice.id} d={wheelSectorPath(choice.start, choice.end)} role="button" tabIndex={0} aria-label={choice.label + ". " + choice.detail} aria-pressed={selected} onClick={() => selectChoice(choice.id)} onKeyDown={(event) => onChoiceKey(event, choice.id)} fill={selected ? choice.color : "transparent"} fillOpacity={selected ? 0.38 : 0.001} stroke={selected ? "#17364e" : "transparent"} strokeWidth="0.38" className="cursor-pointer focus:outline-none" />;
                    })}
                    {resource.id === "REC-10" && thermometerBands.map((choice) => {
                      const selected = selectedChoice === choice.id;
                      return <rect key={choice.id} x={choice.x} y={choice.y} width={choice.width} height={choice.height} role="button" tabIndex={0} aria-label={choice.label} aria-pressed={selected} onClick={() => selectChoice(choice.id)} onKeyDown={(event) => onChoiceKey(event, choice.id)} fill={selected ? choice.color : "transparent"} fillOpacity={selected ? 0.34 : 0.001} stroke={selected ? "#17364e" : "transparent"} strokeWidth="0.45" className="cursor-pointer focus:outline-none focus-visible:stroke-foreground" />;
                    })}
                    {resource.id === "REC-10" && thermometerNoChoice.map((choice) => {
                      const selected = selectedChoice === choice.id;
                      return <rect key={choice.id} x={choice.x} y={choice.y} width={choice.width} height={choice.height} role="button" tabIndex={0} aria-label={choice.label} aria-pressed={selected} onClick={() => selectChoice(choice.id)} onKeyDown={(event) => onChoiceKey(event, choice.id)} fill={selected ? choice.color : "transparent"} fillOpacity={selected ? 0.36 : 0.001} stroke={selected ? "#17364e" : "transparent"} strokeWidth="0.45" className="cursor-pointer focus:outline-none focus-visible:stroke-foreground" />;
                    })}
                    {resource.id === "REC-10" && thermometerSupports.map((choice) => {
                      const selected = selectedSupports.includes(choice.id);
                      return <rect key={choice.id} x={choice.x} y={choice.y} width="27.6" height="3.1" role="button" tabIndex={0} aria-label={"Selecionar apoio: " + choice.label} aria-pressed={selected} onClick={() => toggleSupport(choice.id)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); toggleSupport(choice.id); } }} fill={selected ? "#B9A6D3" : "transparent"} fillOpacity={selected ? 0.38 : 0.001} stroke={selected ? "#17364e" : "transparent"} strokeWidth="0.4" className="cursor-pointer focus:outline-none focus-visible:stroke-foreground" />;
                    })}
                    {resource.id === "REC-27" && actionChoices.map((choice) => {
                      const selected = selectedChoice === choice.id;
                      return <rect key={choice.id} x={choice.x} y={choice.y} width={choice.width} height={choice.height} rx="0.5" role="button" tabIndex={0} aria-label={choice.label} aria-pressed={selected} onClick={() => selectChoice(choice.id)} onKeyDown={(event) => onChoiceKey(event, choice.id)} fill={selected ? choice.color : "transparent"} fillOpacity={selected ? 0.36 : 0.001} stroke={selected ? "#17364e" : "transparent"} strokeWidth="0.45" className="cursor-pointer focus:outline-none focus-visible:stroke-foreground" />;
                    })}
                    {resource.id === "REC-13" && cardSlots.map((slot) => {
                      const selected = selectedChoice === slot.id;
                      const choice = wheelChoices.find((item) => item.id === slot.id)!;
                      return <rect key={slot.id} x={slot.x} y={slot.y} width="28.8" height="6.6" rx="0.5" role="button" tabIndex={0} aria-label={"Selecionar " + choice.label} aria-pressed={selected} onClick={() => selectChoice(slot.id)} onKeyDown={(event) => onChoiceKey(event, slot.id)} fill={selected ? choice.color : "transparent"} fillOpacity={selected ? 0.38 : 0.001} stroke={selected ? "#17364e" : "transparent"} strokeWidth="0.38" className="cursor-pointer focus:outline-none" />;
                    })}
                    {isInteractiveWheel && <circle cx="50" cy="41.5" r="5.7" role="button" tabIndex={0} aria-label="Passar sem escolher" onClick={clearSelections} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); clearSelections(); } }} fill="transparent" className="cursor-pointer focus:outline-none focus-visible:stroke-foreground" />}
                  </svg>
                )}
              </div>
            )}
            {rendering && !loading && <span className="sr-only" role="status">Atualizando página</span>}
          </div>
          {isInteractiveSelector && (
            <div className="border-t border-foreground/10 bg-paper px-4 py-3 text-center" aria-live="polite">
              {selectedChoice || selectedSupports.length > 0 ? (
                <p className="text-sm font-semibold text-foreground">
                  {selectedChoice ? choiceLabel(selectedChoice) + " selecionado(a)." : ""}
                  {selectedSupports.length > 0 ? " Apoios: " + selectedSupports.map((id) => thermometerSupports.find((item) => item.id === id)?.label).filter(Boolean).join(", ") + "." : ""}
                  {" "}Seleção temporária; nada fica registrado.
                </p>
              ) : (
                <p className="text-sm text-muted-foreground">{resource.id === "REC-13" ? "Toque ou clique em uma opção. O centro da roda permite passar sem escolher." : resource.id === "REC-10" ? "A faixa e os apoios são opcionais. É possível escolher vários apoios ou não marcar nada." : "Escolha uma alternativa disponível ou passe sem selecionar."}</p>
              )}
              <button type="button" onClick={clearSelections} className="mt-2 min-h-9 rounded-full border border-foreground/15 px-4 text-xs font-semibold hover:bg-white">Passar / limpar seleção</button>
            </div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-foreground/10 px-4 py-3 text-[11px] text-muted-foreground sm:px-5">
            <span>{isInteractiveSelector ? "A escolha não é guardada; confirme se as opções fazem sentido no momento." : "Use as setas para avançar pelas páginas; a profissional conduz a atividade."}</span>
            <span>As escolhas não são guardadas.</span>
          </div>
        </section>
      </div>
    </main>
  );
}
