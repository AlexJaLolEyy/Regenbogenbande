import type { Route } from "next";

/** Cast dynamic paths for typed routes until hrefs are fully static. */
export function asRoute(href: string): Route {
  return href as Route;
}