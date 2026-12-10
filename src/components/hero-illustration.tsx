export function HeroIllustration() {
  return (
    <div className="relative mx-auto w-full max-w-[560px]" aria-label="Ilustração abstrata e provisória da caixa TOD" role="img">
      <svg viewBox="0 0 560 500" fill="none" className="h-auto w-full overflow-visible">
        <path d="M101 404C47 342 60 216 128 131c72-90 221-119 308-44 86 74 82 232 8 316-73 83-265 83-343 1Z" fill="var(--hero-blob)" />
        <path d="M117 377c-34-71-7-188 58-249 68-64 181-82 247-25" stroke="var(--foreground)" strokeWidth="2" strokeLinecap="round" strokeDasharray="3 10" opacity=".35" />
        <g transform="rotate(-7 278 257)">
          <rect x="144" y="112" width="275" height="296" rx="26" fill="var(--paper)" stroke="var(--foreground)" strokeWidth="2.5" />
          <rect x="164" y="134" width="235" height="54" rx="14" fill="var(--front-tolerance)" />
          <rect x="164" y="202" width="235" height="54" rx="14" fill="var(--front-rage)" />
          <rect x="164" y="270" width="235" height="54" rx="14" fill="var(--front-opposition)" />
          <rect x="164" y="338" width="112" height="48" rx="14" fill="var(--front-impulsivity)" />
          <rect x="287" y="338" width="112" height="48" rx="14" fill="var(--front-engagement)" />
          <path d="M187 161h86M187 229h112M187 297h76" stroke="var(--foreground)" strokeWidth="5" strokeLinecap="round" opacity=".72" />
          <circle cx="368" cy="161" r="8" fill="var(--paper)" />
          <circle cx="368" cy="229" r="8" fill="var(--paper)" />
          <circle cx="368" cy="297" r="8" fill="var(--paper)" />
        </g>
        <g transform="rotate(8 408 139)">
          <rect x="353" y="76" width="114" height="128" rx="21" fill="var(--coral)" stroke="var(--foreground)" strokeWidth="2.5" />
          <text x="410" y="148" textAnchor="middle" fill="var(--primary-foreground)" fontFamily="var(--font-sans)" fontWeight="800" fontSize="30" letterSpacing="-2">TOD</text>
          <path d="M385 169h50" stroke="var(--primary-foreground)" strokeWidth="3" strokeLinecap="round" opacity=".75" />
        </g>
        <g transform="rotate(-12 108 311)">
          <rect x="60" y="269" width="97" height="86" rx="20" fill="var(--front-impulsivity)" stroke="var(--foreground)" strokeWidth="2.5" />
          <path d="m108 287 7 18 19 2-15 13 5 19-16-10-16 10 5-19-15-13 19-2 7-18Z" fill="var(--paper)" stroke="var(--foreground)" strokeWidth="2" strokeLinejoin="round" />
        </g>
        <circle cx="461" cy="313" r="17" fill="var(--front-engagement)" stroke="var(--foreground)" strokeWidth="2.5" />
        <path d="m465 240 4 12 12 4-12 4-4 12-4-12-12-4 12-4 4-12Z" fill="var(--coral)" stroke="var(--foreground)" strokeWidth="1.5" />
      </svg>
      <span className="absolute bottom-[4%] right-[2%] rounded-full border border-foreground/15 bg-paper px-4 py-2 text-[10px] font-bold uppercase tracking-[0.14em] text-foreground shadow-soft sm:text-xs">
        Arte provisória · não comercial
      </span>
    </div>
  );
}
