import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { renderToString } from "react-dom/server";
import App from "../client/src/App";
import { services, faqs } from "../client/src/data/site";
import { validateOrigin } from "./origin.mjs";

interface PageSeo {
  title: string;
  description: string;
  keywords: string[];
  index: boolean;
}
interface SeoConfig {
  origin: string;
  siteName: string;
  language: string;
  locale: string;
  socialImage: { path: string; width: number; height: number; alt: string };
  pages: Record<string, PageSeo>;
  structuredData: {
    organization: { name: string; email: string; slogan: string };
    person: { name: string; jobTitle: string; email: string };
    catalogName: string;
    additionalServices: { title: string; description: string }[];
  };
}

const output = path.resolve("dist/site");
const config = JSON.parse(await readFile(path.resolve("seo.config.json"), "utf8")) as SeoConfig;
const requestedOrigin = process.env.SITE_URL ?? config.origin;
const origin = requestedOrigin ? validateOrigin(requestedOrigin) : "";
const template = await readFile(path.join(output, "index.html"), "utf8");
const routes = [
  { pathname: "/", filename: "index.html" },
  { pathname: "/company-policies", filename: "company-policies/index.html" },
  { pathname: "/thank-you", filename: "thank-you/index.html" },
  // Keep one top-level error document; do not publish /404/index.html as a success route.
  { pathname: "/404", filename: "404.html" },
];

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]!));
}
function meta(name: string, content: string, property = false): string {
  return `<meta ${property ? "property" : "name"}="${escapeHtml(name)}" content="${escapeHtml(content)}" />`;
}
function publicUrl(pathname: string): string {
  return `${origin}${pathname}${["/company-policies", "/thank-you"].includes(pathname) ? "/" : ""}`;
}
function structuredData(pathname: string): Record<string, unknown> {
  const source = config.structuredData;
  const organizationId = origin ? `${origin}/#organization` : "";
  const personId = origin ? `${origin}/#sabina-bakula` : "";
  const provider = organizationId ? { "@id": organizationId } : { "@type": "Organization", name: source.organization.name, email: source.organization.email };
  const allServices = [...services.map(service => ({ title: service.title, description: service.description })), ...source.additionalServices];
  const offeredServices = allServices.map((service, index) => ({
    "@type": "Service",
    ...(origin ? { "@id": `${origin}/#service-${index + 1}` } : {}),
    name: service.title,
    description: service.description,
    serviceType: service.title,
    provider,
  }));
  const organization = {
    "@type": "Organization",
    ...(organizationId ? { "@id": organizationId, url: `${origin}/`, logo: publicUrl("/images/techdocs-logo.png") } : {}),
    ...source.organization,
    founder: personId ? { "@id": personId } : { "@type": "Person", ...source.person },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: source.catalogName,
      itemListElement: offeredServices.map(service => ({ "@type": "Offer", itemOffered: service })),
    },
  };
  const person = {
    "@type": "Person",
    ...(personId ? { "@id": personId, url: `${origin}/#meet-sabina` } : {}),
    ...source.person,
    worksFor: provider,
  };
  const website = { "@type": "WebSite", name: config.siteName, inLanguage: config.language, ...(origin ? { url: `${origin}/`, "@id": `${origin}/#website` } : {}), publisher: provider };
  const faq = { "@type": "FAQPage", inLanguage: config.language, ...(origin ? { "@id": `${origin}/#faq` } : {}), mainEntity: faqs.map(item => ({ "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: item.answer } })) };
  return { "@context": "https://schema.org", "@graph": [website, organization, person, ...offeredServices, ...(pathname === "/" ? [faq] : [])] };
}
function buildHead(pathname: string): string {
  const page = config.pages[pathname];
  if (!page) throw new Error(`Missing SEO settings for ${pathname}.`);
  if (page.title.length < 30 || page.title.length > 60) throw new Error(`Use a 30–60 character title for ${pathname}.`);
  if (page.description.length < 50 || page.description.length > 160) throw new Error(`Use a 50–160 character description for ${pathname}.`);
  if (page.keywords.length < 3 || page.keywords.length > 8) throw new Error(`Use 3–8 keywords for ${pathname}.`);
  const head = [
    `<title>${escapeHtml(page.title)}</title>`,
    meta("description", page.description),
    meta("keywords", page.keywords.join(", ")),
    meta("robots", page.index ? "index, follow, max-image-preview:large" : "noindex, follow"),
    meta("og:type", "website", true),
    meta("og:site_name", config.siteName, true),
    meta("og:locale", config.locale, true),
    meta("og:title", page.title, true),
    meta("og:description", page.description, true),
    meta("twitter:card", "summary_large_image"),
    meta("twitter:title", page.title),
    meta("twitter:description", page.description),
  ];
  // Absolute canonical/share URLs are emitted only from an explicitly configured public origin.
  if (origin) {
    if (page.index) head.push(`<link rel="canonical" href="${escapeHtml(publicUrl(pathname))}" />`);
    head.push(
      meta("og:url", publicUrl(pathname), true),
      meta("og:image", publicUrl(config.socialImage.path), true),
      meta("og:image:type", "image/jpeg", true),
      meta("og:image:width", String(config.socialImage.width), true),
      meta("og:image:height", String(config.socialImage.height), true),
      meta("og:image:alt", config.socialImage.alt, true),
      meta("twitter:url", publicUrl(pathname)),
      meta("twitter:image", publicUrl(config.socialImage.path)),
      meta("twitter:image:alt", config.socialImage.alt),
    );
  }
  if (page.index) {
    const json = JSON.stringify(structuredData(pathname)).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
    head.push(`<script type="application/ld+json">${json}</script>`);
  }
  return `<!--seo:start-->\n    ${head.join("\n    ")}\n    <!--seo:end-->`;
}

if (!template.includes("<!--app-html-->") || !template.includes("<!--seo:start-->") || !template.includes("__SSR_PATH__")) {
  throw new Error("The Vite HTML template is missing its prerender markers. Run a clean pnpm build.");
}
for (const route of routes) {
  const body = renderToString(<App ssrPath={route.pathname} />);
  let html = template
    .replace(/<!--seo:start-->[\s\S]*?<!--seo:end-->/, () => buildHead(route.pathname))
    .replace("__SSR_PATH__", () => escapeHtml(route.pathname))
    .replace("<!--app-html-->", () => body);
  const configuredBase = origin ? `${new URL(origin).pathname.replace(/\/+$/, "")}/` : "";
  const relativeBase = route.filename.includes("/") ? "../" : "./";
  const publicBase = configuredBase || relativeBase;
  html = html.replace('data-base-path="/"', `data-base-path="${escapeHtml(configuredBase || "auto")}"`)
    .replace(/\b(href|src|poster)="\.?\/(?!\/|manus-storage\/)([^"]*)"/g, (_match, attribute, value) => `${attribute}="${escapeHtml(publicBase)}${value}"`);
  const destination = path.join(output, route.filename);
  await mkdir(path.dirname(destination), { recursive: true });
  await writeFile(destination, html, "utf8");
  console.log(`Prerendered ${route.pathname} -> ${route.filename}`);
}

const robots = ["User-agent: *", "Allow: /"];
if (origin) {
  robots.push(`Sitemap: ${origin}/sitemap.xml`);
  const urls = ["/", "/company-policies"].map(pathname => `  <url><loc>${escapeHtml(publicUrl(pathname))}</loc></url>`);
  await writeFile(path.join(output, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`, "utf8");
} else {
  await rm(path.join(output, "sitemap.xml"), { force: true });
  console.warn("SEO origin is empty: this build is domain-neutral, not fully launch-ready SEO. Configure the confirmed HTTPS domain and rebuild to add canonical/social URLs and sitemap.xml.");
}
// Do not disallow auxiliary pages: crawlers need to see their noindex metadata.
await writeFile(path.join(output, "robots.txt"), `${robots.join("\n")}\n`, "utf8");
await writeFile(path.join(output, ".nojekyll"), "", "utf8");

await writeFile(path.join(output, "_redirects"), `# Cloudflare Pages / Netlify: known document rewrites only.\n/company-policies /company-policies/index.html 200\n/company-policies/ /company-policies/index.html 200\n/thank-you /thank-you/index.html 200\n/thank-you/ /thank-you/index.html 200\n# The top-level 404.html supplies the real 404 response for all unmatched paths.\n# No wildcard rewrite, no SPA fallback, and no unsupported Cloudflare 404 rule.\n`, "utf8");
await writeFile(path.join(output, "_headers"), `/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  X-Frame-Options: SAMEORIGIN\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n/fonts/*\n  Cache-Control: public, max-age=604800\n/images/*\n  Cache-Control: public, max-age=86400\n/media/*\n  Cache-Control: public, max-age=604800\n/thank-you\n  X-Robots-Tag: noindex, follow\n/thank-you/*\n  X-Robots-Tag: noindex, follow\n/404.html\n  X-Robots-Tag: noindex, follow\n/404\n  X-Robots-Tag: noindex, follow\n`, "utf8");
// No restrictive CSP: the client-side Web3Forms request must remain available on supported static hosts.
await writeFile(path.join(output, ".htaccess"), `ErrorDocument 404 /404.html\n<IfModule mod_negotiation.c>\n  Options -MultiViews\n</IfModule>\n<IfModule mod_rewrite.c>\n  RewriteEngine On\n  RewriteRule ^company-policies/?$ company-policies/index.html [END]\n  RewriteRule ^thank-you/?$ thank-you/index.html [END]\n  RewriteRule ^404/?$ - [R=404,L]\n  RewriteCond %{REQUEST_FILENAME} !-f\n  RewriteCond %{REQUEST_FILENAME} !-d\n  RewriteRule ^ - [R=404,L]\n</IfModule>\n<IfModule mod_headers.c>\n  Header always set X-Content-Type-Options "nosniff"\n  Header always set Referrer-Policy "strict-origin-when-cross-origin"\n  Header always set X-Frame-Options "SAMEORIGIN"\n</IfModule>\n`, "utf8");
console.log(`Static classic edition ready in ${output}. No domain was bought, connected or published.`);
