import { ChevronRight, type LucideIcon } from "lucide-react";
import { Link } from "react-router";
import { useFromHere } from "@/hooks/useBack";
import { cn } from "@/utils/cn";

/** A tile that sinks onto its edge when pressed. */
const TILE =
  "group flex h-full items-center rounded-2xl border bg-card text-card-foreground shadow-[0_3px_0_var(--border),0_10px_24px_-14px_var(--shadow)] transition-[background-color,box-shadow,transform] outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/60 active:translate-y-[3px] active:shadow-none motion-reduce:transition-none";

interface MenuButtonProps {
  to: string;
  icon: LucideIcon;
  title: string;
  text: string;
  /** A number to call attention to, such as the games waiting; `text` says what it counts. */
  count?: number;
}

/** A big menu choice: an icon, a title and a line on what it leads to. */
export function MenuButton({ to, icon: Icon, title, text, count = 0 }: MenuButtonProps) {
  const from = useFromHere();
  return (
    <Link to={to} state={from} className={cn(TILE, "min-h-22 gap-4 p-3 pr-4")}>
      <span className="menu-chip grid size-14 shrink-0 place-items-center rounded-xl">
        <Icon className="size-7" aria-hidden="true" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="font-display text-2xl leading-none font-bold">{title}</span>
        <span className="text-sm text-muted-foreground">{text}</span>
      </span>
      {count > 0 && (
        <span
          className="grid h-7 min-w-7 shrink-0 place-items-center rounded-full bg-primary px-2 text-sm font-bold text-primary-foreground tabular-nums"
          aria-hidden="true"
        >
          {count}
        </span>
      )}
      <ChevronRight
        className="size-6 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
        aria-hidden="true"
      />
    </Link>
  );
}

/** A smaller menu choice: an icon over its name. */
export function MenuTile({
  to,
  icon: Icon,
  label,
}: {
  to: string;
  icon: LucideIcon;
  label: string;
}) {
  const from = useFromHere();
  return (
    <Link
      to={to}
      state={from}
      className={cn(
        TILE,
        "min-h-20 flex-col justify-center gap-1.5 px-2 py-3 text-center font-semibold",
      )}
    >
      <Icon className="size-6 text-primary" aria-hidden="true" />
      {label}
    </Link>
  );
}
