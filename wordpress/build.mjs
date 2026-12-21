import { build, createServer } from "vite";
import { renderToString } from "react-dom/server";
import {
  readFileSync,
  writeFileSync,
  copyFileSync,
  cpSync,
  mkdirSync,
  mkdtempSync,
} from "node:fs";
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";

mkdirSync("release", { recursive: true });
const stage = mkdtempSync("release/build-");
const theme = stage + "/infinite-claims";
const outDir = stage + "/vite";
const result = await build({
  mode: "wordpress",
  base: "./",
  envDir: false,
  build: { outDir },
});
const routes = {};
for (const { fileName } of result.output) {
  if (!fileName.endsWith("index.html")) continue;
  const html = readFileSync(outDir + "/" + fileName, "utf8");
  const slug =
    fileName.split("/").length === 1 ? "home" : fileName.split("/")[0];
  const get = (pattern) => html.match(pattern)[1];
  routes[slug] = {
    title: get(/<title>(.*?)<\/title>/),
    description: get(/name="description"\s+content="([^"]+)"/),
    script: get(/<script [^>]*src="(?:\.\.?\/)*(assets\/[^"]+\.js)"/),
    imports: Array.from(
      html.matchAll(
        /rel="modulepreload"[^>]*href="(?:\.\.?\/)*(assets\/[^"]+\.js)"/g,
      ),
      (m) => m[1],
    ),
    styles: Array.from(
      html.matchAll(
        /rel="stylesheet"[^>]*href="(?:\.\.?\/)*(assets\/[^"]+\.css)"/g,
      ),
      (m) => m[1],
    ),
  };
  if (!routes[slug].styles.length) throw Error(slug);
}
if (Object.keys(routes).length !== 11) throw Error("Missing pages");
// Render the same React trees used by the client. WordPress fills in site-specific
// values at request time, including the current permalink for each page.
const server = await createServer({
  configFile: false,
  envDir: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
const pathFor = (slug) => (slug === "home" ? "/" : "/" + slug + "/");
globalThis.infiniteClaims = {
  assets: "__ICA_ASSETS__",
  urls: Object.fromEntries(
    Object.keys(routes).map((slug) => [
      pathFor(slug),
      "__ICA_URL_" + slug + "__",
    ]),
  ),
};
try {
  const { site } = await server.ssrLoadModule("/src/config/site.ts");
  const sections = await server.ssrLoadModule("/src/sections.tsx");
  mkdirSync(theme + "/views", { recursive: true });
  const defaults = {};
  for (const key of ["phone", "hours", "address", "tel"]) {
    defaults[key] = site[key];
    site[key] = "__ICA_" + key + "__";
  }
  writeFileSync(theme + "/defaults.json", JSON.stringify(defaults));
  for (const slug of Object.keys(routes)) {
    globalThis.infiniteClaims.path = pathFor(slug);
    const entry = readFileSync(
      "." + pathFor(slug) + "index.html",
      "utf8",
    ).match(/src="(\/src\/[^"]+\.tsx)"/)[1];
    await server.ssrLoadModule(entry);
    for (const privacy of ["", "__ICA_PRIVACY__"]) {
      site.privacy = privacy;
      const html = renderToString(sections.initialPage);
      if (!html.includes("<h1")) throw Error("Empty page: " + slug);
      // Standalone HTML would be accessible without WordPress draft checks.
      const literal = html.replaceAll("\\", "\\\\").replaceAll("'", "\\'");
      writeFileSync(
        theme + "/views/" + slug + (privacy ? "-privacy" : "") + ".php",
        "<?php\ndefined('ABSPATH') || exit;\nreturn '" + literal + "';\n",
      );
    }
  }
} finally {
  delete globalThis.infiniteClaims;
  await server.close();
}
// Only WordPress should serve page documents.
cpSync("public", theme + "/build", {
  recursive: true,
  filter: (path) => !path.endsWith("claims-logo.png"),
});
cpSync(outDir + "/assets", theme + "/build/assets", { recursive: true });
writeFileSync(theme + "/routes.json", JSON.stringify(routes, null, 2));
for (const file of ["functions.php", "audit.php", "index.php", "style.css"])
  copyFileSync("wordpress/" + file, theme + "/" + file);
const zip = resolve(stage, "infinite-claims.zip");
if (process.platform === "win32")
  execFileSync("tar", ["-a", "-cf", zip, "-C", stage, "infinite-claims"]);
else execFileSync("zip", ["-qr", zip, "infinite-claims"], { cwd: stage });
const destination = resolve("release/infinite-claims.zip");
copyFileSync(zip, destination);
console.log(destination);
