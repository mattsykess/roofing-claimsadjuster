import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, ".");
  function approved(key: string) {
    const value = env[key];
    return value && new URL(value).protocol === "https:"
      ? new URL(value).href
      : "";
  }
  const baseUrl = approved("VITE_CANONICAL_URL");
  const image = approved("VITE_SOCIAL_IMAGE");
  return {
    build: {
      rolldownOptions: {
        input: [
          "index.html",
          "contractors/index.html",
          "homeowners/index.html",
          "how-it-works/index.html",
          "projects/index.html",
          "reviews/index.html",
          "service-areas/index.html",
          "about/index.html",
          "faq/index.html",
          "contact/index.html",
          "increase-my-claim/index.html",
        ],
      },
    },
    plugins: [
      react(),
      {
        name: "wait-for-page-render",
        transformIndexHtml: {
          order: "post",
          handler(html) {
            // Keep the previous page visible while the entry module loads.
            const entry = html.match(
              /<script type="module" src="\/src\/[^"]+"><\/script>/,
            );
            if (entry) {
              const script = entry[0].replace(
                "<script",
                '<script blocking="render"',
              );
              return html
                .replace(entry[0], "")
                .replace("</head>", script + "</head>");
            }
            return html.replace(
              /<script type="module" ([^>]*src="\/assets\/[^>]+)>/,
              '<script type="module" blocking="render" $1>',
            );
          },
        },
      },
      tailwind(),
      {
        name: "approved-metadata",
        transformIndexHtml(_, context) {
          const canonical = baseUrl
            ? new URL(context.path.replace(/index.html$/, ""), baseUrl).href
            : "";
          return [
            ...(canonical
              ? [
                  { tag: "link", attrs: { rel: "canonical", href: canonical } },
                  {
                    tag: "meta",
                    attrs: { property: "og:url", content: canonical },
                  },
                ]
              : []),
            ...(image
              ? [
                  {
                    tag: "meta",
                    attrs: { property: "og:image", content: image },
                  },
                ]
              : []),
          ];
        },
      },
    ],
  };
});
