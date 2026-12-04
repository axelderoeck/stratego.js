import { cn } from "@/utils/cn";

const WAVE = "q2.25-2.2 4.5 0t4.5 0 4.5 0 4.5 0";

/** The Fogline mark: a copper and a cobalt half, with a line of fog between them. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("shrink-0", className)} aria-hidden="true">
      <path d="M2 16v-6a8 8 0 0 1 8-8h12a8 8 0 0 1 8 8v6z" fill="var(--copper)" />
      <path d="M2 16v6a8 8 0 0 0 8 8h12a8 8 0 0 0 8-8v-6z" fill="var(--cobalt)" />
      <g fill="none" stroke="var(--copper-ink)" strokeWidth="2" strokeLinecap="round">
        <path d={`M7 11.5${WAVE}`} opacity="0.55" />
        <path d={`M7 16${WAVE}`} />
        <path d={`M7 20.5${WAVE}`} opacity="0.55" />
      </g>
    </svg>
  );
}

/** Three lines of fog: what you see of an enemy piece until it fights. */
export function FogMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d={`M3 7.5${WAVE}`} />
      <path d={`M3 12${WAVE}`} />
      <path d={`M3 16.5${WAVE}`} />
    </svg>
  );
}
