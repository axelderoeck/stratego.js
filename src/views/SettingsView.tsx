import { Monitor, Moon, Sun } from "lucide-react";
import { useTranslation } from "react-i18next";
import { NAME_MAX } from "@shared/protocol";
import { Panel } from "@/components/common/Panel";
import { PageTitle } from "@/components/common/PageTitle";
import { SegmentedControl } from "@/components/common/SegmentedControl";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { LANGUAGES, LANGUAGE_NAMES } from "@/i18n";
import { useSettings } from "@/stores/settings";

export function SettingsView() {
  const { t } = useTranslation();
  const settings = useSettings();
  useDocumentTitle(t("settings.title"));

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 py-8">
      <PageTitle title={t("settings.title")} />

      <Panel title={t("settings.appearance")}>
        <SegmentedControl
          label={t("settings.theme")}
          value={settings.theme}
          onChange={settings.setTheme}
          options={[
            { value: "system", label: t("settings.themes.system"), icon: Monitor },
            { value: "light", label: t("settings.themes.light"), icon: Sun },
            { value: "dark", label: t("settings.themes.dark"), icon: Moon },
          ]}
        />
        <SegmentedControl
          label={t("settings.language")}
          value={settings.language}
          onChange={settings.setLanguage}
          options={LANGUAGES.map((language) => ({
            value: language,
            label: LANGUAGE_NAMES[language],
          }))}
        />
      </Panel>

      <Panel title={t("settings.player")}>
        <div className="flex flex-col gap-2">
          <Label htmlFor="settings-name">{t("settings.name")}</Label>
          <Input
            id="settings-name"
            value={settings.name}
            maxLength={NAME_MAX}
            autoComplete="nickname"
            aria-describedby="settings-name-hint"
            onChange={(event) => settings.setName(event.target.value)}
          />
          <p id="settings-name-hint" className="text-sm text-muted-foreground">
            {t("settings.nameHint")}
          </p>
        </div>
      </Panel>

      <Panel title={t("settings.about")}>
        <dl className="flex items-baseline justify-between gap-4">
          <dt className="font-medium">{t("settings.version")}</dt>
          <dd className="text-muted-foreground tabular-nums">{__APP_VERSION__}</dd>
        </dl>
        <p className="text-sm text-muted-foreground">{t("settings.storage")}</p>
      </Panel>
    </div>
  );
}
