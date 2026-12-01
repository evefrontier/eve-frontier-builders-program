"use client";

import dynamic from "next/dynamic";
import type { PowerWorkbenchProps } from "./power-workbench";

const LazyPowerWorkbench = dynamic(
  () => import("./power-workbench").then((mod) => mod.PowerWorkbench),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-full flex-1 items-center justify-center p-s text-step--2 text-muted">
        Loading workbench…
      </div>
    ),
  },
);

export function PowerWorkbenchLoader(props: PowerWorkbenchProps) {
  return <LazyPowerWorkbench {...props} />;
}
