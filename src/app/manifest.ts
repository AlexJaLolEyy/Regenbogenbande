import { getSiteUrl } from "@/src/lib/site-url";
import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Regenbogenbande",
    short_name: "Regenbogenbande",
    description: "Private media archive for the Regenbogenbande",
    start_url: "/",
    display: "standalone",
    background_color: "#f5f3ef",
    theme_color: "#f5f3ef",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "48x48",
        type: "image/x-icon",
      },
    ],
    id: getSiteUrl(),
  };
}