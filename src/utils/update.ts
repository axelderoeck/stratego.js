/**
 * Keep the app in step with the server. An open tab or an installed app keeps
 * running the build it loaded after the server is updated. The server tells
 * every connection its version; on a mismatch the app fetches the new build and
 * reloads, once per server version, so a build that cannot update cannot loop.
 */

const TRIED_KEY = "fogline:reloaded-for";

/** What to do with the server's version: carry on, reload, or carry on after a reload that did not help. */
export function versionAction(server: string, client: string, tried: string | null) {
  if (server === client) return "ok";
  return tried === server ? "stale" : "reload";
}

export function checkVersion(server: string) {
  // In dev, Vite serves the current code and nothing is cached.
  if (import.meta.env.DEV) return;
  try {
    const action = versionAction(server, __APP_VERSION__, sessionStorage.getItem(TRIED_KEY));
    if (action === "ok") sessionStorage.removeItem(TRIED_KEY);
    if (action !== "reload") return;
    sessionStorage.setItem(TRIED_KEY, server);
  } catch {
    return; // No session storage: no guard against a loop, so do not reload.
  }
  void reload();
}

/** Let the service worker fetch the new build (when there is one), then reload. */
async function reload() {
  try {
    const registration = await navigator.serviceWorker?.getRegistration();
    if (registration) {
      await registration.update();
      const next = registration.installing ?? registration.waiting;
      if (next) await activated(next);
    }
  } catch {
    // Reload anyway: without a service worker the server sends the new build.
  }
  location.reload();
}

/** Resolves once a new service worker took over (or gave up), after 15 s at most. */
function activated(worker: ServiceWorker) {
  return new Promise<void>((resolve) => {
    const check = () => {
      if (worker.state === "activated" || worker.state === "redundant") resolve();
    };
    worker.addEventListener("statechange", check);
    setTimeout(resolve, 15_000);
    check();
  });
}
