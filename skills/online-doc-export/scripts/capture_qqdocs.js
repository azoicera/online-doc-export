import fs from "fs";
import path from "path";
import { createRequire } from "module";
import { pathToFileURL } from "url";

const require = createRequire(pathToFileURL(path.join(process.cwd(), "package.json")).href);
const playwrightEntry = require.resolve("playwright");
const playwrightModule = await import(pathToFileURL(playwrightEntry).href);
const { chromium } = playwrightModule.default || playwrightModule;

const projectRoot = process.cwd();
const outputDir = path.join(projectRoot, "output");
const authStatePath = path.join(outputDir, "auth", "qqdocs-state.json");

const targetUrl =
  process.env.QQDOCS_URL ||
  "https://docs.qq.com/doc/DPLACEHOLDERDOCID";
const viewportWidth = Number.parseInt(process.env.VIEWPORT_WIDTH || "1600", 10);
const viewportHeight = Number.parseInt(process.env.VIEWPORT_HEIGHT || "1400", 10);
const deviceScaleFactor = Number.parseInt(
  process.env.DEVICE_SCALE_FACTOR || "2",
  10,
);
const settleMs = Number.parseInt(process.env.SETTLE_MS || "1200", 10);

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function emptyDir(dirPath) {
  ensureDir(dirPath);
  for (const entry of fs.readdirSync(dirPath)) {
    fs.rmSync(path.join(dirPath, entry), { recursive: true, force: true });
  }
}

function getDocId(url) {
  const match = url.match(/\/doc\/([A-Za-z0-9_-]+)/);
  if (!match) {
    throw new Error(`Unable to parse doc id from URL: ${url}`);
  }
  return match[1];
}

function resolveDocOutputDir(docId) {
  const customOutputDir = process.env.QQDOCS_OUTPUT_DIR;
  if (customOutputDir) {
    return path.isAbsolute(customOutputDir)
      ? customOutputDir
      : path.join(projectRoot, customOutputDir);
  }
  return path.join(outputDir, docId);
}

async function waitForAllPages(page) {
  await page.waitForSelector(".melo-page-container-view", { timeout: 60000 });

  let previousCount = 0;
  let stableRounds = 0;
  for (let i = 0; i < 40; i += 1) {
    const currentCount = await page.locator(".melo-page-container-view").count();
    if (currentCount === previousCount && currentCount > 0) {
      stableRounds += 1;
    } else {
      stableRounds = 0;
      previousCount = currentCount;
    }
    if (stableRounds >= 3) {
      break;
    }
    await page.evaluate(() => {
      const scrollable = document.querySelector("#scrollable");
      if (scrollable) {
        scrollable.scrollTop = scrollable.scrollHeight;
      }
    });
    await page.waitForTimeout(250);
  }

  await page.evaluate(() => {
    const scrollable = document.querySelector("#scrollable");
    if (scrollable) {
      scrollable.scrollTop = 0;
    }
  });
  await page.waitForTimeout(500);
}

async function readPageStats(page) {
  return page.evaluate(() => {
    const pageCanvases = Array.from(
      document.querySelectorAll(".melo-page-main-view"),
    );
    const statusText =
      Array.from(document.querySelectorAll("button, div, span"))
        .map((node) => node.textContent?.trim() || "")
        .find((text) => /^第\s*\d+\s*页\s*\/\s*共\s*\d+\s*页$/.test(text)) || "";

    const totalPagesFromStatus = statusText
      ? Number.parseInt(statusText.match(/共\s*(\d+)\s*页/)?.[1] || "0", 10)
      : 0;

    return {
      detectedCanvasPages: pageCanvases.length,
      totalPagesFromStatus,
      canvasBoxes: pageCanvases.map((node, index) => {
        const rect = node.getBoundingClientRect();
        return {
          index,
          width: Math.round(rect.width),
          height: Math.round(rect.height),
          className: node.className,
        };
      }),
    };
  });
}

async function capture() {
  if (!fs.existsSync(authStatePath)) {
    throw new Error(`Missing auth state file: ${authStatePath}`);
  }

  const docId = getDocId(targetUrl);
  const docOutputDir = resolveDocOutputDir(docId);
  const screenshotsDir = path.join(docOutputDir, "screenshots");
  const pdfDir = path.join(docOutputDir, "pdf");
  const metadataPath = path.join(docOutputDir, "capture-metadata.json");

  ensureDir(docOutputDir);
  ensureDir(pdfDir);
  emptyDir(screenshotsDir);

  const browser = await chromium.launch({
    channel: "chrome",
    headless: true,
  });

  const context = await browser.newContext({
    storageState: authStatePath,
    viewport: { width: viewportWidth, height: viewportHeight },
    deviceScaleFactor,
  });

  const page = await context.newPage();
  await page.goto(targetUrl, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForLoadState("networkidle", { timeout: 60000 }).catch(() => {});

  await waitForAllPages(page);

  await page.addStyleTag({
    content: `
      #workbench-header,
      .titlebar,
      .desktop-titlebar-container,
      .desktop-toolbar-container,
      .pc_editorbar_container__1YqjK,
      .pc_leftbar_container__2DKfW,
      .pc_statusbar_container__2M3xT,
      .pc_workbench_sidebar__2vl0e,
      [role="complementary"],
      [aria-label="快捷操作"],
      [aria-label="状态栏"] {
        visibility: hidden !important;
      }
      #scrollable {
        overflow: auto !important;
      }
      body {
        background: #ffffff !important;
      }
    `,
  });

  await page.waitForTimeout(settleMs);

  const stats = await readPageStats(page);
  const totalPages = Math.max(
    stats.detectedCanvasPages,
    stats.totalPagesFromStatus,
  );

  if (!totalPages) {
    throw new Error("No document pages detected.");
  }

  const files = [];
  for (let index = 0; index < totalPages; index += 1) {
    const selector = `.melo-page-main-view.page-${index}`;
    const canvas = page.locator(selector);
    await canvas.waitFor({ state: "visible", timeout: 60000 });
    await canvas.scrollIntoViewIfNeeded();
    await page.waitForTimeout(settleMs);

    const outputName = `page-${String(index + 1).padStart(2, "0")}.png`;
    const outputPath = path.join(screenshotsDir, outputName);
    await canvas.screenshot({ path: outputPath });

    const box = await canvas.boundingBox();
    files.push({
      page: index + 1,
      file: path.relative(projectRoot, outputPath),
      width: box ? Math.round(box.width) : null,
      height: box ? Math.round(box.height) : null,
    });
  }

  const metadata = {
    docId,
    url: targetUrl,
    title: await page.title(),
    capturedAt: new Date().toISOString(),
    outputDir: path.relative(projectRoot, docOutputDir),
    viewport: {
      width: viewportWidth,
      height: viewportHeight,
      deviceScaleFactor,
    },
    zoomStrategy:
      "Document kept at 100% logical zoom; each page is exported via element-level screenshot of the page canvas.",
    totalPages,
    files,
  };

  fs.writeFileSync(metadataPath, `${JSON.stringify(metadata, null, 2)}\n`, "utf8");
  await context.close();
  await browser.close();

  console.log(JSON.stringify(metadata, null, 2));
}

capture().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
