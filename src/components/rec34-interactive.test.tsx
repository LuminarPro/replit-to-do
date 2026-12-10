import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Rec34Interactive } from "./rec34-interactive";

describe("Rec34Interactive", () => {
  it("presents only the activities selected by the professional", () => {
    render(<Rec34Interactive onBack={vi.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: /Desenhar/ }));
    fireEvent.click(screen.getByRole("button", { name: /Construir/ }));
    fireEvent.click(screen.getByRole("button", { name: /Apresentar opções/ }));

    expect(screen.getByRole("heading", { name: "O que você gostaria de fazer?" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Desenhar" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Construir" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Ler ou ouvir história" })).not.toBeInTheDocument();
  });

  it("allows the child to choose another idea or pass without scoring", () => {
    render(<Rec34Interactive onBack={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: /Desenhar/ }));
    fireEvent.click(screen.getByRole("button", { name: /Apresentar opções/ }));

    fireEvent.click(screen.getByRole("button", { name: "Tenho outra ideia" }));
    expect(screen.getByRole("status")).toHaveTextContent("Você pode contar sua ideia à psicóloga.");

    fireEvent.click(screen.getByRole("button", { name: "Prefiro não escolher agora" }));
    expect(screen.getByRole("status")).toHaveTextContent("Tudo bem. Você pode deixar para depois.");
    expect(screen.queryByText(/pontuação|certo|errado/i)).not.toBeInTheDocument();
  });

  it("limits the prepared options to four", () => {
    render(<Rec34Interactive onBack={vi.fn()} />);
    ["Desenhar", "Ler ou ouvir história", "Construir", "Jogo de mesa"].forEach((label) => {
      fireEvent.click(screen.getByRole("button", { name: label }));
    });
    expect(screen.getByRole("button", { name: "Fazer um percurso" })).toBeDisabled();
  });
});

