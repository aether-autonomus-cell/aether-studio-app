#!/usr/bin/env node
/**
 * KathaRift browser QA — desktop + mobile render audit plus the interactive
 * studio flow (prompt → generate → video result → gallery).
 *
 * Usage: node scripts/kr-qa.mjs [baseUrl]   (default http://127.0.0.1:8080)
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";

const base = process.argv[2] ?? "http://127.0.0.1:8080";
const outDir = join(process.cwd(), "screenshots");
mkdirSync(outDir, { recursive: true });

const report = { ok: true, checks: [], consoleErrors: [], pageErrors: [] };

function check(name, ok, detail) {
  report.checks.push({ name, ok, detail });
  if (!ok) report.ok = false;
}

async function launchBrowser() {
  const args = ["--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu"];
  try {
    return await chromium.launch({ headless: true, args });
  } catch {
    // Fallback: npm-bundled chromium (@sparticuz/chromium) when Playwright's
    // browser download is unavailable in this sandbox. Its shared libs and
    // fonts live in /tmp (see ensureSparticuzLibs) — point the loader at them.
    const sparticuz = (await import("@sparticuz/chromium")).default;
    const executablePath = await sparticuz.executablePath();
    return await chromium.launch({
      headless: true,
      executablePath,
      args,
      env: {
        ...process.env,
        LD_LIBRARY_PATH: "/tmp/al2023libs/lib",
        FONTCONFIG_PATH: "/tmp/chromium-fonts",
      },
    });
  }
}

const browser = await launchBrowser();

async function watch(page, label) {
  page.on("console", (msg) => {
    if (msg.type() === "error" && !msg.location().url.startsWith("https://grok.com/grok-app-builder/")) report.consoleErrors.push(`[${label}] ${msg.text()} ${msg.location().url}`);
  });
  page.on("pageerror", (err) => report.pageErrors.push(`[${label}] ${String(err?.message || err)}`));
}

async function auditPage(url, viewport, shotName, label) {
  const page = await browser.newPage({ viewport });
  await watch(page, label);
  const resp = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 });
  await page.waitForTimeout(2200);
  const status = resp?.status() ?? 0;
  const bodyText = await page.locator("body").innerText().catch(() => "");
  const overflow = await page.evaluate(() => {
    const el = document.documentElement;
    return el.scrollWidth > el.clientWidth + 1;
  });
  const canvases = await page.locator("canvas").count();
  await page.screenshot({ path: join(outDir, shotName), fullPage: false });
  check(`${label} status 200`, status === 200, `got ${status}`);
  check(`${label} has visible text`, bodyText.trim().length > 200, `${bodyText.trim().length} chars`);
  check(`${label} no horizontal overflow`, !overflow);
  return { page, canvases, bodyText };
}

// ————— landing desktop —————
{
  const { page, canvases } = await auditPage(base + "/", { width: 1280, height: 800 }, "landing-desktop.png", "landing/desktop");
  check("landing/desktop has live canvas", canvases >= 1, `${canvases} canvases`);
  check("landing/desktop headline", (await page.content()).includes("Direct the camera"));
  await page.close();
}

// ————— landing mobile —————
{
  const { page, canvases } = await auditPage(base + "/", { width: 390, height: 844 }, "landing-mobile.png", "landing/mobile");
  check("landing/mobile has live canvas", canvases >= 1, `${canvases} canvases`);
  await page.close();
}

// ————— studio: manual generate and disabled agent endpoints —————
{
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await watch(page, "studio");
  const resp = await page.goto(base + "/studio", { waitUntil: "domcontentloaded", timeout: 45000 });
  check("studio status 200", (resp?.status() ?? 0) === 200, `got ${resp?.status()}`);
  const disclosure = await page.locator("body").innerText();
  check("incomplete feature disclosures", ["Incomplete preview", "synthetic", "untested", "disabled", "Automatic model fallback"].every((text) => disclosure.includes(text)));
  await page.waitForTimeout(2500);
  await page.screenshot({ path: join(outDir, "studio-idle.png") });

  // Confirm that the engine status is visible.
  let agentRendered = false;
  try {
    await page.waitForFunction(
      () => document.body.innerText.includes("Agent render running") || document.body.innerText.includes("Engine ready"),
      { timeout: 8000 },
    );
    // Give the 3s clip time to finish (poll gallery via UI switch later).
    await page.waitForTimeout(6000);
    agentRendered = true;
  } catch {
    /* status pill text is cosmetic — gallery proves it */
  }
  check("studio status pill visible", agentRendered);

  // Manual generate flow.
  const textarea = page.locator("textarea").first();
  await textarea.fill("A vast desert dune at golden hour, lone traveler cresting the ridge, hawks circling");
  await page.getByRole("button", { name: "Generate — Free", exact: true }).click();
  // Wait for the result video (5s real-time render + encode).
  const video = page.locator("video").first();
  await video.waitFor({ state: "visible", timeout: 40000 });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: join(outDir, "studio-result.png") });
  const videoSrc = await video.getAttribute("src");
  check("generate produced video element", Boolean(videoSrc && videoSrc.startsWith("blob:")), videoSrc?.slice(0, 24));

  // Download button appeared.
  const dl = page.locator("button", { hasText: "Download" }).first();
  check("download button visible", await dl.isVisible().catch(() => false));

  // Gallery tab shows the manual render.
  await page.locator("button", { hasText: "Gallery" }).first().click();
  await page.waitForTimeout(1500);
  const galleryText = await page.locator("body").innerText();
  const itemsMatch = galleryText.match(/(\d+)\s+items/);
  const items = itemsMatch ? Number(itemsMatch[1]) : 0;
  check("gallery has items", items >= 1, `count=${items}`);
  await page.screenshot({ path: join(outDir, "studio-gallery.png") });

  // Connect tab explains the disabled endpoint.
  await page.locator("button", { hasText: "Connect" }).first().click();
  await page.waitForTimeout(800);
  const connectText = await page.locator("body").innerText();
  check("connect tab shows MCP disabled", connectText.includes("MCP disabled"));
  for (const [path, method] of [["/api/mcp", "GET"], ["/api/mcp", "POST"], ["/api/mcp", "DELETE"], ["/api/generations", "GET"], ["/api/generations", "POST"], ["/api/generations", "PATCH"]]) {
    const result = await page.request.fetch(base + path, { method });
    check(`${method} ${path} disabled`, result.status() === 503, `got ${result.status()}`);
  }
  await page.screenshot({ path: join(outDir, "studio-connect.png") });

  await page.close();
}

await browser.close();

// Only fail the run on console/page errors that are real problems (404 assets etc.).
const ignorable = (e) =>
  e.includes("favicon") || e.includes("manifest.webmanifest") || e.includes("net::ERR_ABORTED") || e.includes("grok-app-builder/extensions.js");
report.consoleErrors = report.consoleErrors.filter((e) => !ignorable(e));
report.pageErrors = report.pageErrors.filter((e) => !ignorable(e));
if (report.consoleErrors.length || report.pageErrors.length) report.ok = false;

const outJson = join(outDir, "kr-qa.json");
writeFileSync(outJson, JSON.stringify(report, null, 2) + "\n");
console.log(JSON.stringify(report, null, 2));
process.exit(report.ok ? 0 : 1);
