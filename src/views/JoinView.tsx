import { useState, type FormEvent } from "react";
import { ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { parseGameCode } from "@shared/client/code";
import { Panel } from "@/components/common/Panel";
import { MenuScreen } from "@/components/menu/MenuScreen";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/** Join a friend's game by its code, or by pasting the invite link. */
export function JoinView() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [invalid, setInvalid] = useState(false);

  function join(event: FormEvent) {
    event.preventDefault();
    const parsed = parseGameCode(code);
    if (parsed) navigate(`/play/${parsed}`, { replace: true });
    else setInvalid(true);
  }

  return (
    <MenuScreen title={t("menu.join.title")} lead={t("menu.join.text")}>
      <Panel>
        <form onSubmit={join} noValidate className="flex flex-col gap-3">
          <Label htmlFor="game-code">{t("home.code")}</Label>
          <Input
            id="game-code"
            value={code}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            aria-invalid={invalid}
            aria-describedby={invalid ? "game-code-error" : undefined}
            className="h-14 text-center font-display text-3xl font-semibold tracking-[0.3em] uppercase"
            onChange={(event) => {
              setCode(event.target.value);
              setInvalid(false);
            }}
          />
          {invalid && (
            <p id="game-code-error" className="text-sm font-medium text-destructive">
              {t("home.codeInvalid")}
            </p>
          )}
          <Button type="submit" size="lg">
            {t("home.joinButton")}
            <ArrowRight />
          </Button>
        </form>
      </Panel>
    </MenuScreen>
  );
}
