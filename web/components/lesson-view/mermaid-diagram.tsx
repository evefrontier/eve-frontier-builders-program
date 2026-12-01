"use client";

import { useEffect, useId, useState, useSyncExternalStore } from "react";
import { Plate } from "@/components/ui";

type Mode = "light" | "dark";

const THEME_VARIABLES: Record<Mode, Record<string, string>> = {
  light: {
    background: "#eeeeda",
    primaryColor: "#fafae5",
    primaryTextColor: "#0b0b0b",
    primaryBorderColor: "#0b0b0b",
    secondaryColor: "#e4e4cf",
    secondaryTextColor: "#0b0b0b",
    secondaryBorderColor: "#0b0b0b",
    tertiaryColor: "#ffe9d3",
    tertiaryTextColor: "#0b0b0b",
    tertiaryBorderColor: "#ba3500",
    lineColor: "#0b0b0b",
    textColor: "#0b0b0b",
    clusterBkg: "#e4e4cf",
    clusterBorder: "#ba3500",
    edgeLabelBackground: "#eeeeda",
    actorBkg: "#fafae5",
    actorBorder: "#0b0b0b",
    actorTextColor: "#0b0b0b",
    actorLineColor: "#0b0b0b",
    signalColor: "#0b0b0b",
    signalTextColor: "#0b0b0b",
    noteBkgColor: "#ffe9d3",
    noteTextColor: "#0b0b0b",
    noteBorderColor: "#ba3500",
  },
  dark: {
    background: "#171716",
    primaryColor: "#222220",
    primaryTextColor: "#fafae5",
    primaryBorderColor: "#ff6a33",
    secondaryColor: "#171716",
    secondaryTextColor: "#fafae5",
    secondaryBorderColor: "#ff6a33",
    tertiaryColor: "#460e04",
    tertiaryTextColor: "#fafae5",
    tertiaryBorderColor: "#ff6a33",
    lineColor: "#fafae5",
    textColor: "#fafae5",
    clusterBkg: "#0b0b0b",
    clusterBorder: "#ff6a33",
    edgeLabelBackground: "#171716",
    actorBkg: "#222220",
    actorBorder: "#ff6a33",
    actorTextColor: "#fafae5",
    actorLineColor: "#fafae5",
    signalColor: "#fafae5",
    signalTextColor: "#fafae5",
    noteBkgColor: "#460e04",
    noteTextColor: "#fafae5",
    noteBorderColor: "#ff6a33",
  },
};

function readMode(): Mode {
  const attr = document.documentElement.dataset.theme;
  if (attr === "light" || attr === "dark") return attr;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function serverMode(): Mode {
  return "light";
}

function subscribeMode(onStoreChange: () => void): () => void {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const observer = new MutationObserver(onStoreChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  media.addEventListener("change", onStoreChange);
  return () => {
    observer.disconnect();
    media.removeEventListener("change", onStoreChange);
  };
}

/* Mermaid shares global configuration across renders, so serialize calls to avoid races. */
let renderQueue: Promise<void> = Promise.resolve();
let renderSeq = 0;

function renderMermaid(baseId: string, code: string, mode: Mode): Promise<string> {
  let resolveSvg!: (svg: string) => void;
  let rejectSvg!: (err: unknown) => void;
  const result = new Promise<string>((resolve, reject) => {
    resolveSvg = resolve;
    rejectSvg = reject;
  });

  renderQueue = renderQueue.then(async () => {
    try {
      const { default: mermaid } = await import("mermaid");
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: "strict",
        theme: "base",
        fontFamily: "var(--font-body), sans-serif",
        themeVariables: THEME_VARIABLES[mode],
      });
      const id = `${baseId}-${++renderSeq}`;
      const { svg } = await mermaid.render(id, code);
      resolveSvg(svg);
    } catch (err) {
      rejectSvg(err);
    }
  });

  return result;
}

/** Client-rendered, theme-aware Mermaid diagram with strict security and code fallback. */
export function MermaidDiagram({ code }: { code: string }) {
  const rawId = useId();
  const baseId = `mermaid-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const mode = useSyncExternalStore(subscribeMode, readMode, serverMode);
  const [result, setResult] = useState<{ svg: string | null; failed: boolean }>({ svg: null, failed: false });

  useEffect(() => {
    let cancelled = false;

    renderMermaid(baseId, code, mode)
      .then((svg) => {
        if (!cancelled) setResult({ svg, failed: false });
      })
      .catch(() => {
        if (!cancelled) setResult({ svg: null, failed: true });
      });

    return () => {
      cancelled = true;
    };
  }, [baseId, code, mode]);

  return (
    <Plate corners="tr-bl" cut="sm" className="overflow-hidden">
      <div className="border-b border-line bg-card-secondary px-s py-3xs font-heading text-step--3 font-bold tracking-[0.08em] text-muted uppercase">
        Diagram
      </div>
      {result.svg ? (
        <div
          className="overflow-x-auto p-s [&_svg]:mx-auto [&_svg]:h-auto [&_svg]:max-w-full"
          // securityLevel: "strict" encodes HTML in diagram text and disables click/script handlers
          dangerouslySetInnerHTML={{ __html: result.svg }}
        />
      ) : (
        <pre className="overflow-x-auto p-s font-heading text-step--2 leading-relaxed text-muted">
          <code>{result.failed ? code : "Rendering diagram…"}</code>
        </pre>
      )}
    </Plate>
  );
}
