import { useEffect } from "react";
import { useTranslation } from "react-i18next";

/** Name the browser tab after the page: "Settings · Fogline", or just the app name. */
export function useDocumentTitle(title?: string) {
  const { t } = useTranslation();
  const app = t("app.name");
  useEffect(() => {
    document.title = title ? `${title} · ${app}` : app;
  }, [title, app]);
}
