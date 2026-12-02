"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Smartphone, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";



interface InstallEvent extends Event {
  prompt(): Promise<void>;
}

export function MemberAppStatus({ executive = false }: { executive?: boolean } = {}) {
  const dashboard = executive ? "/exco" : "/me";
  const audience = executive ? "executive" : "member";
  const dismissalKey = `nimeche-${audience}-install-dismissed`;
  const path = usePathname();
  const [dismissed, setDismissed] = useState(false);
  const [offline, setOffline] = useState(false);
  const [install, setInstall] = useState<InstallEvent>();
  const [inBrowser, setInBrowser] = useState(false);
  const [ios, setIos] = useState(false);
  const [waiting, setWaiting] = useState<ServiceWorker>();
  const [guide, setGuide] = useState(false);

  useEffect(() => {
    const network = () => setOffline(!navigator.onLine);
    const installed = () => {
      setInBrowser(false);
      setInstall(undefined);
      setIos(false);
      setGuide(false);
    };
    const available = (event: Event) => {
      event.preventDefault();
      setInstall(event as InstallEvent);
    };
    const ac = new AbortController();
    const options = { signal: ac.signal };
    network();
    window.addEventListener("online", network, options);
    window.addEventListener("offline", network, options);
    window.addEventListener("beforeinstallprompt", available, options);
    window.addEventListener("appinstalled", installed, options);
    const standalone =
      matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone;
    const detectIos = () => {
      try { setDismissed(localStorage.getItem(dismissalKey) === "1"); } catch { /* Storage may be unavailable. */ }
      setInBrowser(!standalone);
      setIos(
        !standalone &&
          (/iPhone|iPad|iPod/.test(navigator.userAgent) ||
            (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1))
      );
    };
    detectIos();
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker
        .register(executive ? "/executive-sw.js" : "/sw.js", { scope: dashboard, updateViaCache: "none" })
        .then((reg) => {
          if (ac.signal.aborted) return;
          const check = () => {
            if (reg.waiting && reg.active) setWaiting(reg.waiting);
          };
          check();
          reg.addEventListener(
            "updatefound",
            () => reg.installing?.addEventListener("statechange", check, options),
            options
          );
          window.addEventListener(
            "focus",
            () => {
              void reg.update().catch(() => {});
            },
            options
          );
        })
        .catch(() => {});
    }
    return () => ac.abort();
  }, [dashboard, dismissalKey, executive]);

  const showInstall = inBrowser && ((path === dashboard && !dismissed) || (!executive && path === "/me/settings"));
  if (!offline && !waiting && !showInstall) return null;
  return (
    <section
      aria-label={`${audience} app`}
      className="bg-primary-subtle text-primary-text px-4 py-3 text-sm sm:px-6"
    >
      {offline && (
        <p role="status">
          You’re offline. Reconnect to view current records or save changes.
        </p>
      )}
      {waiting && (
        <div className="flex flex-wrap items-center gap-3">
          <p>An update is ready. Save any edits before restarting.</p>
          <Button
            size="sm"
            onClick={() => {
              navigator.serviceWorker.addEventListener(
                "controllerchange",
                () => location.reload(),
                { once: true }
              );
              waiting.postMessage("APPLY_UPDATE");
            }}
          >
            Restart and update
          </Button>
        </div>
      )}
      {showInstall && (
        <div className={`relative mx-auto flex max-w-[1120px] flex-wrap items-center justify-between gap-2 ${path === dashboard ? "pr-12" : ""}`}>
          {path === dashboard && (
            <button type="button" aria-label="Dismiss install reminder"
              className="hover:bg-surface absolute top-0 right-0 grid size-11 place-items-center rounded-md"
              onClick={() => {
                setDismissed(true);
                try { localStorage.setItem(dismissalKey, "1"); } catch { /* Keep dismissal in memory. */ }
              }}>
              <X size={18} aria-hidden />
            </button>
          )}
          <p className="font-medium">Open your {audience} dashboard from your home screen.</p>
          <Button
            variant="outline"
            size="sm"
            onClick={async () => {
              if (!install) {
                setGuide(true);
                return;
              }
              try {
                await install.prompt();
              } catch {
                setGuide(true);
              } finally {
                setInstall(undefined);
              }
            }}
          >
            <Smartphone aria-hidden />
            {install && !/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)
              ? `Install ${audience} app`
              : "Install to phone"}
          </Button>
          <Dialog open={guide} onOpenChange={setGuide}>
            <DialogContent>
              <DialogTitle>Install to phone</DialogTitle>
              <DialogDescription>
                Open this {audience} dashboard on the phone you want to use.
              </DialogDescription>
              {ios ? (
                <p>In Safari, tap Share, choose Add to Home Screen, then tap Add.</p>
              ) : (
                <ul className="list-disc space-y-2 pl-5">
                  <li>
                    On Android, open Chrome’s menu and look for Install app or Add to Home
                    screen.
                  </li>
                  <li>On iPhone, open Safari, tap Share, then Add to Home Screen.</li>
                </ul>
              )}
            </DialogContent>
          </Dialog>
        </div>
      )}
    </section>
  );
}
