import { useId } from "react";
import { useTranslation } from "react-i18next";
import { TEMPLATE_NAME_MAX } from "@shared/client/templates";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface TemplateNameFieldProps {
  value: string;
  onChange: (name: string) => void;
}

/** The name of a saved setup. */
export function TemplateNameField({ value, onChange }: TemplateNameFieldProps) {
  const { t } = useTranslation();
  const id = useId();
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{t("templates.name")}</Label>
      <Input
        id={id}
        value={value}
        maxLength={TEMPLATE_NAME_MAX}
        autoComplete="off"
        placeholder={t("templates.namePlaceholder")}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}
