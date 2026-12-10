import { cn } from "@/lib/utils";
import type { Front } from "@/data/toolbox";

interface FrontIllustrationProps {
  variant: Front["illustration"];
  className?: string;
}

export function FrontIllustration({ variant, className }: FrontIllustrationProps) {
  return (
    <svg
      viewBox="0 0 240 130"
      className={cn("h-auto w-full", className)}
      fill="none"
      aria-hidden="true"
    >
      {variant === "arch" ? (
        <>
          <path d="M54 112V62C54 28 78 12 108 12s54 16 54 50v50" stroke="currentColor" strokeWidth="3" />
          <path d="M77 112V64c0-22 12-33 31-33s31 11 31 33v48" fill="var(--illustration-paper)" stroke="currentColor" strokeWidth="2.5" />
          <path d="M35 112h154" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          <circle cx="177" cy="26" r="9" fill="var(--coral)" />
          <path d="m42 32 3 8 8 3-8 3-3 8-3-8-8-3 8-3 3-8Z" fill="currentColor" />
        </>
      ) : null}
      {variant === "waves" ? (
        <>
          <path d="M26 39c24-25 43 25 67 0s43 25 67 0 43 25 67 0" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          <path d="M26 70c24-25 43 25 67 0s43 25 67 0 43 25 67 0" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          <path d="M26 101c24-25 43 25 67 0s43 25 67 0 43 25 67 0" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          <circle cx="190" cy="90" r="20" fill="var(--illustration-paper)" stroke="currentColor" strokeWidth="2.5" />
          <path d="M181 90h18M190 81v18" stroke="var(--coral)" strokeWidth="3" strokeLinecap="round" />
        </>
      ) : null}
      {variant === "blocks" ? (
        <>
          <rect x="38" y="62" width="56" height="56" rx="12" transform="rotate(-8 38 62)" fill="var(--illustration-paper)" stroke="currentColor" strokeWidth="2.5" />
          <rect x="99" y="18" width="70" height="70" rx="35" fill="var(--coral-soft)" stroke="currentColor" strokeWidth="2.5" />
          <path d="m160 80 47 27-43 13-4-40Z" fill="var(--illustration-paper)" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M26 28h27M39.5 14.5v27" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </>
      ) : null}
      {variant === "path" ? (
        <>
          <path d="M31 104c33 0 22-70 58-70 42 0 22 78 62 78 25 0 29-25 29-45" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeDasharray="5 8" />
          <circle cx="31" cy="104" r="12" fill="var(--illustration-paper)" stroke="currentColor" strokeWidth="2.5" />
          <circle cx="89" cy="34" r="12" fill="var(--coral)" stroke="currentColor" strokeWidth="2.5" />
          <circle cx="151" cy="112" r="12" fill="var(--illustration-paper)" stroke="currentColor" strokeWidth="2.5" />
          <path d="m180 52 13-13 13 13M193 39v45" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : null}
      {variant === "connection" ? (
        <>
          <path d="m62 76 56-42 59 48M62 76l56 32 59-26M118 34v74" stroke="currentColor" strokeWidth="2.5" />
          <circle cx="62" cy="76" r="24" fill="var(--illustration-paper)" stroke="currentColor" strokeWidth="2.5" />
          <circle cx="118" cy="34" r="18" fill="var(--coral-soft)" stroke="currentColor" strokeWidth="2.5" />
          <circle cx="177" cy="82" r="27" fill="var(--illustration-paper)" stroke="currentColor" strokeWidth="2.5" />
          <circle cx="118" cy="108" r="13" fill="var(--coral)" stroke="currentColor" strokeWidth="2.5" />
        </>
      ) : null}
    </svg>
  );
}
