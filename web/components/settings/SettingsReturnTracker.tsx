"use client";

import { useEffect } from "react";
import { browserStorage } from "@/shared/storage";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export const SETTINGS_RETURN_KEY = "deeptutor:settings-return";

/** Session-only navigation state; never touches a user's configuration. */
export default function SettingsReturnTracker() {
  const router = useRouter();
  const pathname = usePathname();
  // Some pages name their record in the query (a partner's conversation).
  const search = useSearchParams();
  useEffect(() => {
    if (
      !pathname ||
      pathname === "/settings" ||
      pathname.startsWith("/settings/")
    )
      return;
    if (pathname.startsWith("/login") || pathname.startsWith("/register"))
      return;
    // Without the workspace: returning from Settings stays in whichever
    // workspace the tab is in by then, instead of switching back.
    const query = new URLSearchParams(search);
    query.delete("dt_workspace");
    query.delete("workspace");
    try {
      browserStorage.writeRaw(
        "session",
        SETTINGS_RETURN_KEY,
        pathname + (query.size ? `?${query}` : "") + window.location.hash,
      );
    } catch {
      /* Storage can be disabled. Returning home remains available. */
    }
    const openSettings = (event: Event) => {
      event.preventDefault();
      if (!document.querySelector('[aria-modal="true"]')) router.push("/settings");
    };
    window.addEventListener("deeptutor:open-settings", openSettings);
    return () =>
      window.removeEventListener("deeptutor:open-settings", openSettings);
  }, [pathname, router, search]);
  return null;
}
