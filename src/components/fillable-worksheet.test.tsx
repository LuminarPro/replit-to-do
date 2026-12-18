import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { officialResources } from "@/data/resources";
import { FillableWorksheet } from "./fillable-worksheet";

function worksheet(id: string) {
  const resource = officialResources.find((item) => item.id === id);
  if (!resource) throw new Error("Resource missing from the official catalog: " + id);
  return resource;
}

describe("FillableWorksheet", () => {
  it("shows the official REC-07 worksheet fields and prints the filled official pages", async () => {
    const print = vi.spyOn(window, "print").mockImplementation(() => undefined);
    render(<FillableWorksheet resource={worksheet("REC-07")} onBack={vi.fn()} />);
    const activityField = await screen.findByLabelText("Minha atividade ou ideia — espaço para escrever");
    fireEvent.change(activityField, { target: { value: "Desenhar" } });
    fireEvent.click(screen.getByRole("button", { name: "Pedir ajuda" }));
    expect(activityField).toHaveValue("Desenhar");
    fireEvent.click(screen.getByRole("button", { name: /Imprimir/ }));
    expect(print).toHaveBeenCalledOnce();
    print.mockRestore();
  });

  it("allows the REC-11 opt-out choice without interpreting sensations", () => {
    render(<FillableWorksheet resource={worksheet("REC-11")} onBack={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Não sei / prefiro não marcar" }));
    expect(screen.getByText(/não definem uma emoção.*não há resposta certa/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Não sei / prefiro não marcar" })).toHaveAttribute("aria-pressed", "true");
  });

  it("keeps REC-32 fields on their corresponding PDF pages", () => {
    render(<FillableWorksheet resource={worksheet("REC-32")} onBack={vi.fn()} />);
    expect(screen.getByLabelText("Começo — o que escolho experimentar primeiro?")).toBeInTheDocument();
    expect(screen.getByLabelText("Meio — que passo ou apoio pode vir depois?")).toBeInTheDocument();
    expect(screen.getByLabelText("Fim ou pausa — como quero continuar, mudar ou terminar?")).toBeInTheDocument();
  });
});
