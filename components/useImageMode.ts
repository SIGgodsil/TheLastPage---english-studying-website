"use client";

import { useSyncExternalStore } from "react";
import { imageMode, subscribeSettings, type ImageMode } from "@/lib/settings";

/** The learner's image mode; "auto" on the server and before hydration. */
export function useImageMode(): ImageMode {
  return useSyncExternalStore(subscribeSettings, imageMode, () => "auto");
}
