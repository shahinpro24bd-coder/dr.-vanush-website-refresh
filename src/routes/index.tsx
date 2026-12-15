import { createFileRoute } from "@tanstack/react-router";
import { SITE_LOGO_URL } from "@/lib/site-content/branding";

/** Home page — rendered from the database copy of the original markup. */
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dr. Vanush Karapetyan | Plastic Surgeon in Yerevan" },
      { name: "description", content: "Dr. Vanush Karapetyan — plastic surgeon in Yerevan. Plastic surgery of the face and body at the Innovative Center of Plastic and Reconstructive Surgery. Free consultation." },
      { property: "og:title", content: "Dr. Vanush Karapetyan | Plastic Surgeon in Yerevan" },
      { property: "og:description", content: "Dr. Vanush Karapetyan — plastic surgeon in Yerevan. Plastic surgery of the face and body at the Innovative Center of Plastic and Reconstructive Surgery. Free consultation." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "preload",
        as: "image",
        href: SITE_LOGO_URL,
        fetchPriority: "high",
      },
    ],
  }),
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { renderSitePage } = await import("@/lib/site-content/render.server");
        return renderSitePage(request, "index");
      },
    },
  },
});
