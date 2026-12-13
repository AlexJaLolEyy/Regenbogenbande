"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Small per-device display preferences stored in localStorage and applied as <html data-*> before first paint
 * (see the inline script in app/layout.tsx). The default value removes the attribute.
 */
export const DISPLAY_PREFS = {
    surface: { attr: "data-surface", key: "surface", default: "warm", values: ["warm", "cool", "stone"] },
    radius: { attr: "data-radius", key: "radius", default: "standard", values: ["standard", "soft"] },
} as const;

export type DisplayPrefName = keyof typeof DISPLAY_PREFS;

const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => {
    listeners.add(cb);
    return () => listeners.delete(cb);
};

export function useDisplayPref(name: DisplayPrefName) {
    const pref = DISPLAY_PREFS[name];
    const value = useSyncExternalStore(
        subscribe,
        () => (typeof window === "undefined" ? pref.default : localStorage.getItem(pref.key) || pref.default),
        () => pref.default as string
    );
    const setValue = useCallback(
        (next: string) => {
            if (next === pref.default) {
                localStorage.removeItem(pref.key);
                document.documentElement.removeAttribute(pref.attr);
            } else {
                localStorage.setItem(pref.key, next);
                document.documentElement.setAttribute(pref.attr, next);
            }
            listeners.forEach((l) => l());
        },
        [pref]
    );
    return { value, setValue };
}
