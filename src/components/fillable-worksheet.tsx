import { useState } from "react";
import { ArrowLeft, Eraser, Printer } from "lucide-react";
import type { OfficialResourceMetadata } from "@/data/resources";
import { protectedDocumentUrl } from "@/lib/protected-documents";
import "@/styles/fillable-worksheet.css";

type ChoiceState = Record<string, string[]>;
type FieldState = Record<string, string>;
const difficult = ["Pedir ajuda", "Ver exemplo", "Tentar de outro jeito", "Pausa combinada", "Outra etapa", "Parar por hoje"];
const sharing = ["Contar", "Guardar", "Escolher outra coisa", "Não conversar agora"];
const signals = ["Respiração rápida", "Respiração tranquila", "Batimentos acelerados", "Batimentos tranquilos", "Corpo tenso", "Corpo relaxado"];
const supports = ["Ajuda", "Exemplo", "Pausa", "Mudar ideia", "Deixar para depois"];
const bodyRegions = ["Cabeça", "Tronco", "Braço esquerdo", "Braço direito", "Perna esquerda", "Perna direita"];

export function FillableWorksheet({ resource, onBack }: { resource: OfficialResourceMetadata; onBack: () => void }) {
  const [fields, setFields] = useState<FieldState>({});
  const [choices, setChoices] = useState<ChoiceState>({});
  const setText = (key: string, value: string) => setFields((old) => ({ ...old, [key]: value }));
  const toggle = (group: string, value: string) => setChoices((old) => {
    const current = old[group] ?? [];
    return { ...old, [group]: current.includes(value) ? current.filter((item) => item !== value) : [...current, value] };
  });
  const textField = (key: string, label: string) => (
    <label className="worksheet-field" key={key}>
      <span>{label}</span>
      <textarea rows={3} value={fields[key] ?? ""} onChange={(event) => setText(key, event.currentTarget.value)} />
    </label>
  );
  const choiceField = (group: string, label: string, options: string[]) => (
    <fieldset className="worksheet-fieldset" key={group}>
      <legend>{label}</legend>
      <div className="worksheet-choices">
        {options.map((option) => (
          <label className="worksheet-choice" key={option}>
            <input type="checkbox" checked={choices[group]?.includes(option) ?? false} onChange={() => toggle(group, option)} />
            <span>{option}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
  const bodyMaps = () => (
    <div className="worksheet-maps">
      {(["front", "back"] as const).map((side) => {
        const label = side === "front" ? "Frente" : "Costas";
        return (
          <fieldset className="worksheet-fieldset" key={side}>
            <legend>Corpo — {label.toLocaleLowerCase("pt-BR")}</legend>
            <div className="worksheet-map">
              <svg viewBox="0 0 140 280" role="img" aria-label={"Mapa corporal de " + label.toLocaleLowerCase("pt-BR")}>
                <circle cx="70" cy="34" r="22" />
                <path d="M46 62 Q70 54 94 62 L92 153 L48 153 Z M43 64 L28 69 L13 144 Q10 154 23 157 L46 94 Z M97 64 L112 69 L127 144 Q130 154 117 157 L94 94 Z M48 158 L67 158 L65 264 L46 264 Z M73 158 L92 158 L94 264 L75 264 Z" />
              </svg>
              <div className="worksheet-choices">
                {bodyRegions.map((region) => (
                  <label className="worksheet-choice" key={region}>
                    <input type="checkbox" checked={choices[side]?.includes(region) ?? false} onChange={() => toggle(side, region)} />
                    <span>{region}</span>
                  </label>
                ))}
              </div>
            </div>
          </fieldset>
        );
      })}
    </div>
  );
  const report = resource.id === "REC-07"
    ? [["Escolha / atividade", fields["activity"] ?? ""], ["Primeiro passo", fields["firstStep"] ?? ""], ["Se ficar difícil", choices["difficult"]?.join("; ") ?? ""], ["Apoio", fields["support"] ?? ""], ["O que prefiro agora", choices["sharing"]?.join("; ") ?? ""]]
    : resource.id === "REC-11"
      ? [["Corpo — frente", choices["front"]?.join("; ") ?? ""], ["Corpo — costas", choices["back"]?.join("; ") ?? ""], ["Sinais", choices["signals"]?.join("; ") ?? ""], ["Outra sensação", fields["otherSensation"] ?? ""], ["Minha escolha", fields["optOut"] ?? ""]]
      : [["Começo", fields["start"] ?? ""], ["Meio", fields["middle"] ?? ""], ["Fim ou pausa", fields["end"] ?? ""], ["Apoios", choices["supports"]?.join("; ") ?? ""]];

  return (
    <main className="worksheet-page">
      <div className="worksheet-screen">
        <button type="button" onClick={onBack} className="worksheet-back"><ArrowLeft size={16} /> Voltar ao recurso</button>
        <section className="worksheet-card">
          <p className="worksheet-eyebrow">{resource.id} · FICHA WEB</p>
          <h1>{resource.name}</h1>
          <p className="worksheet-note">Preenchimento opcional, mediado pela profissional. Os dados ficam apenas nesta página e são apagados ao sair ou recarregar. Esta ficha não altera o PDF original.</p>
          <div className="worksheet-fields">
            {resource.id === "REC-07" && <>{textField("activity", "Escolha / atividade")}{textField("firstStep", "Primeiro passo")}{choiceField("difficult", "Se ficar difícil, posso…", difficult)}{textField("support", "Quem ou o que pode me apoiar?")}{choiceField("sharing", "Depois, prefiro…", sharing)}</>}
            {resource.id === "REC-11" && <><p className="worksheet-note">As sensações são exemplos. Não definem uma emoção, não há resposta certa e a criança pode não marcar.</p><fieldset className="worksheet-fieldset"><legend>Minha escolha</legend><div className="worksheet-choices">{["Não sei", "Prefiro não marcar"].map((option) => <label className="worksheet-choice" key={option}><input type="checkbox" checked={fields["optOut"] === option} onChange={() => { const next = fields["optOut"] === option ? "" : option; setFields((old) => ({ ...old, optOut: next, otherSensation: next ? "" : old["otherSensation"] ?? "" })); if (next) setChoices((old) => ({ ...old, front: [], back: [], signals: [] })); }} /><span>{option}</span></label>)}</div></fieldset>{bodyMaps()}{choiceField("signals", "Sinais — exemplos opcionais", signals)}{textField("otherSensation", "Outra sensação")}</>}
            {resource.id === "REC-32" && <>{textField("start", "Começo — o que escolho experimentar primeiro?")}{textField("middle", "Meio — que passo ou apoio pode vir depois?")}{textField("end", "Fim ou pausa — como quero continuar, mudar ou terminar?")}{choiceField("supports", "Apoios, se quiser", supports)}</>}
          </div>
          <div className="worksheet-actions">
            <button type="button" className="worksheet-button worksheet-button-outline" onClick={() => { setFields({}); setChoices({}); }}><Eraser size={16} /> Limpar preenchimento</button>
            <button type="button" className="worksheet-button worksheet-button-primary" onClick={() => window.print()}><Printer size={16} /> Imprimir / salvar preenchido em PDF</button>
            <a className="worksheet-button worksheet-button-outline" href={protectedDocumentUrl(resource.id, "resource")} target="_blank" rel="noreferrer">Abrir PDF original</a>
          </div>
          <p className="worksheet-note">Para exportar, escolha “Salvar como PDF” na janela de impressão do navegador. Nenhum preenchimento é enviado.</p>
        </section>
      </div>
      <article className="worksheet-print">
        <h1>{resource.id} · {resource.name}</h1>
        <p>Ficha web preenchida para uso profissional. Não altera o PDF original.</p>
        {resource.id === "REC-11" && <p>As sensações são exemplos; não definem uma emoção. Não há resposta certa e a criança pode não marcar.</p>}
        <dl>{report.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value || "Não preenchido"}</dd></div>)}</dl>
      </article>
    </main>
  );
}
