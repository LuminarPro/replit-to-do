export function HeroIllustration() {
  return (
    <figure className="mx-auto flex w-full max-w-[560px] items-center justify-center" aria-label="Caixa de ferramentas ilustrada oficial">
      <img src="/interface-art/dashboard-hero.webp" alt="Caixa de ferramentas aberta com cartões de emoções e materiais terapêuticos ilustrados" className="h-auto w-full object-contain" width={960} height={850} fetchPriority="high" />
    </figure>
  );
}