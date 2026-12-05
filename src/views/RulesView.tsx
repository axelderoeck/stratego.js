import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { ARMY, mapOf } from "@shared/engine";
import { Panel } from "@/components/common/Panel";
import { PageTitle } from "@/components/common/PageTitle";
import { PieceToken } from "@/components/game/PieceToken";
import { MapPreview } from "@/components/maps/MapPreview";
import { buttonVariants } from "@/components/ui/button";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

const BASICS = ["goal", "setup", "moving", "fights"] as const;
const DETAILS = ["fairPlay", "reading"] as const;
/** A classic field and three special ones, from the same to the most different. */
const SAMPLE_MAPS = ["meadow", "lavaFords", "caravanRoad", "glacierPass"].map(mapOf);

export function RulesView() {
  const { t, i18n } = useTranslation();
  useDocumentTitle(t("rules.title"));

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 py-8">
      <PageTitle title={t("rules.title")} lead={t("rules.intro")} />

      <div className="grid gap-4 sm:grid-cols-2">
        {BASICS.map((key) => (
          <Panel key={key} title={t(`rules.${key}.title`)}>
            <p>{t(`rules.${key}.text`)}</p>
          </Panel>
        ))}
      </div>

      <Panel title={t("rules.army.title")}>
        <table className="w-full text-left">
          <thead className="text-sm text-muted-foreground">
            <tr className="border-b">
              <th scope="col" className="pb-2 font-medium">
                {t("rules.army.piece")}
              </th>
              <th scope="col" className="w-16 pb-2 text-center font-medium">
                {t("rules.army.rank")}
              </th>
              <th scope="col" className="w-16 pb-2 text-center font-medium">
                {t("rules.army.count")}
              </th>
            </tr>
          </thead>
          <tbody>
            {ARMY.map(({ kind, strength, count }) => (
              <tr key={kind} className="border-b last:border-0">
                <th scope="row" className="py-2.5 pr-2 font-normal">
                  <span className="flex items-center gap-3">
                    <PieceToken side="a" kind={kind} className="size-9 shrink-0" />
                    <span className="flex flex-col">
                      <span className="font-semibold">{t(`pieces.${kind}`)}</span>
                      {i18n.exists(`abilities.${kind}`) && (
                        <span className="text-sm text-muted-foreground">
                          {t(`abilities.${kind}`)}
                        </span>
                      )}
                    </span>
                  </span>
                </th>
                <td className="text-center font-display text-lg font-semibold tabular-nums">
                  {strength || ""}
                </td>
                <td className="text-center tabular-nums">{count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>

      <Panel title={t("rules.time.title")}>
        <p>{t("rules.time.text")}</p>
      </Panel>

      <div className="grid gap-4 sm:grid-cols-2">
        {DETAILS.map((key) => (
          <Panel key={key} title={t(`rules.${key}.title`)}>
            <p>{t(`rules.${key}.text`)}</p>
            {key === "reading" && (
              <div className="flex gap-3" aria-hidden="true">
                <PieceToken side="b" kind={null} className="size-10" />
                <PieceToken side="b" kind={null} moved className="size-10" />
                <PieceToken side="b" kind="scout" className="size-10" />
              </div>
            )}
          </Panel>
        ))}
      </div>

      <Panel title={t("rules.maps.title")}>
        <p>{t("rules.maps.text")}</p>
        <ul className="grid grid-cols-2 gap-4 [--preview-size:6rem] sm:grid-cols-4">
          {SAMPLE_MAPS.map((map) => (
            <li key={map.id} className="flex flex-col items-center gap-2 text-center">
              <span className="grid h-(--preview-size) place-items-center p-1">
                <MapPreview map={map} />
              </span>
              <span className="text-sm font-semibold">{t(`maps.names.${map.id}`)}</span>
            </li>
          ))}
        </ul>
      </Panel>

      <Link to="/" className={buttonVariants({ size: "lg", className: "self-start" })}>
        {t("rules.start")}
      </Link>
    </div>
  );
}
