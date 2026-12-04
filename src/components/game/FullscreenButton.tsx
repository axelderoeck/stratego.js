import { useEffect } from "react";
import { Maximize, Minimize } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { exitFullscreen, useFullscreen } from "@/hooks/useFullscreen";

/** Lets the game fill the whole screen, where the browser allows it. */
export function FullscreenButton() {
  const { t } = useTranslation();
  const { active, supported, toggle } = useFullscreen();
  // Full screen belongs to the game: leaving the game leaves it too.
  useEffect(() => exitFullscreen, []);

  if (!supported) return null;
  const label = t(active ? "game.fullscreen.exit" : "game.fullscreen.enter");
  return (
    <Button
      variant="outline"
      size="icon"
      className="shrink-0"
      aria-label={label}
      title={label}
      onClick={toggle}
    >
      {active ? <Minimize /> : <Maximize />}
    </Button>
  );
}
