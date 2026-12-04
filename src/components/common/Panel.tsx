import { useId, type ReactNode } from "react";
import { cn } from "@/utils/cn";

interface PanelProps {
  title?: string;
  /** Shown at the other end of the title row. */
  aside?: ReactNode;
  className?: string;
  children: ReactNode;
}

/** The card every page builds on. */
export function Panel({ title, aside, className, children }: PanelProps) {
  const id = useId();
  return (
    <section
      aria-labelledby={title ? id : undefined}
      className={cn(
        "flex flex-col gap-4 rounded-2xl border bg-card p-4 text-card-foreground shadow-card sm:p-5",
        className,
      )}
    >
      {(title || aside) && (
        <div className="flex min-h-6 items-center justify-between gap-3">
          {title && (
            <h2 id={id} className="label-caps text-muted-foreground">
              {title}
            </h2>
          )}
          {aside}
        </div>
      )}
      {children}
    </section>
  );
}
