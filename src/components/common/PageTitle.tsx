interface PageTitleProps {
  title: string;
  lead?: string;
}

/** The heading at the top of a page. */
export function PageTitle({ title, lead }: PageTitleProps) {
  return (
    <header className="flex flex-col gap-2">
      <h1 className="font-display text-4xl leading-tight font-bold sm:text-5xl">{title}</h1>
      {lead && <p className="max-w-prose text-lg text-muted-foreground">{lead}</p>}
    </header>
  );
}
