import { Grid3x3, Pencil, Plus, Trash2, Users } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { armyOf } from "@shared/client/templates";
import type { Template } from "@shared/client/templates";
import { CLASSIC_ARMY, armySize, sameArmy } from "@shared/engine";
import { ConfirmButton } from "@/components/common/ConfirmButton";
import { PageTitle } from "@/components/common/PageTitle";
import { Panel } from "@/components/common/Panel";
import { TemplatePreview } from "@/components/templates/TemplatePreview";
import { buttonVariants } from "@/components/ui/button";
import { useFromHere } from "@/hooks/useBack";
import { useChosenMap } from "@/hooks/useChosenMap";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useTemplates } from "@/stores/templates";
import { cn } from "@/utils/cn";

export function TemplatesView() {
  const { t } = useTranslation();
  const templates = useTemplates((state) => state.templates);
  const mapStyle = useChosenMap()?.style;
  const from = useFromHere();
  useDocumentTitle(t("templates.title"));

  const create = (
    <Link
      to="/setups/new"
      state={from}
      className={cn(buttonVariants({ size: "lg" }), "self-start")}
    >
      <Plus />
      {t("templates.new")}
    </Link>
  );

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 py-8">
      <PageTitle title={t("templates.title")} lead={t("templates.lead")} />

      {templates.length === 0 ? (
        <Panel className="items-center gap-3 py-10 text-center">
          <span className="grid size-14 place-items-center rounded-2xl bg-accent text-primary">
            <Grid3x3 className="size-7" aria-hidden="true" />
          </span>
          <h2 className="font-display text-2xl font-bold">{t("templates.empty")}</h2>
          <p className="max-w-md text-muted-foreground">{t("templates.emptyText")}</p>
          <div className="mt-2">{create}</div>
        </Panel>
      ) : (
        <>
          {create}
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {templates.map((template) => (
              <li key={template.id}>
                <TemplateCard template={template} mapStyle={mapStyle} />
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

function TemplateCard({ template, mapStyle }: { template: Template; mapStyle?: string }) {
  const { t } = useTranslation();
  const remove = useTemplates((state) => state.remove);
  const army = armyOf(template.kinds);
  const from = useFromHere();
  return (
    <article className="flex flex-col gap-4 rounded-2xl border bg-card p-4 text-card-foreground shadow-card">
      <div className="p-1">
        <TemplatePreview kinds={template.kinds} mapStyle={mapStyle} />
      </div>
      <div className="flex items-center gap-2">
        <h2
          className="min-w-0 flex-1 truncate font-display text-xl font-bold"
          title={template.name}
        >
          {template.name}
        </h2>
        <Link
          to={`/setups/${template.id}`}
          state={from}
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          <Pencil />
          {t("templates.edit")}
        </Link>
        <ConfirmButton
          variant="ghost"
          size="icon-sm"
          title={t("templates.deleteTitle", { name: template.name })}
          text={t("templates.deleteText")}
          confirm={t("templates.delete")}
          onConfirm={() => remove(template.id)}
        >
          <Trash2 />
          <span className="sr-only">{t("templates.delete")}</span>
        </ConfirmButton>
      </div>
      {!sameArmy(army, CLASSIC_ARMY) && (
        <p className="-mt-2 flex items-center gap-2 text-sm text-muted-foreground">
          <Users className="size-4 shrink-0" aria-hidden="true" />
          {t("army.customCount", { count: armySize(army) })}
        </p>
      )}
    </article>
  );
}
