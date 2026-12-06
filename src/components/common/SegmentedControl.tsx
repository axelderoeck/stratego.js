import { useId, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
  icon?: LucideIcon;
  /** Drawn before the label instead of an icon, such as a color swatch. */
  mark?: ReactNode;
}

interface SegmentedControlProps<T extends string> {
  label: string;
  /** A line under the options that explains the choice. */
  hint?: string;
  value: T;
  options: SegmentOption<T>[];
  onChange: (value: T) => void;
}

/** Pick one of a few options, with a visible label. */
export function SegmentedControl<T extends string>({
  label,
  hint,
  value,
  options,
  onChange,
}: SegmentedControlProps<T>) {
  const id = useId();
  const hintId = `${id}-hint`;
  return (
    <div className="flex flex-col gap-2">
      <span id={id} className="text-sm font-medium">
        {label}
      </span>
      <ToggleGroup
        aria-labelledby={id}
        aria-describedby={hint ? hintId : undefined}
        value={[value]}
        onValueChange={(values) => {
          const next = values[0] as T | undefined;
          if (next) onChange(next);
        }}
        spacing={0}
        variant="outline"
        className="w-full rounded-lg bg-background"
      >
        {options.map(({ value: option, label: text, icon: Icon, mark }) => (
          <ToggleGroupItem
            key={option}
            value={option}
            className="h-11 flex-1 gap-2 text-[0.9375rem] aria-pressed:bg-primary aria-pressed:text-primary-foreground aria-pressed:hover:bg-primary group-data-[spacing=0]/toggle-group:px-3"
          >
            {Icon && <Icon />}
            {mark}
            {text}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      {hint && (
        <p id={hintId} className="text-sm text-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  );
}
