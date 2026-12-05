import { BookOpen, Grid3x3, Settings } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, NavLink } from "react-router";
import { LogoMark } from "@/components/brand/marks";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/utils/cn";

export function AppHeader() {
  const { t } = useTranslation();
  const links = [
    { to: "/setups", label: t("nav.setups"), Icon: Grid3x3 },
    { to: "/rules", label: t("nav.rules"), Icon: BookOpen },
    { to: "/settings", label: t("nav.settings"), Icon: Settings },
  ];

  return (
    <header className="app-header sticky top-0 z-40 border-b bg-background/90 pt-[env(safe-area-inset-top)] backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 pr-[max(1rem,env(safe-area-inset-right))] pl-[max(1rem,env(safe-area-inset-left))]">
        <Link
          to="/"
          className="-ml-1 flex items-center gap-2.5 rounded-lg p-1 outline-none focus-visible:ring-3 focus-visible:ring-ring/60"
        >
          <LogoMark className="size-8" />
          <span className="font-display text-2xl font-bold tracking-wide">{t("app.name")}</span>
        </Link>
        <nav aria-label={t("nav.main")} className="ml-auto flex items-center gap-1">
          {links.map(({ to, label, Icon }) => (
            <NavLink
              key={to}
              to={to}
              aria-label={label}
              className={({ isActive }) =>
                cn(
                  buttonVariants({ variant: "ghost", size: "icon" }),
                  "sm:w-auto sm:px-3",
                  isActive && "bg-accent",
                )
              }
            >
              <Icon />
              <span className="hidden sm:inline">{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
