import { LoaderCircle } from "lucide-react";

/** A centered spinner with a line of text, for a wait we cannot measure. */
export function Loading({ text }: { text: string }) {
  return (
    <div role="status" className="flex flex-1 flex-col items-center justify-center gap-3 py-24">
      <LoaderCircle className="size-8 animate-spin text-primary motion-reduce:animate-none" />
      <p className="text-muted-foreground">{text}</p>
    </div>
  );
}
