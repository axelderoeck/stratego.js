import { useLocation, useMatches, useNavigate } from "react-router";
import { backOf, fromHere } from "@/utils/back";

/** Where this screen's back button leads; its parent comes from the route's handle (router). */
export function useBack() {
  const location = useLocation();
  const handle = useMatches().at(-1)?.handle as { up?: string } | undefined;
  return backOf(location.state, handle?.up);
}

/** The state for a link from this screen, so the next screen's back returns here. */
export const useFromHere = () => fromHere(useLocation().pathname);

/** Leave this screen the way its back button does, without a new history entry. */
export function useGoBack() {
  const back = useBack();
  const navigate = useNavigate();
  return () => {
    if (back?.pop) void navigate(-1);
    else void navigate(back?.to ?? "/", { replace: true });
  };
}
