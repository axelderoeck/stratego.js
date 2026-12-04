import { Copy, Share2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Panel } from "@/components/common/Panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/** The link the opponent needs, with copy and share. */
export function InvitePanel({ code }: { code: string }) {
  const { t } = useTranslation();
  const link = `${location.origin}/play/${code}`;
  const canShare = typeof navigator.share === "function";

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      toast.success(t("game.invite.copied"));
    } catch {
      toast.error(t("game.invite.copyFailed"));
    }
  }

  function share() {
    const text = t("game.invite.shareText");
    navigator.share({ title: t("game.invite.shareTitle"), text, url: link }).catch(() => {
      // Closing the share sheet rejects too: nothing to report.
    });
  }

  return (
    <Panel
      title={t("game.invite.title")}
      aside={
        <span className="font-display text-lg font-bold tracking-[0.2em] tabular-nums">{code}</span>
      }
    >
      <p className="text-muted-foreground">{t("game.invite.text")}</p>
      <Input
        readOnly
        value={link}
        aria-label={t("game.invite.link")}
        onFocus={(event) => event.currentTarget.select()}
      />
      <div className="flex flex-wrap gap-2">
        <Button className="flex-1" onClick={copy}>
          <Copy />
          {t("game.invite.copy")}
        </Button>
        {canShare && (
          <Button variant="outline" className="flex-1" onClick={share}>
            <Share2 />
            {t("game.invite.share")}
          </Button>
        )}
      </div>
    </Panel>
  );
}
