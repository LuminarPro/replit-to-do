import { Fragment, useEffect, useRef, useState } from "react";
import type { CSSProperties, PointerEvent } from "react";
import { ArrowLeft, Eraser, Pencil, Printer, Undo2 } from "lucide-react";
import * as pdfjsLib from "pdfjs-dist";
import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist";
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import type { OfficialResourceMetadata } from "@/data/resources";
import { protectedDocumentUrl } from "@/lib/protected-documents";
import "@/styles/fillable-worksheet.css";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

type Stroke = { id: number; points: Array<{ x: number; y: number }> };
type DrawingState = Record<string, Stroke[]>;
type WorksheetTool = "write" | "draw";

type ChoiceState = Record<string, string[]>;
type FieldState = Record<string, string>;
type Point = { id: number; x: number; y: number };
type Position = { left: number; top: number; width: number; height: number };

const difficult = [
  "Pedir ajuda",
  "Ver um exemplo",
  "Tentar de outro jeito",
  "Fazer uma pausa combinada",
  "Escolher outra etapa",
  "Parar por hoje",
];
const sharing = ["Contar como foi", "Guardar uma ideia", "Escolher outra coisa", "Não conversar agora"];
const signals = [
  "Respiração rápida",
  "Respiração tranquila",
  "Batimentos acelerados",
  "Batimentos tranquilos",
  "Corpo tenso",
  "Corpo relaxado",
];
const supports = ["Pedir ajuda", "Ver exemplo", "Fazer uma pausa", "Mudar de ideia", "Deixar para depois"];

export function FillableWorksheet({ resource, onBack }: { resource: OfficialResourceMetadata; onBack: () => void }) {
  const [fields, setFields] = useState<FieldState>({});
  const [choices, setChoices] = useState<ChoiceState>({});
  const [markers, setMarkers] = useState<Record<string, Point[]>>({ front: [], back: [] });
  const [drawings, setDrawings] = useState<DrawingState>({});
  const [tool, setTool] = useState<WorksheetTool>("write");
  const [activeDrawing, setActiveDrawing] = useState<{ key: string; strokeId: number } | null>(null);
  const nextStrokeId = useRef(0);
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
  const [pageSizes, setPageSizes] = useState<Array<{ width: number; height: number }>>([]);
  const [loadError, setLoadError] = useState("");
  const [rendered, setRendered] = useState(false);
  const pageRefs = useRef<Array<HTMLElement | null>>([]);
  const canvasRefs = useRef<Array<HTMLCanvasElement | null>>([]);
  const renderTasks = useRef<RenderTask[]>([]);
  const nextMarkerId = useRef(0);
  const pdfUrl = protectedDocumentUrl(resource.id, "resource");

  const setText = (key: string, value: string) => {
    setFields((old) => ({ ...old, [key]: value, ...(resource.id === "REC-11" && key === "otherSensation" ? { optOut: "" } : {}) }));
  };

  const toggle = (group: string, value: string) => {
    setChoices((old) => {
      const current = old[group] ?? [];
      return {
        ...old,
        [group]: current.includes(value) ? current.filter((item) => item !== value) : [...current, value],
      };
    });
    if (resource.id === "REC-11") setFields((old) => ({ ...old, optOut: "" }));
  };

  const chooseNotToMark = () => {
    const choosing = fields["optOut"] !== "selected";
    setFields((old) => ({ ...old, optOut: choosing ? "selected" : "", otherSensation: choosing ? "" : old["otherSensation"] ?? "", otherSensationMap: choosing ? "" : old["otherSensationMap"] ?? "" }));
    if (choosing) {
      setChoices((old) => ({ ...old, signals: [] }));
      setMarkers({ front: [], back: [] });
      setDrawings((old) => ({ ...old, otherSensation: [], otherSensationMap: [] }));
    }
  };

  useEffect(() => {
    let disposed = false;
    let loadingTask: ReturnType<typeof pdfjsLib.getDocument> | undefined;
    setLoadError("");
    setRendered(false);
    setPdf(null);
    setPageSizes([]);

    if (import.meta.env.MODE === "test") {
      setPageSizes([{ width: 595.28, height: 841.89 }, { width: 595.28, height: 841.89 }]);
      setRendered(true);
      return () => {
        disposed = true;
      };
    }

    const loadPdf = async () => {
      try {
        const response = await fetch(pdfUrl, { credentials: "same-origin", cache: "no-store" });
        if (!response.ok) throw new Error("PDF indisponível (" + response.status + ").");
        const bytes = new Uint8Array(await response.arrayBuffer());
        loadingTask = pdfjsLib.getDocument({ data: bytes });
        const document = await loadingTask.promise;
        if (disposed) {
          return;
        }
        const sizes = await Promise.all(
          Array.from({ length: document.numPages }, async (_, index) => {
            const page = await document.getPage(index + 1);
            const viewport = page.getViewport({ scale: 1 });
            return { width: viewport.width, height: viewport.height };
          }),
        );
        if (!disposed) {
          setPageSizes(sizes);
          setPdf(document);
        }
      } catch (error) {
        if (!disposed) {
          setLoadError(error instanceof Error ? error.message : "Não foi possível abrir o PDF oficial.");
        }
      }
    };

    void loadPdf();
    return () => {
      disposed = true;
      renderTasks.current.forEach((task) => task.cancel());
      if (loadingTask) void loadingTask.destroy();
    };
  }, [pdfUrl]);

  useEffect(() => {
    if (!pdf || import.meta.env.MODE === "test") return;
    let cancelled = false;
    let renderVersion = 0;
    let resizeTimer: ReturnType<typeof setTimeout> | undefined;

    const renderAllPages = async () => {
      const version = ++renderVersion;
      renderTasks.current.forEach((task) => task.cancel());
      renderTasks.current = [];
      setRendered(false);

      try {
        for (let index = 0; index < pageSizes.length; index += 1) {
          const canvas = canvasRefs.current[index];
          const pageElement = pageRefs.current[index];
          if (!canvas || !pageElement || pageElement.clientWidth === 0) continue;
          const page = await pdf.getPage(index + 1);
          const base = page.getViewport({ scale: 1 });
          const pixelRatio = Math.max(1, window.devicePixelRatio || 1);
          const scale = Math.min((pageElement.clientWidth * pixelRatio) / base.width, 3);
          const viewport = page.getViewport({ scale });
          const context = canvas.getContext("2d");
          if (!context || cancelled || version !== renderVersion) return;
          canvas.width = Math.ceil(viewport.width);
          canvas.height = Math.ceil(viewport.height);
          const task = page.render({ canvas, canvasContext: context, viewport });
          renderTasks.current.push(task);
          await task.promise;
          if (cancelled || version !== renderVersion) return;
        }
        if (!cancelled) setRendered(true);
      } catch (error) {
        if (!cancelled && !(error instanceof Error && error.name === "RenderingCancelledException")) {
          setLoadError("Não foi possível renderizar as páginas do PDF oficial.");
        }
      }
    };

    const scheduleRender = () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => void renderAllPages(), 100);
    };

    void renderAllPages();
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(scheduleRender) : null;
    pageRefs.current.forEach((page) => {
      if (page) observer?.observe(page);
    });
    window.addEventListener("resize", scheduleRender);

    return () => {
      cancelled = true;
      if (resizeTimer) clearTimeout(resizeTimer);
      observer?.disconnect();
      window.removeEventListener("resize", scheduleRender);
      renderTasks.current.forEach((task) => task.cancel());
    };
  }, [pdf, pageSizes]);

  const clear = () => {
    setFields({});
    setChoices({});
    setMarkers({ front: [], back: [] });
    setDrawings({});
    setActiveDrawing(null);
  };

  const writeField = (key: string, label: string, position: Position) => {
    if (tool !== "write") return null;
    return (
      <label className="worksheet-writing-zone" key={key} style={positionStyle(position)}>
        <span className="worksheet-sr-only">{label}</span>
        <textarea
          aria-label={label}
          value={fields[key] ?? ""}
          onChange={(event) => setText(key, event.currentTarget.value)}
          spellCheck={false}
        />
      </label>
    );
  };

  const drawField = (key: string, label: string, position: Position) => {
    if (tool !== "draw") return null;
    const strokes = drawings[key] ?? [];
    const startStroke = (event: PointerEvent<HTMLDivElement>) => {
      if (event.button !== 0 && event.pointerType !== "touch") return;
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      const bounds = event.currentTarget.getBoundingClientRect();
      const strokeId = nextStrokeId.current++;
      const point = { x: Math.max(0, Math.min(100, ((event.clientX - bounds.left) / bounds.width) * 100)), y: Math.max(0, Math.min(100, ((event.clientY - bounds.top) / bounds.height) * 100)) };
      setDrawings((old) => ({ ...old, [key]: [...(old[key] ?? []), { id: strokeId, points: [point] }] }));
      setActiveDrawing({ key, strokeId });
    };
    const moveStroke = (event: PointerEvent<HTMLDivElement>) => {
      if (activeDrawing?.key !== key) return;
      const bounds = event.currentTarget.getBoundingClientRect();
      const point = { x: Math.max(0, Math.min(100, ((event.clientX - bounds.left) / bounds.width) * 100)), y: Math.max(0, Math.min(100, ((event.clientY - bounds.top) / bounds.height) * 100)) };
      setDrawings((old) => ({ ...old, [key]: (old[key] ?? []).map((stroke) => stroke.id === activeDrawing?.strokeId ? { ...stroke, points: [...stroke.points, point] } : stroke) }));
    };
    const stopStroke = () => setActiveDrawing((active) => active?.key === key ? null : active);
    const clearDrawing = () => setDrawings((old) => ({ ...old, [key]: [] }));
    const undoDrawing = () => setDrawings((old) => ({ ...old, [key]: (old[key] ?? []).slice(0, -1) }));
    return (
      <div className="worksheet-drawing-zone" key={key} style={positionStyle(position)}>
        {strokes.length > 0 && (
          <div className="worksheet-drawing-controls worksheet-screen-only">
            <span className="worksheet-sr-only">{label}: desenho opcional</span>
            <button type="button" aria-label={"Desfazer último traço — " + label} title="Desfazer traço" onClick={undoDrawing}><Undo2 size={12} /></button>
            <button type="button" aria-label={"Apagar desenho — " + label} title="Apagar desenho" onClick={clearDrawing}><Eraser size={12} /></button>
          </div>
        )}
        <div
          className={"worksheet-drawing-surface" + (tool === "draw" ? " is-active" : "")}
          role="img"
          aria-label={label + ". Desenhe com o mouse, toque ou caneta. Campo opcional."}
          onPointerDown={startStroke}
          onPointerMove={moveStroke}
          onPointerUp={stopStroke}
          onPointerCancel={stopStroke}
          onLostPointerCapture={stopStroke}
        >
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {(drawings[key] ?? []).map((stroke) => <polyline key={stroke.id} points={stroke.points.map((point) => point.x + "," + point.y).join(" ")} />)}
          </svg>
        </div>
      </div>
    );
  };

  const chooseArea = (
    group: string,
    value: string,
    label: string,
    position: Position,
    tile = false,
    selected = choices[group]?.includes(value) ?? false,
  ) => (
    <button
      key={group + value}
      type="button"
      className={"worksheet-hitbox" + (tile ? " worksheet-hitbox-tile" : "") + (selected ? " is-selected" : "")}
      style={positionStyle(position)}
      aria-label={label}
      aria-pressed={selected}
      onClick={() => {
        if (group === "optOut") chooseNotToMark();
        else toggle(group, value);
      }}
    >
      <span className="worksheet-choice-mark" aria-hidden="true">{selected ? "✓" : ""}</span>
    </button>
  );

  const markMap = (side: "front" | "back", event: PointerEvent<HTMLButtonElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const x = Math.max(0, Math.min(100, ((event.clientX - bounds.left) / bounds.width) * 100));
    const y = Math.max(0, Math.min(100, ((event.clientY - bounds.top) / bounds.height) * 100));
    setMarkers((old) => ({ ...old, [side]: [...(old[side] ?? []), { id: nextMarkerId.current++, x, y }] }));
  };

  const mapControl = (side: "front" | "back", label: string, position: Position) => (
    <Fragment key={side}>
      <button
        type="button"
        className="worksheet-map-target"
        style={positionStyle(position)}
        aria-label={"Marcar no mapa do corpo — " + label.toLocaleLowerCase("pt-BR") + ". Toque ou clique na região desejada."}
        onPointerDown={(event) => markMap(side, event)}
        onClick={(event) => {
          if (event.detail === 0) setMarkers((old) => ({ ...old, [side]: [...(old[side] ?? []), { id: nextMarkerId.current++, x: 50, y: 45 }] }));
        }}
      />
      {(markers[side] ?? []).map((marker) => (
        <button
          key={marker.id}
          type="button"
          className="worksheet-map-marker"
          style={{ left: position.left + (marker.x / 100) * position.width + "%", top: position.top + (marker.y / 100) * position.height + "%" }}
          aria-label={"Remover marca do mapa — " + label.toLocaleLowerCase("pt-BR")}
          onPointerDown={(event) => event.stopPropagation()}
          onClick={(event) => {
            event.stopPropagation();
            setMarkers((old) => ({ ...old, [side]: (old[side] ?? []).filter((item) => item.id !== marker.id) }));
          }}
        >×</button>
      ))}
    </Fragment>
  );

  const overlaysForPage = (page: number) => {
    if (resource.id === "REC-11" && page === 1) {
      return (
        <>
          {mapControl("front", "frente", { left: 5.4, top: 22, width: 43.2, height: 60 })}
          {mapControl("back", "costas", { left: 50.8, top: 22, width: 43.2, height: 60 })}
          {drawField("otherSensationMap", "Outra sensação — espaço para desenhar ou sinalizar", { left: 5.6, top: 84.4, width: 88.8, height: 5.5 })}
          {writeField("otherSensationMap", "Outra sensação — escrever uma palavra ou símbolo, se quiser", { left: 5.6, top: 84.4, width: 88.8, height: 5.5 })}
        </>
      );
    }
    if (resource.id === "REC-11" && page === 2) {
      const positions: Position[] = [
        { left: 5.6, top: 15.3, width: 42, height: 13.4 },
        { left: 50.6, top: 15.3, width: 42, height: 13.4 },
        { left: 5.6, top: 31, width: 42, height: 13.4 },
        { left: 50.6, top: 31, width: 42, height: 13.4 },
        { left: 5.6, top: 46.6, width: 42, height: 13.4 },
        { left: 50.6, top: 46.6, width: 42, height: 13.4 },
      ];
      const signalAreas = signals.flatMap((signal, index) => {
        const position = positions[index];
        return position ? [chooseArea("signals", signal, signal, position, true)] : [];
      });
      const otherArea = chooseArea("signals", "Outra sensação", "Selecionar Outra sensação", { left: 5.6, top: 63.6, width: 42, height: 14 }, true);
      const optOut = chooseArea(
        "optOut",
        "selected",
        "Não sei / prefiro não marcar",
        { left: 50.6, top: 63.6, width: 42, height: 14 },
        true,
        fields["optOut"] === "selected",
      );
      return (
        <>
          {signalAreas}
          {otherArea}
          {optOut}
          {drawField("otherSensation", "Outra sensação — desenhar aqui é opcional", { left: 22, top: 72.8, width: 22.5, height: 4.2 })}
          {writeField("otherSensation", "Outra sensação — escrever aqui é opcional", { left: 22, top: 72.8, width: 22.5, height: 4.2 })}
        </>
      );
    }

    if (resource.id === "REC-07" && page === 1) {
      return (
        <>
          {drawField("activity", "Minha atividade ou ideia — espaço para desenhar", { left: 30.5, top: 27.5, width: 60.2, height: 17.9 })}
          {writeField("activity", "Minha atividade ou ideia — espaço para escrever", { left: 30.5, top: 23.5, width: 60.2, height: 21.8 })}
          {drawField("firstStep", "Meu primeiro passo — espaço para desenhar", { left: 30.5, top: 64.3, width: 60.2, height: 17.8 })}
          {writeField("firstStep", "Meu primeiro passo — espaço para escrever", { left: 30.5, top: 64.3, width: 60.2, height: 17.8 })}
        </>
      );
    }

    if (resource.id === "REC-07" && page === 2) {
      const difficultPositions = [
        { left: 26, top: 20, width: 32, height: 5.4 },
        { left: 58, top: 20, width: 33, height: 5.4 },
        { left: 26, top: 31, width: 32, height: 5.4 },
        { left: 58, top: 31, width: 33, height: 5.4 },
        { left: 26, top: 42, width: 32, height: 5.4 },
        { left: 58, top: 42, width: 33, height: 5.4 },
      ];
      const sharingPositions = [
        { left: 27, top: 66.8, width: 30, height: 5.4 },
        { left: 57, top: 66.8, width: 30, height: 5.4 },
        { left: 27, top: 73, width: 30, height: 5.4 },
        { left: 57, top: 73, width: 30, height: 5.4 },
      ];
      return (
        <>
          {difficult.flatMap((option, index) => {
            const position = difficultPositions[index];
            return position ? [chooseArea("difficult", option, option, position)] : [];
          })}
          {drawField("difficultOther", "Espaço para desenho ou outra ideia", { left: 26, top: 82.8, width: 65, height: 4 })}
          {writeField("difficultOtherText", "Outra ideia — escrever aqui é opcional", { left: 26, top: 82.8, width: 65, height: 4 })}
          {drawField("support", "Quem ou o que pode me apoiar — espaço para desenhar", { left: 26.5, top: 52, width: 64, height: 4 })}
          {writeField("support", "Quem ou o que pode me apoiar — espaço para escrever", { left: 26.5, top: 52, width: 64, height: 4 })}
          {sharing.flatMap((option, index) => {
            const position = sharingPositions[index];
            return position ? [chooseArea("sharing", option, option, position)] : [];
          })}
          {drawField("shareOther", "Minha ideia pode ser outra — espaço para desenhar", { left: 28, top: 82.2, width: 64, height: 4.4 })}
          {writeField("shareOther", "Minha ideia pode ser outra — espaço para escrever", { left: 28, top: 82.2, width: 64, height: 4.4 })}
        </>
      );
    }

    if (resource.id === "REC-32" && page === 1) {
      return (
        <>
          {writeField("start", "Começo — o que escolho experimentar primeiro?", { left: 8, top: 31.8, width: 84, height: 9 })}
          {writeField("middle", "Meio — que passo ou apoio pode vir depois?", { left: 8, top: 54.6, width: 84, height: 9 })}
          {writeField("end", "Fim ou pausa — como quero continuar, mudar ou terminar?", { left: 8, top: 77.4, width: 84, height: 9 })}
        </>
      );
    }

    if (resource.id === "REC-32" && page === 2) {
      const supportPositions = [
        { left: 5.7, top: 20.4, width: 42, height: 6.1 },
        { left: 50.3, top: 20.4, width: 42, height: 6.1 },
        { left: 5.7, top: 29.4, width: 42, height: 6.1 },
        { left: 50.3, top: 29.4, width: 42, height: 6.1 },
        { left: 5.7, top: 38.3, width: 42, height: 6.1 },
      ];
      return (
        <>
          {supports.flatMap((option, index) => {
            const position = supportPositions[index];
            return position ? [chooseArea("supports", option, option, position, true)] : [];
          })}
          {drawField("myIdea", "Minha ideia pode ser outra", { left: 5.7, top: 52, width: 88.6, height: 26.2 })}
          {writeField("myIdeaText", "Minha ideia — escrever aqui é opcional", { left: 5.7, top: 52, width: 88.6, height: 26.2 })}
        </>
      );
    }

    return null;
  };

  return (
    <main className="worksheet-page">
      <div className="worksheet-screen">
        <button type="button" onClick={onBack} className="worksheet-back"><ArrowLeft size={16} /> Voltar ao recurso</button>
        <section className="worksheet-intro" aria-labelledby="worksheet-title">
          <p className="worksheet-eyebrow">{resource.id} · FICHA DIGITAL</p>
          <h1 id="worksheet-title">{resource.name}</h1>
          <p>Você está usando as próprias folhas oficiais. Escreva, desenhe, marque opções ou deixe espaços em branco, conforme preferir. As alterações ficam somente nesta página.</p>
          {resource.id === "REC-11" && <p className="worksheet-guidance">As sensações são exemplos; não definem uma emoção. Não há resposta certa e a criança pode não marcar.</p>}
          {loadError ? (
            <p className="worksheet-error" role="alert">{loadError} <a href={pdfUrl} target="_blank" rel="noreferrer">Abrir o PDF original</a></p>
          ) : !pdf && import.meta.env.MODE !== "test" ? (
            <p className="worksheet-status" role="status">Carregando o PDF oficial protegido…</p>
          ) : !rendered ? (
            <p className="worksheet-status" role="status">Preparando as folhas para preencher…</p>
          ) : null}
        </section>

        <div className="worksheet-tools worksheet-screen-only" role="group" aria-label="Ferramenta de preenchimento">
          <span className="worksheet-tools-label">Como preencher:</span>
          <button type="button" className={"worksheet-tool" + (tool === "write" ? " is-selected" : "")} aria-pressed={tool === "write"} onClick={() => { setActiveDrawing(null); setTool("write"); }}>Escrever</button>
          <button type="button" className={"worksheet-tool" + (tool === "draw" ? " is-selected" : "")} aria-pressed={tool === "draw"} onClick={() => { setActiveDrawing(null); setTool("draw"); }}><Pencil size={14} /> Desenhar</button>
          <span className="worksheet-tools-hint">Escolha a ferramenta e use os espaços da própria folha.</span>
        </div>
        {pageSizes.length > 0 && (
          <div className="worksheet-document" aria-label={"Páginas oficiais de " + resource.id + " para preenchimento digital"}>
            {pageSizes.map((size, index) => {
              const pageNumber = index + 1;
              return (
                <section
                  key={pageNumber}
                  ref={(element) => { pageRefs.current[index] = element; }}
                  className="worksheet-pdf-page"
                  style={{ aspectRatio: size.width + " / " + size.height }}
                  aria-label={"Página " + pageNumber + " do PDF"}
                >
                  <canvas
                    ref={(element) => { canvasRefs.current[index] = element; }}
                    className="worksheet-pdf-canvas"
                    aria-hidden="true"
                  />
                  <div className="worksheet-overlay">{overlaysForPage(pageNumber)}</div>
                </section>
              );
            })}
          </div>
        )}

        <div className="worksheet-actions worksheet-screen-only">
          <button type="button" className="worksheet-button worksheet-button-outline" onClick={clear}>
            <Eraser size={16} /> Limpar preenchimento
          </button>
          <button
            type="button"
            className="worksheet-button worksheet-button-primary"
            onClick={() => window.print()}
            disabled={!rendered && import.meta.env.MODE !== "test"}
          >
            <Printer size={16} /> Imprimir / salvar as folhas preenchidas
          </button>
          <a className="worksheet-button worksheet-button-outline" href={pdfUrl} target="_blank" rel="noreferrer">Abrir PDF original</a>
        </div>
        <p className="worksheet-note">Ao sair ou recarregar, o preenchimento é apagado. Para guardar uma cópia, escolha “Salvar como PDF” na impressão.</p>
      </div>
    </main>
  );
}

function positionStyle(position: Position): CSSProperties {
  return {
    left: position.left + "%",
    top: position.top + "%",
    width: position.width + "%",
    height: position.height + "%",
  };
}
