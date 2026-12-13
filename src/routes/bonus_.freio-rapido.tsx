import { createFileRoute } from "@tanstack/react-router";

import { BonusFreioRapido } from "@/components/bonus-freio-rapido";

export const Route = createFileRoute("/bonus_/freio-rapido")({
  head: () => ({
    meta: [
      { title: "Desafio Freio Rápido | Caixa de Ferramentas Terapêuticas TOD" },
      {
        name: "description",
        content: "Jogo interativo e opcional para praticar atenção, escolha e pausa em sessão.",
      },
    ],
  }),
  component: BonusFreioRapido,
});
