import { AlarmClock, Hourglass } from "lucide-react";
import { useTranslation } from "react-i18next";
import { isLow, timeParts } from "@shared/client/time";
import { useNow } from "@/hooks/useNow";
import { cn } from "@/utils/cn";

interface TimeLeftProps {
  deadline: number;
  /** The time per move, which decides when time counts as short. */
  days: number;
  /** Your own clock: short time is shown as a warning. */
  yours?: boolean;
  className?: string;
}

/** The time left until a deadline: short on screen, in full for screen readers. */
export function TimeLeft({ deadline, days, yours = false, className }: TimeLeftProps) {
  const { t } = useTranslation();
  const now = useNow();
  const left = deadline - now;
  const parts = timeParts(left);
  const warn = yours && isLow(left, days);
  const say = (form: "short" | "long") =>
    parts.map(({ unit, value }) => t(`time.${form}.${unit}`, { count: value })).join(" ");
  const Icon = warn ? AlarmClock : Hourglass;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 whitespace-nowrap tabular-nums",
        className,
        warn && "font-semibold text-destructive",
      )}
    >
      <Icon className="size-3.5 shrink-0" aria-hidden="true" />
      <span aria-hidden="true">{say("short")}</span>
      <span className="sr-only">{t("time.left", { time: say("long") })}</span>
    </span>
  );
}
