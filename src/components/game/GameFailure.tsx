import { SearchX, UsersRound } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { buttonVariants } from "@/components/ui/button";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import type { Failure } from "@shared/client/connection";

/** Why this game cannot be opened, and the way back. */
export function GameFailure({ failure }: { failure: Failure }) {
  const { t } = useTranslation();
  const full = failure === "full";
  const Icon = full ? UsersRound : SearchX;
  const title = t(full ? "game.fullTitle" : "game.notFoundTitle");
  useDocumentTitle(title);
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 px-4 py-20 text-center">
      <span className="grid size-16 place-items-center rounded-2xl bg-accent text-primary">
        <Icon className="size-8" aria-hidden="true" />
      </span>
      <h1 className="font-display text-4xl font-bold">{title}</h1>
      <p className="text-muted-foreground">{t(full ? "game.full" : "game.notFound")}</p>
      <Link to="/" className={buttonVariants({ size: "lg" })}>
        {t("game.backHome")}
      </Link>
    </div>
  );
}
