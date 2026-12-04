import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { PageTitle } from "@/components/common/PageTitle";
import { buttonVariants } from "@/components/ui/button";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

export function NotFoundView() {
  const { t } = useTranslation();
  useDocumentTitle(t("notFound.title"));
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-start gap-6 py-16">
      <PageTitle title={t("notFound.title")} lead={t("notFound.text")} />
      <Link to="/" className={buttonVariants({ size: "lg" })}>
        {t("notFound.home")}
      </Link>
    </div>
  );
}
