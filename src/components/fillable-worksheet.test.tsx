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
  it("provides the official planning prompts for REC-07 and prints the temporary sheet", () => {
    const print = vi.spyOn(window, "print").mockImplementation(() => undefined);
    render(<FillableWorksheet resource={worksheet("REC-07")} onBack={vi.fn()} />);
    fireEvent.change(screen.getByLabelText("Escolha / atividade"), { target: { value: "Desenhar" } });
    fireEvent.click(screen.getByRole("checkbox", { name: "Pedir ajuda" }));
    expect(screen.getByLabelText("Escolha / atividade")).toHaveValue("Desenhar");
    fireEvent.click(screen.getByRole("button", { name: /Imprimir/ }));
    expect(print).toHaveBeenCalledOnce();
    print.mockRestore();
  });

  it("allows REC-11 opt-out and keeps the non-interpretive notice visible", () => {
    render(<FillableWorksheet resource={worksheet("REC-11")} onBack={vi.fn()} />);
    fireEvent.click(screen.getByRole("checkbox", { name: "Prefiro não marcar" }));
    expect(screen.getByText(/não definem uma emoção, não há resposta certa/i)).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Prefiro não marcar" })).toBeChecked();
  });

  it("offers the beginning, middle, end-or-pause fields for REC-32", () => {
    render(<FillableWorksheet resource={worksheet("REC-32")} onBack={vi.fn()} />);
    expect(screen.getByLabelText("Começo — o que escolho experimentar primeiro?")).toBeInTheDocument();
    expect(screen.getByLabelText("Meio — que passo ou apoio pode vir depois?")).toBeInTheDocument();
    expect(screen.getByLabelText("Fim ou pausa — como quero continuar, mudar ou terminar?")).toBeInTheDocument();
  });
});
