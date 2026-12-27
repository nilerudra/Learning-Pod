import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import react from "@vitejs/plugin-react";
import { build, loadEnv } from "vite";
import { DEFAULT_URL, DESCRIPTION, HOME_TITLE, SITE_NAME, SOCIAL_IMAGE } from "./site.js";

const meta = (key, value, kind = "name") => ({
  tag: "meta",
  attrs: { [kind]: key, content: String(value) },
  injectTo: "head",
});
const og = (key, value) => meta(`og:${key}`, value, "property");

const structuredData = (url, faq) => ({
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": `${url}/#organization`, name: SITE_NAME, url: `${url}/`, logo: `${url}/apple-touch-icon.png` },
    {
      "@type": "WebSite",
      "@id": `${url}/#website`,
      name: SITE_NAME,
      url: `${url}/`,
      description: DESCRIPTION,
      inLanguage: "en",
      publisher: { "@id": `${url}/#organization` },
    },
    {
      "@type": "WebApplication",
      "@id": `${url}/#app`,
      name: SITE_NAME,
      url: `${url}/`,
      description: DESCRIPTION,
      applicationCategory: "EducationalApplication",
      operatingSystem: "Any",
      browserRequirements: "Requires JavaScript",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      publisher: { "@id": `${url}/#organization` },
    },
    {
      "@type": ["WebPage", "FAQPage"],
      "@id": `${url}/#page`,
      url: `${url}/`,
      name: HOME_TITLE,
      description: DESCRIPTION,
      inLanguage: "en",
      isPartOf: { "@id": `${url}/#website` },
      about: { "@id": `${url}/#app` },
      primaryImageOfPage: `${url}${SOCIAL_IMAGE.path}`,
      mainEntity: faq.map(([question, answer]) => ({
        "@type": "Question",
        name: question,
        acceptedAnswer: { "@type": "Answer", text: answer },
      })),
    },
  ],
});

// Day the landing page last changed, according to git. Left out if git can't say.
const lastChanged = (root) => {
  try {
    return execFileSync(
      "git",
      ["log", "-1", "--format=%cs", "--", "src/components/landing", "src/components/Footer.jsx", "fields.json", "seo"],
      { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }
    ).trim();
  } catch {
    return "";
  }
};

// Bundles src/entry-server.jsx for Node, runs it and returns what it exports
const loadEntry = async ({ root, mode }) => {
  const outDir = path.join(root, "node_modules/.cache/prebuilt-home");
  await build({
    configFile: false,
    root,
    mode,
    logLevel: "error",
    publicDir: false,
    define: { __BUILD_YEAR__: new Date().getFullYear() },
    plugins: [react()],
    ssr: { noExternal: true },
    build: { ssr: "src/entry-server.jsx", outDir, emptyOutDir: true },
  });
  const [file] = fs.readdirSync(outDir).filter((name) => name.startsWith("entry-server"));
  return import(pathToFileURL(path.join(outDir, file)).href);
};

// Adds the head tags and, after a build, writes the files search engines and the host need:
//   index.html   the landing page with its content already in it
//   app.html     empty shell for the pages behind the login, marked noindex
//   404.html     the same shell, which the host sends with a 404 status
//   robots.txt, sitemap.xml, and _redirects (Netlify's routing rules)
export default function seo() {
  let config;
  let url;
  let env;
  let appChunk;

  return {
    name: "learning-pod-seo",

    config: () => ({ define: { __BUILD_YEAR__: new Date().getFullYear() } }),

    configResolved(resolved) {
      config = resolved;
      env = loadEnv(config.mode, config.envDir, "VITE_");
      url = (env.VITE_SITE_URL || DEFAULT_URL).replace(/\/+$/, "");
      if (!/^https:\/\/[^/]+$/.test(url)) {
        throw new Error(`VITE_SITE_URL must look like https://example.com, not "${url}"`);
      }
    },

    transformIndexHtml: (html) => ({
      html: html.replace("%SITE_TITLE%", HOME_TITLE).replace("%SITE_DESCRIPTION%", DESCRIPTION),
      tags: [
      meta("robots", "index, follow, max-image-preview:large"),
      { tag: "link", attrs: { rel: "canonical", href: `${url}/` }, injectTo: "head" },
      og("type", "website"),
      og("site_name", SITE_NAME),
      og("title", HOME_TITLE),
      og("description", DESCRIPTION),
      og("url", `${url}/`),
      og("image", `${url}${SOCIAL_IMAGE.path}`),
      og("image:width", SOCIAL_IMAGE.width),
      og("image:height", SOCIAL_IMAGE.height),
      og("image:alt", SOCIAL_IMAGE.alt),
      meta("twitter:card", "summary_large_image"),
      // Optional: codes from Google Search Console and Bing Webmaster Tools
      ...(env.VITE_GOOGLE_VERIFICATION
        ? [meta("google-site-verification", env.VITE_GOOGLE_VERIFICATION)]
        : []),
      ...(env.VITE_BING_VERIFICATION ? [meta("msvalidate.01", env.VITE_BING_VERIFICATION)] : []),
      ],
    }),

    generateBundle(_, bundle) {
      appChunk = Object.values(bundle).find((chunk) =>
        chunk.facadeModuleId?.endsWith("/src/MainLayout.jsx")
      )?.fileName;
    },

    async closeBundle() {
      if (config.command !== "build" || config.build.ssr) return;
      const out = path.resolve(config.root, config.build.outDir);
      const write = (name, text) => fs.writeFileSync(path.join(out, name), text);

      const { renderHome, APP_ROUTES, FAQ } = await loadEntry(config);
      const home = renderHome();

      const page = fs.readFileSync(path.join(out, "index.html"), "utf8");
      const emptyRoot = '<div id="root"></div>';
      if (!page.includes(emptyRoot) || !home.includes("<h1")) {
        throw new Error("The landing page could not be built ahead of time");
      }

      // "<" is escaped so no text can close the script tag early
      const json = JSON.stringify(structuredData(url, FAQ)).replace(/</g, "\\u003c");
      write(
        "index.html",
        page
          .replace("</head>", () => `  <script type="application/ld+json">${json}</script>\n  </head>`)
          .replace(emptyRoot, () => `<div id="root">${home}</div>`)
      );

      const shell = page
        .replace(/<title>.*?<\/title>/s, `<title>${SITE_NAME}</title>`)
        .replace(/^\s*<(?:meta (?:name="(?:description|twitter:[^"]*)"|property="og:)|link rel="canonical").*\n/gm, "")
        .replace(/(<meta name="robots" content=")[^"]*/, "$1noindex")
        .replace("</head>", `  <link rel="modulepreload" crossorigin href="/${appChunk}">\n  </head>`);
      write("app.html", shell);
      write("404.html", shell);

      write("_redirects", APP_ROUTES.map(([route]) => `${route} /app.html 200\n`).join(""));
      // Private pages aren't blocked here: a crawler has to open them to see their noindex
      write("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${url}/sitemap.xml\n`);
      const changed = lastChanged(config.root);
      write(
        "sitemap.xml",
        `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${url}/</loc>${changed ? `\n    <lastmod>${changed}</lastmod>` : ""}
  </url>
</urlset>
`
      );
    },
  };
}
