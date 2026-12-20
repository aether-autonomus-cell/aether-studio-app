#!/usr/bin/env node
/** Focused studio-render debug: console + phase text + screenshots. */
import { join } from "node:path";
import { chromium } from "playwright";

const base = process.argv[2] ?? "http://127.0.0.1:8080";
const outDir = join(process.cwd(), "screenshots");

async function launchBrowser() {
  const args = ["--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu"];
  try {
    return await chromium.launch({ headless: true, args });
  } catch {
    const sparticuz = (await import("@sparticuz/chromium")).default;
    const executablePath = await sparticuz.executablePath();
    return await chromium.launch({
      headless: true,
      executablePath,
      args,
      env: { ...process.env, LD_LIBRARY_PATH: "/tmp/al2023libs/lib", FONTCONFIG_PATH: "/tmp/chromium-fonts" },
    });
  }
}

const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const logs = [];
page.on("console", (m) => logs.push(`${m.type()}: ${m.text()}`));
page.on("pageerror", (e) => logs.push(`PAGEERROR: ${e.message}`));
page.on("requestfailed", (r) => logs.push(`REQFAIL: ${r.url()} ${r.failure()?.errorText}`));

await page.goto(base + "/studio", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(1500);

// Watch agent job status via API in parallel
const poll = async () => {
  const r = await page.evaluate(() => fetch("/api/generations?limit=3").then((x) => x.json()));
  return r.generations?.map((g) => `${g.generationId}:${g.status}:${g.errorMessage ?? ""}`).join(" | ");
};
console.log("t0 queue:", await poll());

// Wait up to 25s for the agent job to leave rendering
for (let i = 0; i < 13; i += 1) {
  await page.waitForTimeout(2000);
  console.log(`t${(i + 1) * 2}s queue:`, await poll());
  const body = await page.locator("body").innerText();
  if (!body.includes("Agent render running")) {
    console.log("pill changed at", (i + 1) * 2, "s");
    break;
  }
}
await page.screenshot({ path: join(outDir, "debug-after-wait.png") });

// Manual generate
const ta = page.locator("textarea").first();
await ta.fill("Ocean waves at sunset, dolly out");
const genBtn = page.locator("button", { hasText: "Generate" }).first();
console.log("generate button text:", await genBtn.innerText().catch(() => "MISSING"));
await genBtn.click();
for (let i = 0; i < 20; i += 1) {
  await page.waitForTimeout(1500);
  const body = await page.locator("body").innerText();
  const stage = body.match(/Parsing prompt|Building scene|Directing camera|Grading film|Encoding video|Stop rendering/);
  const hasVideo = (await page.locator("video").count()) > 0;
  const err = body.match(/Canvas 2D[^\n]*|MediaRecorder[^\n]*|Could not encode[^\n]*|aborted[^\n]*/i);
  console.log(`gen t${((i + 1) * 1.5).toFixed(1)}s stage=${stage?.[0] ?? "-"} video=${hasVideo} err=${err?.[0] ?? "-"}`);
  if (hasVideo) break;
  if (err) break;
}
await page.screenshot({ path: join(outDir, "debug-after-generate.png") });
console.log("---- console logs ----");
console.log(logs.slice(-40).join("\n"));
console.log("final queue:", await poll());
await browser.close();
