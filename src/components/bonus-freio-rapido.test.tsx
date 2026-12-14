import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to, ...props }: { children: React.ReactNode; to: string }) => <a href={to} {...props}>{children}</a>,
}));

import { BonusFreioRapido } from "@/components/bonus-freio-rapido";

describe("Desafio Freio Rápido", () => {
  it("inicia a rodada e pontua escolhas liberadas", () => {
    render(<BonusFreioRapido />);

    fireEvent.click(screen.getByRole("button", { name: /Verde ou Pare/ }));
    fireEvent.click(screen.getByRole("button", { name: "Começar rodada" }));

    expect(screen.getByRole("group", { name: "Escolha um alvo" })).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole("button", { name: /Estrela|Sol/ })[0]!);
    expect(screen.getByText(/Acertos calmos: 1/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ligar som" })).toHaveAttribute("aria-pressed", "false");
  });

  it("permite pausar e retomar sem encerrar a rodada", () => {
    render(<BonusFreioRapido />);
    fireEvent.click(screen.getByRole("button", { name: "Começar rodada" }));

    fireEvent.click(screen.getByRole("button", { name: /Pausar/ }));
    expect(screen.getByText("Rodada pausada.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Retomar/ }));
    expect(screen.getByRole("group", { name: "Escolha um alvo" })).toBeInTheDocument();
  });

  it("mostra as duas abas de ajuda no setup", () => {
    render(<BonusFreioRapido />);

    fireEvent.click(screen.getByRole("button", { name: "Como jogar" }));
    expect(screen.getByRole("dialog", { name: "Como usar o Desafio Freio Rápido" })).toBeInTheDocument();
    expect(screen.getByText(/Olhe o topo da tela/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: "Como aplicar (Psicóloga)" }));
    expect(screen.getByText(/observar controle de impulso, atenção e reação a troca de regra em 45s/)).toBeInTheDocument();
  });

  it("pausa automaticamente a rodada quando a ajuda é aberta", () => {
    render(<BonusFreioRapido />);
    fireEvent.click(screen.getByRole("button", { name: "Começar rodada" }));

    fireEvent.click(screen.getByRole("button", { name: "Como jogar" }));
    expect(screen.getByText("Rodada pausada.")).toBeInTheDocument();
    expect(screen.getByRole("dialog", { name: "Como usar o Desafio Freio Rápido" })).toBeInTheDocument();
  });
});
