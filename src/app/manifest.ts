import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "PharmaWeb by Velanture",
    short_name: "PharmaWeb",
    description:
      "Modern multi-tenant pharmacy website, stock transparency, and management platform by Velanture.",
    start_url: "/",
    display: "standalone",
    background_color: "#F3F8FA",
    theme_color: "#087E8B",
    orientation: "portrait-primary",
    icons: [
      {
        src: "/images/hero-fallback.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
