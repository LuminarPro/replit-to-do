import type { ComponentType } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { Route } from "../routes/entrar";

vi.mock("@tanstack/react-router", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@tanstack/react-router")>()),
  Link: "a",
}));

afterEach(() => vi.unstubAllGlobals());

function openForm() {
  const Entry = Route.options.component as ComponentType;
  render(<Entry />);
  fireEvent.change(screen.getByLabelText("E-mail da compra"), {
    target: { value: "compradora@example.invalid" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Receber código por e-mail" }));
}

it("troca e-mail por código, limita reenvio e permite corrigir o endereço", async () => {
  const api = vi.fn().mockResolvedValueOnce({ status: 202 }).mockResolvedValueOnce({ status: 401 });
  vi.stubGlobal("fetch", api);
  openForm();
  const input = await screen.findByLabelText("Código de 6 dígitos");
  expect(api.mock.calls[0]?.[0]).toBe("/api/acesso/codigo");
  expect(await screen.findByRole("status")).toHaveTextContent(
    "Aguarde até 2 minutos e confira a caixa de Spam/Promoções antes de pedir um novo código.",
  );
  expect(screen.getByRole("button", { name: /Reenviar em/ })).toBeDisabled();
  fireEvent.change(input, { target: { value: "012345" } });
  fireEvent.click(screen.getByRole("button", { name: "Entrar na biblioteca" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Código inválido");
  expect(api.mock.calls[1]?.[0]).toBe("/api/acesso/validar");
  fireEvent.click(screen.getByRole("button", { name: "Trocar e-mail" }));
  expect(screen.getByLabelText("E-mail da compra")).toHaveValue("compradora@example.invalid");
});

it("não promete envio se o serviço estiver desativado", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ status: 503 }));
  openForm();
  expect(await screen.findByRole("alert")).toHaveTextContent("temporariamente indisponível");
  expect(screen.queryByLabelText("Código de 6 dígitos")).toBeNull();
});

it("mostra o estado de código expirado e leva de volta à solicitação", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce({ status: 202 }).mockResolvedValueOnce({ status: 410 }));
  openForm();
  const input = await screen.findByLabelText("Código de 6 dígitos");
  fireEvent.change(input, { target: { value: "123456" } });
  fireEvent.click(screen.getByRole("button", { name: "Entrar na biblioteca" }));
  expect(await screen.findByText("Esse código expirou.")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Pedir novo código" })).toHaveAttribute("href", "/entrar");
});
