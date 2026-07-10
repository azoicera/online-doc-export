import fs from "fs";
import path from "path";
import { createRequire } from "module";
import { pathToFileURL } from "url";
import { createInterface } from "readline/promises";
import { stdin as input, stdout as output } from "process";

const require = createRequire(pathToFileURL(path.join(process.cwd(), "package.json")).href);
const playwrightEntry = require.resolve("playwright");
const playwrightModule = await import(pathToFileURL(playwrightEntry).href);
const { chromium } = playwrightModule.default || playwrightModule;

const projectRoot = process.cwd();
const outputDir = path.join(projectRoot, "output");
const authDir = path.join(outputDir, "auth");
const authStatePath = path.join(authDir, "qqdocs-state.json");
const targetUrl = process.env.QQDOCS_URL || "https://docs.qq.com/doc/DPLACEHOLDERDOCID";

fs.mkdirSync(authDir, { recursive: true });

const browser = await chromium.launch({
  channel: "chrome",
  headless: false,
});
const context = await browser.newContext();
const page = await context.newPage();

await page.goto(targetUrl, { waitUntil: "domcontentloaded", timeout: 60000 });

const rl = createInterface({ input, output });
await rl.question(
  "Complete Tencent Docs login in the opened browser, then press Enter here to save auth state. ",
);
rl.close();

await context.storageState({ path: authStatePath });
await browser.close();

console.log(`Saved auth state to ${path.relative(projectRoot, authStatePath)}`);
