import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import * as pdfjsLib from "pdfjs-dist";
import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist";
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import type { OfficialResourceMetadata } from "@/data/resources";
import { protectedDocumentUrl } from "@/lib/protected-documents";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

// The approved decks place four printable cards on each portrait sheet.
// These crop boxes preserve the original card artwork and wording.
const cardBoxes = [
  { x: 0.056, y: 0.122, width: 0.438, height: 0.394 },
  { x: 0.507, y: 0.122, width: 0.438, height: 0.394 },
  { x: 0.056, y: 0.526, width: 0.438, height: 0.394 },
  { x: 0.507, y: 0.526, width: 0.438, height: 0.394 },
];

export function DigitalDeck({ resource, onBack }: { resource: OfficialResourceMetadata; onBack: () => void }) {
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [cards, setCards] = useState<string[]>([]);
  const [selectedCard, setSelectedCard] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [rendering, setRendering] = useState(false);
  const [error, setError] = useState("");
  const currentRender = useRef<RenderTask | null>(null);

  useEffect(() => {
    let disposed = false;
    let loadingTask: ReturnType<typeof pdfjsLib.getDocument> | undefined;

    const loadPdf = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(protectedDocumentUrl(resource.id, "resource"), {
          credentials: "same-origin",
          cache: "no-store",
        });
        if (!response.ok) throw new Error("Não foi possível abrir o baralho oficial (" + response.status + ").");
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
        if (!disposed) setError(cause instanceof Error ? cause.message : "Não foi possível abrir o baralho oficial.");
      } finally {
        if (!disposed) setLoading(false);
      }
    };

    void loadPdf();
    return () => {
      disposed = true;
      currentRender.current?.cancel();
      if (loadingTask) void loadingTask.destroy();
    };
  }, [resource.id]);

  useEffect(() => {
    if (!pdf) return;
    let disposed = false;
    let task: RenderTask | null = null;

    const renderCards = async () => {
      setRendering(true);
      setCards([]);
      try {
        const page = await pdf.getPage(pageNumber);
        if (disposed) return;
        const baseViewport = page.getViewport({ scale: 1 });
        const pixelRatio = Math.min(Math.max(window.devicePixelRatio || 1, 1), 2);
        const viewport = page.getViewport({ scale: 1.55 * pixelRatio });
        const pageCanvas = document.createElement("canvas");
        pageCanvas.width = Math.ceil(viewport.width);
        pageCanvas.height = Math.ceil(viewport.height);
        const context = pageCanvas.getContext("2d");
        if (!context) throw new Error("O navegador não conseguiu preparar as cartas.");
        task = page.render({ canvasContext: context, viewport });
        currentRender.current = task;
        await task.promise;
        if (disposed) return;

        const crops = cardBoxes.map((box) => {
          const x = Math.round(box.x * pageCanvas.width);
          const y = Math.round(box.y * pageCanvas.height);
          const width = Math.min(Math.round(box.width * pageCanvas.width), pageCanvas.width - x);
          const height = Math.min(Math.round(box.height * pageCanvas.height), pageCanvas.height - y);
          const cardCanvas = document.createElement("canvas");
          cardCanvas.width = width;
          cardCanvas.height = height;
          const cardContext = cardCanvas.getContext("2d");
          if (!cardContext) throw new Error("O navegador não conseguiu preparar uma carta.");
          cardContext.drawImage(pageCanvas, x, y, width, height, 0, 0, width, height);
          return cardCanvas.toDataURL("image/webp", 0.92);
        });
        pageCanvas.width = 0;
        pageCanvas.height = 0;
        if (!disposed) setCards(crops);
        void baseViewport;
      } catch (cause) {
        if (!disposed && (!(cause instanceof Error) || cause.name !== "RenderingCancelledException")) {
          setError(cause instanceof Error ? cause.message : "Não foi possível exibir esta página do baralho.");
        }
      } finally {
        if (!disposed) setRendering(false);
      }
    };

    void renderCards();
    return () => {
      disposed = true;
      task?.cancel();
    };
  }, [pdf, pageNumber]);

  const changePage = (delta: number) => {
    setSelectedCard(null);
    setPageNumber((current) => Math.min(Math.max(current + delta, 1), pageCount));
  };

  const exitDeck = () => {
    setSelectedCard(null);
    onBack();
  };

  return (
    <main className="min-h-[calc(100dvh-5rem)] bg-background px-4 py-5 text-foreground sm:px-7">
      <div className="mx-auto w-full max-w-5xl">
        <button type="button" onClick={exitDeck} className="mb-4 inline-flex min-h-10 items-center gap-2 rounded-full border border-foreground/10 bg-paper px-4 text-sm font-semibold hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-coral">
          <ArrowLeft className="size-4" aria-hidden="true" />Voltar ao recurso
        </button>

        <header className="mb-4 rounded-2xl border border-foreground/10 bg-paper p-4 sm:p-5">
          <p className="text-[10px] font-extrabold uppercase tracking-[.15em] text-coral-dark">{resource.id} · Baralho digital</p>
          <h1 className="mt-1 font-display text-2xl font-semibold sm:text-3xl">{resource.name}</h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">Cartas oficiais apresentadas na tela. A criança pode escolher, apontar, conversar, pedir outra opção ou passar. Nenhuma escolha fica registrada.</p>
        </header>

        {error ? (
          <div role="alert" className="rounded-2xl border border-red-900/15 bg-red-50 p-5 text-sm text-red-900">
            <p>{error}</p>
            <button type="button" onClick={exitDeck} className="mt-3 rounded-full border border-red-900/20 px-4 py-2 font-semibold">Voltar ao recurso</button>
          </div>
        ) : loading ? (
          <div role="status" className="rounded-2xl border border-foreground/10 bg-paper p-8 text-center text-sm text-muted-foreground">Abrindo o baralho oficial…</div>
        ) : selectedCard !== null ? (
          <section aria-label="Carta em destaque" className="rounded-2xl border border-foreground/10 bg-paper p-4 shadow-[var(--shadow-card)] sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-muted-foreground">Carta {selectedCard + 1} · página {pageNumber} de {pageCount}</p>
              <button type="button" onClick={() => setSelectedCard(null)} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-foreground/15 bg-background px-4 text-xs font-semibold hover:bg-white"><RotateCcw className="size-4" aria-hidden="true" />Voltar às cartas</button>
            </div>
            <div className="flex min-h-[45vh] items-center justify-center rounded-xl bg-white p-3 sm:p-6">
              {cards[selectedCard] && <img src={cards[selectedCard]} alt={"Carta " + (selectedCard + 1) + " de " + resource.name} className="max-h-[70vh] w-full max-w-2xl object-contain" />}
            </div>
            <p className="mt-4 text-center text-xs leading-5 text-muted-foreground">Use esta carta para conversar ou apontar. A criança pode mudar de ideia ou passar sem escolher.</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <button type="button" onClick={() => setSelectedCard(null)} className="min-h-10 rounded-full bg-foreground px-4 text-xs font-bold text-background">Escolher outra carta</button>
              <button type="button" onClick={exitDeck} className="min-h-10 rounded-full border border-foreground/15 px-4 text-xs font-bold">Passar / encerrar</button>
            </div>
          </section>
        ) : (
          <section aria-label={"Cartas do baralho " + resource.name} className="rounded-2xl border border-foreground/10 bg-paper p-4 shadow-[var(--shadow-card)] sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-semibold text-foreground">Escolha uma carta para ampliar</p>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => changePage(-1)} disabled={pageNumber <= 1 || rendering} aria-label="Página anterior" className="inline-flex size-10 items-center justify-center rounded-full border border-foreground/15 bg-background disabled:opacity-40"><ChevronLeft className="size-4" aria-hidden="true" /></button>
                <span className="min-w-24 text-center text-xs font-semibold tabular-nums" aria-live="polite">Página {pageNumber} de {pageCount}</span>
                <button type="button" onClick={() => changePage(1)} disabled={pageNumber >= pageCount || rendering} aria-label="Próxima página" className="inline-flex size-10 items-center justify-center rounded-full border border-foreground/15 bg-background disabled:opacity-40"><ChevronRight className="size-4" aria-hidden="true" /></button>
              </div>
            </div>
            {rendering || cards.length === 0 ? (
              <div role="status" className="grid min-h-72 place-items-center rounded-xl bg-white text-sm text-muted-foreground">Preparando as cartas desta página…</div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {cards.map((src, index) => (
                  <button key={index} type="button" onClick={() => setSelectedCard(index)} className="group overflow-hidden rounded-xl border border-foreground/15 bg-white p-2 text-left transition hover:border-[#285D5A] hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral">
                    <img src={src} alt={"Selecionar carta " + (index + 1) + " do baralho " + resource.name} className="h-64 w-full object-contain sm:h-72" />
                    <span className="block border-t border-foreground/10 px-2 py-2 text-center text-xs font-bold text-foreground group-hover:text-[#285D5A]">Ampliar carta {index + 1}</span>
                  </button>
                ))}
              </div>
            )}
            <p className="mt-4 text-center text-xs leading-5 text-muted-foreground">A criança pode apontar para uma carta, escolher outra forma de responder ou passar. A seleção é temporária e não é salva.</p>
          </section>
        )}
      </div>
    </main>
  );
}
