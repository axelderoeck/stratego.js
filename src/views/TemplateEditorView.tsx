import { useId, useRef, useState, type FormEvent } from "react";
import { ArrowLeft, Check, ChevronsUp, Users } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, useBlocker, useNavigate, useParams, type Blocker } from "react-router";
import { toast } from "sonner";
import { setupBoard } from "@shared/client/game";
import { armyOf, freeName, kindsOf, placementsOf, templateField } from "@shared/client/templates";
import type { Template } from "@shared/client/templates";
import { CLASSIC_ARMY, DEFAULT_MAP, armySize, mapOf, sameArmy } from "@shared/engine";
import type { Field, GameMap, Placement } from "@shared/engine";
import { PageTitle } from "@/components/common/PageTitle";
import { Panel } from "@/components/common/Panel";
import { ArmyTray } from "@/components/game/ArmyTray";
import { Board } from "@/components/game/Board";
import { TemplateNameField } from "@/components/templates/TemplateNameField";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import { useChosenMap } from "@/hooks/useChosenMap";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useDraft } from "@/hooks/useDraft";
import { useSettings } from "@/stores/settings";
import { useTemplates } from "@/stores/templates";
import { cn } from "@/utils/cn";

const BACK = cn(buttonVariants({ variant: "ghost", size: "sm" }), "-ml-3 self-start");

/** The editor's field: one army's rows, in the look of the map chosen for new games. */
const editorMap = (map: GameMap | null, field: Field): GameMap => ({
  ...(map ?? mapOf(DEFAULT_MAP)),
  field,
  areas: [],
});

/** The pieces in square order, to tell whether a setup changed. */
const layoutOf = (placements: Placement[]) =>
  placements
    .map(({ square, kind }) => `${square}:${kind}`)
    .sort()
    .join();

/** Build a new setup (/setups/new) or change a saved one (/setups/:id). */
export function TemplateEditorView() {
  const { id } = useParams();
  const template = useTemplates((state) => state.templates.find((item) => item.id === id));
  if (id && !template) return <TemplateMissing />;
  return <TemplateEditor key={id ?? "new"} template={template ?? null} />;
}

function TemplateEditor({ template }: { template: Template | null }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const formId = useId();
  const chosen = useChosenMap();
  // A saved setup keeps its army; a new one gets the army for new games.
  const [start] = useState(() => {
    const army = template ? armyOf(template.kinds) : (useSettings.getState().army ?? CLASSIC_ARMY);
    const field = templateField(army);
    return {
      army,
      field,
      name:
        template?.name ??
        freeName(
          useTemplates.getState().templates.map((item) => item.name),
          (number) => t("templates.defaultName", { number }),
        ),
      placements: template ? placementsOf(field, "a", template.kinds) : [],
    };
  });
  const { army, field } = start;
  const map = editorMap(chosen, field);
  const [name, setName] = useState(start.name);
  const [draft, actions] = useDraft(() => ({
    side: "a",
    field,
    army,
    placements: start.placements,
    picked: null,
    selected: null,
  }));
  const kinds = kindsOf(field, "a", draft.placements, army);
  const changed = name !== start.name || layoutOf(draft.placements) !== layoutOf(start.placements);
  const saving = useRef(false);
  const blocker = useBlocker(() => changed && !saving.current);
  const title = t(template ? "templates.editTitle" : "templates.newTitle");
  useDocumentTitle(title);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!kinds) return;
    const saved = name.trim() || start.name;
    useTemplates.getState().save({ id: template?.id, name: saved, kinds });
    toast.success(t("templates.saved", { name: saved }));
    saving.current = true;
    navigate("/setups");
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 py-8">
      <div className="flex flex-col gap-2">
        <Link to="/setups" className={BACK}>
          <ArrowLeft />
          {t("templates.back")}
        </Link>
        <PageTitle title={title} />
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="flex flex-col gap-3">
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <ChevronsUp className="size-4 shrink-0" aria-hidden="true" />
            {t("templates.front")}
          </p>
          {!sameArmy(army, CLASSIC_ARMY) && (
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <Users className="size-4 shrink-0" aria-hidden="true" />
              {t("army.customCount", { count: armySize(army) })}
            </p>
          )}
          <div className="p-1.5">
            <Board
              map={map}
              viewer="a"
              pieces={setupBoard(field, "a", draft.placements, false)}
              zone="a"
              selected={draft.selected}
              onSquare={actions.tap}
            />
          </div>
        </div>

        <div className="@container flex flex-col gap-4">
          <Panel>
            <form id={formId} onSubmit={submit}>
              <TemplateNameField value={name} onChange={setName} />
            </form>
          </Panel>
          <Panel
            title={t("game.setup.tray")}
            aside={
              <span className="text-sm text-muted-foreground tabular-nums">
                {t("game.setup.placed", { count: draft.placements.length, total: armySize(army) })}
              </span>
            }
          >
            <ArmyTray
              side="a"
              army={army}
              placements={draft.placements}
              picked={draft.picked}
              selected={draft.selected}
              actions={actions}
            />
          </Panel>
          <div className="flex flex-col gap-2">
            <Button type="submit" form={formId} size="lg" disabled={!kinds}>
              <Check />
              {t("templates.save")}
            </Button>
            {!kinds && (
              <p className="text-center text-sm text-muted-foreground">{t("templates.saveHint")}</p>
            )}
          </div>
        </div>
      </div>

      <LeaveDialog blocker={blocker} />
    </div>
  );
}

/** Asks before leaving the editor with changes that are not saved. */
function LeaveDialog({ blocker }: { blocker: Blocker }) {
  const { t } = useTranslation();
  return (
    <AlertDialog
      open={blocker.state === "blocked"}
      onOpenChange={(open) => {
        if (!open) blocker.reset?.();
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t("templates.leaveTitle")}</AlertDialogTitle>
          <AlertDialogDescription>{t("templates.leaveText")}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t("templates.stay")}</AlertDialogCancel>
          <Button variant="destructive" onClick={() => blocker.proceed?.()}>
            {t("templates.leave")}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function TemplateMissing() {
  const { t } = useTranslation();
  useDocumentTitle(t("templates.missingTitle"));
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-start gap-6 py-16">
      <PageTitle title={t("templates.missingTitle")} lead={t("templates.missingText")} />
      <Link to="/setups" className={buttonVariants({ size: "lg" })}>
        {t("templates.back")}
      </Link>
    </div>
  );
}
