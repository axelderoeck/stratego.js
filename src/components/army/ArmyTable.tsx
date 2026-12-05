import { useTranslation } from "react-i18next";
import { ARMY } from "@shared/engine";
import type { Army } from "@shared/engine";
import { PieceToken } from "@/components/game/PieceToken";

/** Every kind of piece with its rank, ability and count: the classic army unless one is given. */
export function ArmyTable({ army }: { army?: Army }) {
  const { t, i18n } = useTranslation();
  return (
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
                    <span className="text-sm text-muted-foreground">{t(`abilities.${kind}`)}</span>
                  )}
                </span>
              </span>
            </th>
            <td className="text-center font-display text-lg font-semibold tabular-nums">
              {strength || ""}
            </td>
            <td className="text-center tabular-nums">{army ? army[kind] : count}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
