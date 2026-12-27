import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { EDITORIAL_EASE } from "~/lib/motion";

/**
 * Graceful service worker registration & update prompt.
 * Only executes in the browser so SSR stays completely clean.
 * Uses vite-plugin-pwa's `registerSW` with `registerType: "prompt"`.
 */
export function PwaUpdateBanner() {
  const [needRefresh, setNeedRefresh] = useState(false);
  const [offlineReady, setOfflineReady] = useState(false);
  const [updateFn, setUpdateFn] = useState<((reloadPage?: boolean) => Promise<void>) | null>(
    null
  );

  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
      return;
    }

    let cancelled = false;

    import("virtual:pwa-register")
      .then(({ registerSW }) => {
        if (cancelled) return;

        const updateSW = registerSW({
          immediate: true,
          onNeedRefresh() {
            if (!cancelled) {
              setNeedRefresh(true);
            }
          },
          onOfflineReady() {
            if (!cancelled) {
              setOfflineReady(true);
              window.setTimeout(() => {
                if (!cancelled) setOfflineReady(false);
              }, 4200);
            }
          },
          onRegisterError(error) {
            if (import.meta.env.DEV) {
              console.warn("[PWA] Service worker registration failed:", error);
            }
          },
        });

        setUpdateFn(() => updateSW);
      })
      .catch(() => {
        // Ignore in dev environments where SW module isn't active
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const visible = needRefresh || offlineReady;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 14 }}
          transition={{ duration: 0.32, ease: EDITORIAL_EASE }}
          className="fixed right-[max(1rem,var(--safe-right))] bottom-[max(1rem,var(--safe-bottom))] left-[max(1rem,var(--safe-left))] z-[var(--z-banner)] mx-auto flex max-w-md items-center justify-between gap-4 border-2 border-[var(--color-foreground)] bg-[var(--color-background)] px-4 py-3 text-[var(--color-foreground)]"
        >
          <p className="type-annotation text-[var(--color-foreground)]">
            {needRefresh
              ? "A fresh edition is ready."
              : "Ready to open offline."}
          </p>
          <div className="flex shrink-0 items-center gap-2">
            {needRefresh && (
              <button
                type="button"
                onClick={() => updateFn?.(true)}
                className="cursor-pointer bg-[var(--color-primary)] px-3 py-1.5 font-[var(--font-display)] text-xs font-bold tracking-wide text-[var(--color-on-primary)] uppercase transition-opacity hover:opacity-90 active:opacity-80"
              >
                Update
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setNeedRefresh(false);
                setOfflineReady(false);
              }}
              aria-label="Dismiss notification"
              className="cursor-pointer px-2 py-1 font-[var(--font-display)] text-xs font-bold text-[var(--color-foreground-muted)] uppercase transition-colors hover:text-[var(--color-foreground)]"
            >
              Close
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
