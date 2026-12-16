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
  const canonical = approved("VITE_CANONICAL_URL");
  const image = approved("VITE_SOCIAL_IMAGE");
  return {
    plugins: [
      react(),
      tailwind(),
      {
        name: "approved-metadata",
        transformIndexHtml() {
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
