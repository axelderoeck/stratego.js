import type { ReactNode } from "react";
import { PageTitle } from "@/components/common/PageTitle";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { cn } from "@/utils/cn";

interface MenuScreenProps {
  title: string;
  lead?: string;
  /** Wider than the default for content that needs it. */
  className?: string;
  children: ReactNode;
}

/** A screen below the menu: its title, then its choices or form. */
export function MenuScreen({ title, lead, className, children }: MenuScreenProps) {
  useDocumentTitle(title);
  return (
    <div className={cn("mx-auto flex w-full max-w-xl flex-col gap-6 py-6 sm:py-10", className)}>
      <PageTitle title={title} lead={lead} />
      {children}
    </div>
  );
}
