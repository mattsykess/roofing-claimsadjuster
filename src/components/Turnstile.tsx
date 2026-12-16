import { useEffect, useRef, useState } from "react";
import { site } from "../config/site";

declare global {
  interface Window {
    turnstile?: {
      render(element: HTMLElement, options: Record<string, unknown>): string;
      remove(id: string): void;
    };
  }
}

export function Turnstile({ onToken }: { onToken: (token: string) => void }) {
  const container = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, retry] = useState(0);
  useEffect(() => {
    let active = true;
    let widget: string | undefined;
    const script = document.createElement("script");
    function fail() {
      if (!active) return;
      onToken("");
      setFailed(true);
    }
    const timer = window.setTimeout(fail, 15000);
    function render() {
      if (!active || !container.current) return;
      clearTimeout(timer);
      if (!window.turnstile) return fail();
      try {
        widget = window.turnstile.render(container.current, {
          sitekey: site.turnstile,
          size: container.current.clientWidth < 300 ? "compact" : "flexible",
          "response-field": false,
          retry: "never",
          callback: (token: string) => {
            if (active) {
              setFailed(false);
              onToken(token);
            }
          },
          "expired-callback": () => {
            if (active) onToken("");
          },
          "timeout-callback": fail,
          "error-callback": fail,
        });
      } catch {
        fail();
      }
    }
    if (window.turnstile) render();
    else {
      script.src =
        "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.onload = render;
      script.onerror = fail;
      document.head.append(script);
    }
    return () => {
      active = false;
      clearTimeout(timer);
      if (widget !== undefined) window.turnstile?.remove(widget);
      if (!window.turnstile) script.remove();
    };
  }, [onToken, attempt]);
  return (
    <div className="min-w-0 text-sm">
      <div ref={container} />
      {failed && (
        <p role="alert">
          Verification unavailable.{" "}
          <button
            type="button"
            className="underline"
            onClick={() => {
              setFailed(false);
              retry((n) => n + 1);
            }}
          >
            Retry verification
          </button>{" "}
          or call <a href={site.tel}>{site.phone}</a>.
        </p>
      )}
    </div>
  );
}
