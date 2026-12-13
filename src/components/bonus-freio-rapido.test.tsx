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
});
