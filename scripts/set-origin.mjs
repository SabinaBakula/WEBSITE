import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { validateOrigin } from "./origin.mjs";

const args = process.argv.slice(2);
if (args.length !== 1) {
  console.error("Usage: pnpm seo:set-origin https://YOUR-CONFIRMED-DOMAIN\nTo return to a domain-neutral build: pnpm seo:set-origin --clear");
  process.exitCode = 1;
} else {
  try {
    const origin = args[0] === "--clear" ? "" : validateOrigin(args[0]);
    const configPath = fileURLToPath(new URL("../seo.config.json", import.meta.url));
    const config = JSON.parse(await readFile(configPath, "utf8"));
    config.origin = origin;
    await writeFile(configPath, `${JSON.stringify(config, null, 2)}\n`, "utf8");
    console.log(origin ? `SEO origin set to ${origin}. Run pnpm build next.` : "SEO origin is empty. This build is domain-neutral; set the confirmed domain before launch.");
    console.log("This command does not buy a domain, change DNS or publish the website.");
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}
