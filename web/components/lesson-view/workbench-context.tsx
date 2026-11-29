"use client";

import { createContext, useContext } from "react";

const WorkbenchContext = createContext<(() => void) | null>(null);

export const WorkbenchProvider = WorkbenchContext.Provider;

/** Returns a callback that opens and focuses the Workbench pane (or sheet on small screens). */
export function useOpenWorkbench() {
  return useContext(WorkbenchContext);
}
