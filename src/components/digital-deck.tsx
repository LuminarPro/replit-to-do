import { useEffect, useRef, useState } from "react";
import { ArrowLeft, RotateCcw } from "lucide-react";
import * as pdfjsLib from "pdfjs-dist";
import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist";
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import type { OfficialResourceMetadata } from "@/data/resources";
import { protectedDocumentUrl } from "@/lib/protected-documents";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

// Every crop is taken directly from the official printable sheet.
const cardBoxes = [
  { x: 0.056, y: 0.122, width: 0.438, height: 0.394 },
  { x: 0.507, y: 0.122, width: 0.438, height: 0.394 },
  { x: 0.056, y: 0.526, width: 0.438, height: 0.394 },
  { x: 0.507, y: 0.526, width: 0.438, height: 0.394 },
];

type DeckCard = { page: number; cardOnPage: number; index: number; thumbnail: string };
type SelectedCard = { page: number; cardOnPage: number; index: number };

export function DigitalDeck({ resource, onBack }: { resource: OfficialResourceMetadata; onBack: () => void }) {
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
  const [cards, setCards] = useState<DeckCard[]>([]);
  const [selectedCard, setSelectedCard] = useState<SelectedCard | null>(null);
  const [selectedImage, setSelectedImage] = useState("");
  const [loadingPdf, setLoadingPdf] = useState(true);
  const [preparing, setPreparing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [renderingSelected, setRenderingSelected] = useState(false);
  const [error, setError] = useState("");
  const currentRender = useRef<RenderTask | null>(null);

  useEffect(() => {
    let disposed = false;
    let loadingTask: ReturnType<typeof pdfjsLib.getDocument> | undefined;
    const loadPdf = async () => {
      setLoadingPdf(true);
      setError("");
      try {
        const response = await fetch(protectedDocumentUrl(resource.id, "resource"), { credentials: "same-origin", cache: "no-store" });
        if (!response.ok) throw new Error("Não foi possível abrir o baralho oficial (" + response.status + ").");
        loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(await response.arrayBuffer()) });
        const document = await loadingTask.promise;
        if (disposed) {
          return;
        }
        setPdf(document);
      } catch (cause) {
        if (!disposed) setError(cause instanceof Error ? cause.message : "Não foi possível abrir o baralho oficial.");
      } finally {
        if (!disposed) setLoadingPdf(false);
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
    const prepareDeck = async () => {
      setPreparing(true);
      setProgress(0);
      setCards([]);
      setError("");
      const nextCards: DeckCard[] = [];
      try {
        for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
          if (disposed) return;
          const page = await pdf.getPage(pageNumber);
          const baseViewport = page.getViewport({ scale: 1 });
          const thumbScale = Math.min(1.6, Math.max(1.25, 1100 / baseViewport.width));
          const viewport = page.getViewport({ scale: thumbScale });
          const pageCanvas = document.createElement("canvas");
          pageCanvas.width = Math.ceil(viewport.width);
          pageCanvas.height = Math.ceil(viewport.height);
          const context = pageCanvas.getContext("2d");
          if (!context) throw new Error("O navegador não conseguiu preparar as cartas.");
          task = page.render({ canvas: pageCanvas, canvasContext: context, viewport });
          currentRender.current = task;
          await task.promise;
          if (disposed) return;
          for (let cardOnPage = 0; cardOnPage < cardBoxes.length; cardOnPage += 1) {
            const box = cardBoxes[cardOnPage];
            if (!box) continue;
            const x = Math.round(box.x * pageCanvas.width);
            const y = Math.round(box.y * pageCanvas.height);
            const width = Math.min(Math.round(box.width * pageCanvas.width), pageCanvas.width - x);
            const height = Math.min(Math.round(box.height * pageCanvas.height), pageCanvas.height - y);
            const crop = document.createElement("canvas");
            crop.width = width;
            crop.height = height;
            const cropContext = crop.getContext("2d");
            if (!cropContext) throw new Error("O navegador não conseguiu preparar uma carta.");
            cropContext.drawImage(pageCanvas, x, y, width, height, 0, 0, width, height);
            nextCards.push({
              page: pageNumber,
              cardOnPage,
              index: nextCards.length,
              thumbnail: crop.toDataURL("image/webp", 0.9),
            });
            crop.width = 0;
            crop.height = 0;
          }
          pageCanvas.width = 0;
          pageCanvas.height = 0;
          setProgress(pageNumber);
        }
        if (!disposed) setCards(nextCards);
      } catch (cause) {
        if (!disposed && (!(cause instanceof Error) || cause.name !== "RenderingCancelledException")) {
          setError(cause instanceof Error ? cause.message : "Não foi possível exibir o baralho oficial.");
        }
      } finally {
        if (!disposed) setPreparing(false);
      }
    };
    void prepareDeck();
    return () => {
      disposed = true;
      task?.cancel();
    };
  }, [pdf]);

  useEffect(() => {
    if (!pdf || !selectedCard) {
      setSelectedImage("");
      return;
    }
    let disposed = false;
    let task: RenderTask | null = null;
    const renderSelected = async () => {
      setRenderingSelected(true);
      setSelectedImage("");
      try {
        const page = await pdf.getPage(selectedCard.page);
        const baseViewport = page.getViewport({ scale: 1 });
        const scale = Math.min(4.5, Math.max(2.4, 1650 / baseViewport.width));
        const viewport = page.getViewport({ scale });
        const pageCanvas = document.createElement("canvas");
        pageCanvas.width = Math.ceil(viewport.width);
        pageCanvas.height = Math.ceil(viewport.height);
        const context = pageCanvas.getContext("2d");
        if (!context) throw new Error("O navegador não conseguiu ampliar esta carta.");
        task = page.render({ canvas: pageCanvas, canvasContext: context, viewport });
        currentRender.current = task;
        await task.promise;
        if (disposed) return;
        const box = cardBoxes[selectedCard.cardOnPage];
        if (!box) throw new Error("Não foi possível localizar esta carta no baralho oficial.");
        const x = Math.round(box.x * pageCanvas.width);
        const y = Math.round(box.y * pageCanvas.height);
        const width = Math.min(Math.round(box.width * pageCanvas.width), pageCanvas.width - x);
        const height = Math.min(Math.round(box.height * pageCanvas.height), pageCanvas.height - y);
        const crop = document.createElement("canvas");
        crop.width = width;
        crop.height = height;
        const cropContext = crop.getContext("2d");
        if (!cropContext) throw new Error("O navegador não conseguiu ampliar esta carta.");
        cropContext.drawImage(pageCanvas, x, y, width, height, 0, 0, width, height);
        if (!disposed) setSelectedImage(crop.toDataURL("image/png"));
        crop.width = 0;
        crop.height = 0;
        pageCanvas.width = 0;
        pageCanvas.height = 0;
      } catch (cause) {
        if (!disposed && (!(cause instanceof Error) || cause.name !== "RenderingCancelledException")) {
          setError(cause instanceof Error ? cause.message : "Não foi possível ampliar esta carta.");
        }
      } finally {
        if (!disposed) setRenderingSelected(false);
      }
    };
    void renderSelected();
    return () => {
      disposed = true;
      task?.cancel();
    };
  }, [pdf, selectedCard]);

  const exitDeck = () => {
    setSelectedCard(null);
    setSelectedImage("");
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
          <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">Todas as cartas oficiais aparecem nesta página. Toque em uma para vê-la ampliada em alta resolução. A seleção é temporária e não fica registrada.</p>
        </header>
        {error ? (
          <div role="alert" className="rounded-2xl border border-red-900/15 bg-red-50 p-5 text-sm text-red-900">
            <p>{error}</p>
            <button type="button" onClick={exitDeck} className="mt-3 rounded-full border border-red-900/20 px-4 py-2 font-semibold">Voltar ao recurso</button>
          </div>
        ) : loadingPdf ? (
          <div role="status" className="rounded-2xl border border-foreground/10 bg-paper p-8 text-center text-sm text-muted-foreground">Abrindo o baralho oficial…</div>
        ) : selectedCard ? (
          <section aria-label="Carta em destaque" className="rounded-2xl border border-foreground/10 bg-paper p-4 shadow-[var(--shadow-card)] sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-muted-foreground">Carta {selectedCard.index + 1} · página {selectedCard.page}</p>
              <button type="button" onClick={() => { setSelectedCard(null); setSelectedImage(""); }} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-foreground/15 bg-background px-4 text-xs font-semibold hover:bg-white"><RotateCcw className="size-4" aria-hidden="true" />Voltar às cartas</button>
            </div>
            <div className="flex min-h-[45vh] items-center justify-center rounded-xl bg-white p-3 sm:p-6">
              {renderingSelected || !selectedImage ? <p role="status" className="text-sm text-muted-foreground">Ampliando a carta oficial…</p> : <img src={selectedImage} alt={"Carta " + (selectedCard.index + 1) + " de " + resource.name} className="max-h-[78vh] w-full max-w-3xl object-contain" />}
            </div>
            <p className="mt-4 text-center text-xs leading-5 text-muted-foreground">Use esta carta para conversar ou apontar. A criança pode mudar de ideia ou passar sem escolher.</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <button type="button" onClick={() => { setSelectedCard(null); setSelectedImage(""); }} className="min-h-10 rounded-full bg-foreground px-4 text-xs font-bold text-background">Escolher outra carta</button>
              <button type="button" onClick={exitDeck} className="min-h-10 rounded-full border border-foreground/15 px-4 text-xs font-bold">Passar / encerrar</button>
            </div>
          </section>
        ) : (
          <section aria-label={"Cartas do baralho " + resource.name} className="rounded-2xl border border-foreground/10 bg-paper p-4 shadow-[var(--shadow-card)] sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-semibold text-foreground">{cards.length} cartas disponíveis</p>
              <p className="text-xs text-muted-foreground">Escolha uma carta para ampliar</p>
            </div>
            {preparing ? (
              <div role="status" className="grid min-h-72 place-items-center rounded-xl bg-white text-center text-sm text-muted-foreground">Preparando as cartas oficiais… {progress} páginas processadas</div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {cards.map((card) => (
                  <button key={card.index} type="button" onClick={() => setSelectedCard({ page: card.page, cardOnPage: card.cardOnPage, index: card.index })} className="group overflow-hidden rounded-xl border border-foreground/15 bg-white p-2 text-left transition hover:border-[#285D5A] hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral">
                    <img src={card.thumbnail} alt={"Selecionar carta " + (card.index + 1) + " do baralho " + resource.name} className="h-72 w-full object-contain sm:h-80" loading="lazy" />
                    <span className="block border-t border-foreground/10 px-2 py-2 text-center text-xs font-bold text-foreground group-hover:text-[#285D5A]">Abrir carta {card.index + 1}</span>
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
