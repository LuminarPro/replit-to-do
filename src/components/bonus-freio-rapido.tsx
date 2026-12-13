import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, Check, Pause, Play, RotateCcw, Settings2, Volume2, VolumeX } from "lucide-react";

type AgePace = "calmo" | "medio" | "rapido";
type GameMode = "verde" | "troca" | "segura";
type Phase = "setup" | "playing" | "paused" | "complete";
type TargetKind = "star" | "sun" | "shield" | "hand";

type Target = { id: number; kind: TargetKind };

const ageOptions: { id: AgePace; label: string; pace: string; interval: number }[] = [
  { id: "calmo", label: "4–6 anos", pace: "Calmo", interval: 3200 },
  { id: "medio", label: "7–9 anos", pace: "Médio", interval: 2500 },
  { id: "rapido", label: "10–12 anos", pace: "Rápido", interval: 1900 },
];

const modes: { id: GameMode; title: string; text: string; tone: string }[] = [
  { id: "verde", title: "Verde ou Pare", text: "Toque nas estrelas e no sol. Espere no escudo.", tone: "#D6EBF6" },
  { id: "troca", title: "Regra Trocada", text: "A regra muda com calma no meio da rodada.", tone: "#E9DCF5" },
  { id: "segura", title: "Segura Firme", text: "Mantenha o toque por três segundos.", tone: "#DDF0DF" },
];

const targetNames: Record<TargetKind, string> = {
  star: "Estrela",
  sun: "Sol",
  shield: "Escudo · Pare",
  hand: "Mão · Pare",
};

function TargetIcon({ kind, size = 58 }: { kind: TargetKind; size?: number }) {
  const common = { fill: "none", stroke: "#20384B", strokeWidth: 2.3, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 72 72" width={size} height={size} aria-hidden="true" focusable="false">
      {kind === "star" && <path {...common} d="m36 6 8.5 19.1 20.8 2-15.7 13.8 4.5 20.4L36 50.6 17.9 61.3l4.5-20.4L6.7 27.1l20.8-2L36 6Z" />}
      {kind === "sun" && <g {...common}><circle cx="36" cy="36" r="14" /><path d="M36 5v9m0 44v9M5 36h9m44 0h9M14 14l7 7m30 30 7 7m0-44-7 7m-30 30-7 7" /></g>}
      {kind === "shield" && <g {...common}><path d="M36 6 59 15v17c0 15-9.5 25-23 34C22.5 57 13 47 13 32V15l23-9Z" /><path d="M36 17 49 22v10c0 9-5 15-13 21-8-6-13-12-13-21V22l13-5Z" /></g>}
      {kind === "hand" && <g {...common}><path d="M23 37V20a4 4 0 0 1 8 0v11-16a4 4 0 0 1 8 0v16-13a4 4 0 0 1 8 0v15-9a4 4 0 0 1 8 0v17c0 13-8 21-20 21h-4c-8 0-12-4-16-11l-5-8a4 4 0 0 1 7-4l6 7" /></g>}
    </svg>
  );
}

function useSoundEngine() {
  const context = useRef<AudioContext | null>(null);
  return useCallback((kind: "hit" | "stop" | "finish") => {
    try {
      const AudioContextConstructor = window.AudioContext;
      if (!AudioContextConstructor) return;
      const audio = context.current ?? new AudioContextConstructor();
      context.current = audio;
      if (audio.state === "suspended") void audio.resume();
      const notes = kind === "finish" ? [523.25, 659.25] : [kind === "hit" ? 523.25 : 293.66];
      notes.forEach((frequency, index) => {
        const oscillator = audio.createOscillator();
        const gain = audio.createGain();
        const start = audio.currentTime + index * 0.13;
        oscillator.type = kind === "stop" ? "sine" : "triangle";
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(kind === "stop" ? 0.035 : 0.055, start + 0.035);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.36);
        oscillator.connect(gain);
        gain.connect(audio.destination);
        oscillator.start(start);
        oscillator.stop(start + 0.38);
      });
    } catch {
      // Áudio é opcional; indisponibilidade do navegador não interrompe a rodada.
    }
  };
}

function makeTargets(mode: GameMode, reversed: boolean, version: number): Target[] {
  if (mode === "segura") return [];
  const allowed: TargetKind[] = mode === "troca" && reversed ? ["shield", "hand"] : ["star", "sun"];
  const blocked: TargetKind[] = mode === "troca" && reversed ? ["star", "sun"] : ["shield", "hand"];
  const choices: TargetKind[] = version % 2 === 0
    ? [allowed[0], blocked[0], allowed[1], blocked[1]]
    : [blocked[0], allowed[1], blocked[1], allowed[0]];
  return choices.map((kind, id) => ({ id, kind }));
}

export function BonusFreioRapido() {
  const [phase, setPhase] = useState<Phase>("setup");
  const [age, setAge] = useState<AgePace>("medio");
  const [mode, setMode] = useState<GameMode>("verde");
  const [sensorySoft, setSensorySoft] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [round, setRound] = useState(0);
  const [reversed, setReversed] = useState(false);
  const [rulePause, setRulePause] = useState(false);
  const [calmHits, setCalmHits] = useState(0);
  const [heldCount, setHeldCount] = useState(0);
  const [holdProgress, setHoldProgress] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [targets, setTargets] = useState<Target[]>([]);
  const touchedBlocked = useRef(new Set<number>());
  const switchTriggered = useRef(false);
  const holdTimer = useRef<number | null>(null);
  const holdStart = useRef<number | null>(null);
  const playTone = useSoundEngine();
  const remaining = Math.max(0, 45 - elapsed);
  const currentAge = ageOptions.find((option) => option.id === age) ?? ageOptions[1]!;
  const isPlaying = phase === "playing" && !rulePause;

  useEffect(() => {
    if (phase !== "playing") return;
    const clock = window.setInterval(() => setElapsed((current) => {
      if (current >= 44) {
        setPhase("complete");
        if (soundOn) playTone("finish");
        return 45;
      }
      return current + 1;
    }), 1000);
    return () => window.clearInterval(clock);
  }, [phase, soundOn, playTone]);

  useEffect(() => {
    if (phase !== "playing" || mode !== "troca" || switchTriggered.current || elapsed < 22) return;
    switchTriggered.current = true;
    setReversed(true);
    setRulePause(true);
    setFeedback("Atenção: a regra virou!");
    const timer = window.setTimeout(() => {
      setRulePause(false);
      setFeedback("");
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [elapsed, mode, phase]);

  useEffect(() => {
    if (phase !== "playing" || mode === "segura" || rulePause) return;
    const refresh = window.setInterval(() => {
      setRound((value) => value + 1);
      touchedBlocked.current.clear();
    }, currentAge.interval);
    return () => window.clearInterval(refresh);
  }, [currentAge.interval, mode, phase, rulePause]);

  useEffect(() => {
    if (phase !== "playing" || mode === "segura" || rulePause) return;
    setTargets(makeTargets(mode, reversed, round));
  }, [mode, phase, reversed, round, rulePause]);

  useEffect(() => {
    if (phase !== "playing" || mode === "segura" || rulePause) return;
    const blocked = targets.filter((target) => {
      const isAllowed = mode === "troca" && reversed
        ? target.kind === "shield" || target.kind === "hand"
        : target.kind === "star" || target.kind === "sun";
      return !isAllowed;
    });
    if (!blocked.length) return;
    const timer = window.setTimeout(() => {
      const unmarked = blocked.filter((target) => !touchedBlocked.current.has(target.id)).length;
      if (unmarked) setHeldCount((count) => count + unmarked);
    }, Math.min(1400, currentAge.interval - 250));
    return () => window.clearTimeout(timer);
  }, [currentAge.interval, mode, phase, reversed, round, rulePause, targets]);

  useEffect(() => () => {
    if (holdTimer.current !== null) window.clearInterval(holdTimer.current);
  }, []);

  const startRound = () => {
    switchTriggered.current = false;
    touchedBlocked.current.clear();
    setElapsed(0);
    setRound(0);
    setReversed(false);
    setRulePause(false);
    setCalmHits(0);
    setHeldCount(0);
    setHoldProgress(0);
    setFeedback("");
    setTargets(makeTargets(mode, false, 0));
    setPhase("playing");
  };

  const togglePause = () => {
    if (phase === "playing") {
      setPhase("paused");
      setFeedback("");
      if (holdTimer.current !== null) window.clearInterval(holdTimer.current);
      holdTimer.current = null;
      holdStart.current = null;
      setHoldProgress(0);
    } else if (phase === "paused") {
      setPhase("playing");
    }
  };

  const chooseTarget = (target: Target) => {
    if (!isPlaying) return;
    const isAllowed = mode === "troca" && reversed
      ? target.kind === "shield" || target.kind === "hand"
      : target.kind === "star" || target.kind === "sun";
    if (isAllowed) {
      setCalmHits((count) => count + 1);
      setFeedback("Boa escolha.");
      if (soundOn) playTone("hit");
    } else {
      touchedBlocked.current.add(target.id);
      setFeedback("Opa, freio! Tudo bem, seguimos.");
      if (soundOn) playTone("stop");
    }
  };

  const beginHold = (event?: PointerEvent<HTMLButtonElement>) => {
    if (!isPlaying || mode !== "segura" || holdTimer.current !== null) return;
    if (event && event.pointerType !== "keyboard") {
      try { event.currentTarget.setPointerCapture(event.pointerId); } catch { /* captura pode não estar disponível */ }
    }
    holdStart.current = Date.now();
    setHoldProgress(0);
    holdTimer.current = window.setInterval(() => {
      const progress = Math.min(100, ((Date.now() - (holdStart.current ?? Date.now())) / 3000) * 100);
      setHoldProgress(progress);
      if (progress >= 100) {
        if (holdTimer.current !== null) window.clearInterval(holdTimer.current);
        holdTimer.current = null;
        holdStart.current = null;
        setHeldCount((count) => count + 1);
        setCalmHits((count) => count + 1);
        setFeedback("Você conseguiu manter o toque.");
        setHoldProgress(0);
        if (soundOn) playTone("hit");
      }
    }, 40);
  };

  const endHold = () => {
    if (holdTimer.current === null) return;
    window.clearInterval(holdTimer.current);
    holdTimer.current = null;
    holdStart.current = null;
    setHoldProgress(0);
    setFeedback("Tudo bem. Podemos tentar de novo ou pausar.");
  };

  const handleHoldKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== " " && event.key !== "Enter") return;
    event.preventDefault();
    if (!event.repeat) beginHold();
  };

  const handleHoldKeyUp = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === " " || event.key === "Enter") endHold();
  };

  const resetToSetup = () => {
    setPhase("setup");
    setElapsed(0);
    setTargets([]);
    setFeedback("");
  };

  const beforeKind: TargetKind = mode === "troca" && reversed ? "shield" : "star";
  const waitKind: TargetKind = mode === "troca" && reversed ? "star" : "shield";

  return (
    <main className={`freio-game ${sensorySoft ? "freio-game--soft" : ""}`} aria-label="Desafio Freio Rápido">
      <style>{`
        .freio-game{--navy:#20384b;--coral:#d77b69;--paper:#fffdf8;--cream:#f7f4ec;min-height:100svh;height:100dvh;overflow:hidden;background:var(--cream);color:var(--navy);display:flex;flex-direction:column;padding:clamp(12px,2.2vh,22px) clamp(14px,3vw,40px);font-family:"DM Sans",Arial,sans-serif}
        .freio-game *{box-sizing:border-box}
        .freio-game button{touch-action:manipulation}
        .freio-top{width:min(1120px,100%);margin:0 auto 8px;display:flex;align-items:center;justify-content:space-between;min-height:38px}
        .freio-back,.freio-tool,.freio-button,.freio-choice,.freio-mode,.freio-target{border:1px solid rgb(32 56 75 / 15%);background:var(--paper);color:var(--navy);cursor:pointer}
        .freio-back{display:inline-flex;align-items:center;gap:8px;min-height:40px;padding:0 14px;border-radius:999px;font-size:13px;font-weight:700}
        .freio-tools{display:flex;gap:8px}
        .freio-tool{display:grid;place-items:center;width:42px;height:42px;border-radius:50%}
        .freio-panel{width:min(1120px,100%);min-height:0;flex:1;margin:auto;display:flex;flex-direction:column;justify-content:center}
        .freio-title{text-align:center;margin:0 0 clamp(12px,2vh,22px)}
        .freio-title h1{font-family:"Newsreader",Georgia,serif;font-size:clamp(28px,4.5vw,48px);line-height:1;margin:0;font-weight:600;letter-spacing:-.025em}
        .freio-title p{margin:6px 0 0;color:#586a77;font-size:clamp(12px,1.5vw,15px)}
        .freio-card{border:1px solid rgb(32 56 75 / 14%);border-radius:24px;background:var(--paper);box-shadow:0 12px 28px -22px rgb(32 56 75 / 25%);padding:clamp(16px,3vw,32px)}
        .freio-setup{width:min(780px,100%);margin:0 auto}
        .freio-label{display:block;margin:0 0 8px;font-size:13px;font-weight:800}
        .freio-options{display:grid;gap:8px}
        .freio-ages{grid-template-columns:repeat(3,minmax(0,1fr));margin-bottom:18px}
        .freio-choice{min-height:50px;padding:6px 8px;border-radius:14px;font-size:12px;font-weight:700}
        .freio-choice small{display:block;color:#586a77;font-weight:500}
        .freio-choice[aria-pressed=true]{border-color:var(--navy);box-shadow:inset 0 0 0 1px var(--navy);background:#f3f7f8}
        .freio-modes{grid-template-columns:repeat(3,minmax(0,1fr));margin-bottom:18px}
        .freio-mode{min-height:118px;padding:12px;border-radius:16px;text-align:left}
        .freio-mode strong{display:block;font-size:14px;margin:8px 0 4px}
        .freio-mode span{font-size:11px;line-height:1.35;color:#586a77}
        .freio-mode[aria-pressed=true]{border-color:var(--coral);box-shadow:inset 0 0 0 1px var(--coral)}
        .freio-start,.freio-secondary{min-height:48px;padding:0 20px;border:0;border-radius:999px;font-weight:800;cursor:pointer}
        .freio-start{background:var(--coral);color:white}
        .freio-secondary{border:1px solid rgb(32 56 75 / 15%);background:var(--paper);color:var(--navy)}
        .freio-row{display:flex;align-items:center;justify-content:space-between;gap:12px}
        .freio-hint{color:#586a77;font-size:12px}
        .freio-arena{width:min(1000px,100%);height:min(680px,calc(100dvh - 86px));min-height:0;margin:auto;display:flex;flex-direction:column;gap:12px}
        .freio-arena-head{display:grid;grid-template-columns:minmax(100px,1fr) auto auto;align-items:center;gap:14px}
        .freio-progress{height:9px;background:#e9e3d8;border-radius:99px;overflow:hidden}
        .freio-progress span{display:block;height:100%;border-radius:inherit;background:var(--coral);transition:transform 220ms ease;transform-origin:left}
        .freio-counter{font-variant-numeric:tabular-nums;font-size:13px;font-weight:800;white-space:nowrap}
        .freio-rule{display:flex;justify-content:center;gap:18px;padding:10px 16px;border:1px solid rgb(32 56 75 / 12%);border-radius:16px;background:var(--paper);font-size:13px}
        .freio-rule span{display:flex;align-items:center;gap:7px}
        .freio-banner{display:flex;align-items:center;justify-content:center;gap:14px;min-height:82px;border:1px solid #cbb9dd;border-radius:18px;background:#e9dcf5;text-align:center;font-family:"Newsreader",Georgia,serif;font-size:clamp(18px,3vw,27px);font-weight:600}
        .freio-board{display:grid;grid-template-columns:repeat(2,minmax(100px,1fr));grid-template-rows:repeat(2,minmax(100px,1fr));gap:clamp(10px,2vw,18px);width:min(500px,100%);flex:1;min-height:220px;align-self:center}
        .freio-target{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;min-width:0;min-height:100px;border-radius:20px;background:var(--target-tone,#d6ebf6);font-size:clamp(13px,2vw,17px);font-weight:700;transition:transform 120ms ease,opacity 120ms ease}
        .freio-target:active,.freio-start:active,.freio-secondary:active,.freio-mode:active{transform:scale(.96)}
        .freio-target:disabled{cursor:default}
        .freio-hold{position:relative;display:grid;place-items:center;align-self:center;width:min(230px,52vw);aspect-ratio:1;border:8px solid #e9e3d8;border-radius:50%;background:var(--paper);cursor:pointer;touch-action:none;user-select:none}
        .freio-hold-ring{position:absolute;inset:-8px;border-radius:50%;background:conic-gradient(var(--coral) calc(var(--progress)*1%),transparent 0);mask:radial-gradient(farthest-side,transparent calc(100% - 9px),#000 calc(100% - 8px))}
        .freio-hold-inner{display:flex;flex-direction:column;align-items:center;gap:5px;text-align:center;font-weight:700}
        .freio-hold-inner strong{font-size:clamp(22px,5vw,34px);font-variant-numeric:tabular-nums}
        .freio-footer{text-align:center;color:#586a77;font-size:12px}
        .freio-feedback{min-height:22px;margin:0;text-align:center;color:#a94f45;font-size:13px;font-weight:700}
        .freio-result{width:min(520px,100%);margin:auto;text-align:center}
        .freio-result h2{font-family:"Newsreader",Georgia,serif;font-size:clamp(30px,5vw,44px);margin:8px 0}
        .freio-scores{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:20px 0}
        .freio-score{padding:14px;border-radius:16px;text-align:left}
        .freio-score small{display:block;font-size:12px}
        .freio-score strong{font-size:28px;font-variant-numeric:tabular-nums}
        .freio-actions{display:grid;gap:8px}
        .freio-settings{position:relative}
        .freio-settings-pop{position:absolute;right:0;top:48px;z-index:5;width:min(260px,calc(100vw - 36px));padding:16px;border:1px solid rgb(32 56 75 / 14%);border-radius:16px;background:var(--paper);box-shadow:0 12px 30px -20px #20384b80}
        .freio-settings-pop label{display:flex;align-items:center;gap:10px;padding:8px 0;font-size:13px}
        .freio-game--soft *{animation:none!important;scroll-behavior:auto!important;transition-duration:.01ms!important}
        @media(max-width:700px){.freio-game{padding:8px 10px}.freio-panel{justify-content:flex-start}.freio-title{margin:4px 0 10px}.freio-card{padding:14px;border-radius:20px}.freio-ages{margin-bottom:12px}.freio-modes{gap:6px;margin-bottom:12px}.freio-mode{min-height:104px;padding:9px}.freio-mode strong{font-size:12px}.freio-mode span{font-size:10px}.freio-arena{height:calc(100dvh - 68px);gap:8px}.freio-arena-head{gap:8px}.freio-board{min-height:0;max-height:44dvh;gap:9px}.freio-target{min-height:80px;border-radius:16px}.freio-rule{font-size:11px;padding:7px;gap:10px}.freio-banner{min-height:66px}.freio-hold{width:min(190px,48vw)}.freio-top{margin-bottom:4px}}
        @media(max-width:420px){.freio-game{padding:6px 8px}.freio-top{min-height:34px}.freio-back{min-height:36px;padding:0 10px;font-size:12px}.freio-tool{width:38px;height:38px}.freio-title h1{font-size:28px}.freio-title p{font-size:11px}.freio-card{padding:12px}.freio-choice{font-size:10px;min-height:46px}.freio-mode{min-height:94px;padding:7px}.freio-mode strong{font-size:11px;margin:5px 0 3px}.freio-mode span{font-size:9px}.freio-label{font-size:12px}.freio-board{max-height:42dvh}.freio-target{min-height:80px}.freio-target svg{width:46px;height:46px}.freio-score{padding:11px}}
        @media(prefers-reduced-motion:reduce){.freio-game *{scroll-behavior:auto!important;animation:none!important;transition-duration:.01ms!important}}
      `}</style>
      <header className="freio-top">
        <Link to="/bonus" className="freio-back"><ArrowLeft size={16} aria-hidden="true" /> Voltar aos bônus</Link>
        <div className="freio-tools">
          <button type="button" className="freio-tool" aria-label={soundOn ? "Desligar som" : "Ligar som"} aria-pressed={soundOn} onClick={() => setSoundOn((value) => !value)}>
            {soundOn ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>
          <div className="freio-settings">
            <button type="button" className="freio-tool" aria-label="Pausa e ajustes" aria-expanded={settingsOpen} onClick={() => setSettingsOpen((value) => !value)}>
              {phase === "playing" ? <Pause size={18} /> : <Settings2 size={18} />}
            </button>
            {settingsOpen && (
              <div className="freio-settings-pop">
                <strong>Ajustes da sessão</strong>
                <label><input type="checkbox" checked={sensorySoft} onChange={(event) => setSensorySoft(event.currentTarget.checked)} /> Modo sensorial suave</label>
                {phase === "playing" && <button type="button" className="freio-secondary" onClick={togglePause}>Pausar rodada</button>}
                {phase === "paused" && <button type="button" className="freio-secondary" onClick={togglePause}><Play size={14} /> Retomar rodada</button>}
              </div>
            )}
          </div>
        </div>
      </header>

      <section className="freio-panel">
        <div className="freio-title">
          <h1>Desafio Freio Rápido</h1>
          <p>Um jogo para praticar atenção, escolha e pausa no próprio ritmo.</p>
        </div>

        {phase === "setup" && (
          <div className="freio-card freio-setup">
            <span className="freio-label">Escolha o ritmo</span>
            <div className="freio-options freio-ages" role="group" aria-label="Ritmo por idade">
              {ageOptions.map((option) => <button key={option.id} type="button" className="freio-choice" aria-pressed={age === option.id} onClick={() => setAge(option.id)}>{option.label}<small>{option.pace}</small></button>)}
            </div>
            <span className="freio-label">Escolha como jogar</span>
            <div className="freio-options freio-modes" role="group" aria-label="Modo de jogo">
              {modes.map((option) => (
                <button key={option.id} type="button" className="freio-mode" style={{ backgroundColor: option.tone }} aria-pressed={mode === option.id} onClick={() => setMode(option.id)}>
                  {option.id === "segura" ? <TargetIcon kind="hand" size={32} /> : option.id === "troca" ? <TargetIcon kind="star" size={32} /> : <TargetIcon kind="shield" size={32} />}
                  <strong>{option.title}</strong><span>{option.text}</span>
                </button>
              ))}
            </div>
            <div className="freio-row">
              <span className="freio-hint">Rodada curta · 45 segundos · sem respostas erradas</span>
              <button type="button" className="freio-start" onClick={startRound}>Começar rodada</button>
            </div>
          </div>
        )}

        {(phase === "playing" || phase === "paused") && (
          <div className="freio-arena">
            <div className="freio-arena-head">
              <div className="freio-progress" role="progressbar" aria-label="Progresso da rodada" aria-valuemin={0} aria-valuemax={45} aria-valuenow={elapsed}><span style={{ transform: `scaleX(${elapsed / 45})` }} /></div>
              <span className="freio-counter">{remaining}s</span>
              <button type="button" className="freio-secondary" onClick={togglePause}>{phase === "paused" ? <><Play size={15} /> Retomar</> : <><Pause size={15} /> Pausar</>}</button>
            </div>
            {mode !== "segura" && (
              <div className="freio-rule" aria-label={rulePause ? "A regra está mudando" : "Regra da rodada"}>
                <span>Toque em: <TargetIcon kind={beforeKind} size={26} /></span>
                <span>Espere em: <TargetIcon kind={waitKind} size={26} /></span>
              </div>
            )}
            {rulePause && <div className="freio-banner" role="status"><span>Atenção: a regra virou!</span><span className="freio-hint">Toque em <TargetIcon kind={beforeKind} size={28} /> · Espere <TargetIcon kind={waitKind} size={28} /></span></div>}
            {mode === "segura" ? (
              <button type="button" className="freio-hold" style={{ "--progress": holdProgress } as CSSProperties} onPointerDown={beginHold} onPointerUp={endHold} onPointerCancel={endHold} onKeyDown={handleHoldKeyDown} onKeyUp={handleHoldKeyUp} onBlur={endHold} aria-label="Toque e segure por três segundos" disabled={!isPlaying}>
                <span className="freio-hold-ring" />
                <span className="freio-hold-inner"><TargetIcon kind="hand" size={30} /><span>Segure firme</span><strong>{Math.max(0, Math.ceil((3000 - (holdProgress / 100) * 3000) / 1000))}s</strong></span>
              </button>
            ) : (
              <div className="freio-board" role="group" aria-label="Escolha um alvo">
                {targets.map((target) => {
                  const isAllowed = mode === "troca" && reversed ? target.kind === "shield" || target.kind === "hand" : target.kind === "star" || target.kind === "sun";
                  const tone = target.kind === "star" ? "#D6EBF6" : target.kind === "sun" ? "#FCEBC0" : target.kind === "shield" ? "#FADDDC" : "#E9DCF5";
                  return <button key={target.id} type="button" className="freio-target" style={{ "--target-tone": tone } as CSSProperties} onClick={() => chooseTarget(target)} disabled={!isPlaying} aria-label={targetNames[target.kind]}><TargetIcon kind={target.kind} /><span>{targetNames[target.kind]}</span></button>;
                })}
              </div>
            )}
            <p className="freio-feedback" aria-live="polite">{phase === "paused" ? "Rodada pausada." : feedback}</p>
            <div className="freio-footer">Acertos calmos: {calmHits} <span aria-hidden="true">·</span> Freios segurados: {heldCount}</div>
          </div>
        )}

        {phase === "complete" && (
          <div className="freio-card freio-result">
            <TargetIcon kind="star" size={64} />
            <h2>Rodada Concluída!</h2>
            <p className="freio-hint">Muito bem! Você treinou seu freio hoje.</p>
            <div className="freio-scores">
              <div className="freio-score" style={{ background: "#FADDDC" }}><small>Acertos Calmos</small><strong>{calmHits}</strong></div>
              <div className="freio-score" style={{ background: "#D6EBF6" }}><small>Freios Segurados</small><strong>{heldCount}</strong></div>
            </div>
            <div className="freio-actions">
              <button type="button" className="freio-start" onClick={startRound}><RotateCcw size={16} /> Jogar de novo</button>
              <button type="button" className="freio-secondary" onClick={resetToSetup}><Check size={16} /> Voltar ao menu</button>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
