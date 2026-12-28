// Browser regression suite. CI installs the optional QA dependencies only.
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";

const base = process.env.QA_URL || "http://127.0.0.1:4173";
mkdirSync("qa-results", { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const reports = [];
try {
  for (const viewport of [{ width: 320, height: 760 }, { width: 390, height: 844 }, { width: 768, height: 1024 }, { width: 1366, height: 900 }]) {
    const context = await browser.newContext({ viewport, reducedMotion: "reduce", colorScheme: "light", permissions: ["clipboard-read", "clipboard-write"] });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.route("**/api/contact", route => route.fulfill({ status: 503, contentType: "application/json", body: '{"error":"not-configured"}' }));
    await page.goto(base);
    await page.locator("#contact").waitFor();
    assert.equal(await page.locator(".work-card").count(), 6);
    const noOverflow = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
    assert.ok(await noOverflow(), "Initial horizontal overflow at " + viewport.width);
    if (viewport.width < 960) {
      await page.getByRole("button", { name: "Open navigation" }).click();
      await page.getByRole("navigation", { name: "Mobile navigation" }).getByRole("link", { name: "Projects" }).click();
      await page.getByRole("button", { name: "Open navigation" }).waitFor();
    } else {
      await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Projects" }).click();
    }
    await page.waitForFunction(() => document.querySelector(".portfolio-nav").classList.contains("portfolio-nav-scrolled"));
    await page.getByRole("button", { name: "AI / ML", exact: true }).click();
    const count = await page.locator(".work-card").count();
    assert.ok(count > 0 && count < 6);
    assert.match(page.url(), /focus=ai-ml/);
    await page.reload();
    await page.locator(".work-card").first().waitFor();
    assert.equal(await page.locator(".work-card").count(), count);
    await page.getByRole("button", { name: "All projects", exact: true }).click();
    assert.equal(await page.locator(".work-card").count(), 6);
    await page.getByRole("button", { name: "Switch to dark mode" }).click();
    assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
    assert.match(await page.locator(".work-card img").first().getAttribute("src"), /current-dark\.webp/);
    await page.getByRole("button", { name: "View details: AI Data Analyst Agent" }).click();
    const projectDialog = page.getByRole("dialog", { name: "AI Data Analyst Agent" , exact: true });
    await projectDialog.waitFor();
    const modalAxe = await new AxeBuilder({page}).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    assert.deepEqual(modalAxe.violations.map(v => v.id), [], "Project overview modal accessibility");
    await projectDialog.getByRole("button", { name: "Enlarge AI Data Analyst Agent screenshot" }).click();
    assert.ok(await page.getByRole("dialog", { name: "AI Data Analyst Agent screenshot" }).isVisible());
    await page.keyboard.press("Escape");
    await page.getByRole("dialog", { name: "AI Data Analyst Agent screenshot" }).waitFor({ state: "hidden" });
    await projectDialog.getByRole("button", {name:"Close project details"}).click();
    await projectDialog.waitFor({state:"hidden"});
    await page.getByRole("button", {name:"View details: Urban Heat Mitigation"}).click();
    const miniDialog=page.getByRole("dialog", {name:"Urban Heat Mitigation", exact:true});
    await miniDialog.waitFor();
    await page.keyboard.press("Escape");
    await miniDialog.waitFor({state:"hidden"});
    await page.getByRole("button", { name: "Open command palette" }).click();
    await page.getByRole("combobox", { name: "Search commands" }).focus();
    await page.keyboard.press("Shift+Tab");
    assert.equal(await page.evaluate(() => document.activeElement.getAttribute("aria-label")), "Close command palette");
    await page.keyboard.press("Tab");
    assert.equal(await page.evaluate(() => document.activeElement.getAttribute("aria-label")), "Search commands");
    await page.getByRole("combobox", { name: "Search commands" }).fill("Run a sort");
    await page.getByRole("option", { name: "Run a sort" }).click();
    await page.getByRole("dialog", { name: "Sort visualizer" }).waitFor();
    assert.ok(await noOverflow(), "Sort dialog overflow at " + viewport.width);
    await page.getByRole("button", { name: "Close", exact: true }).click();
    await page.getByRole("dialog", { name: "Sort visualizer" }).waitFor({ state: "hidden" });
    await page.goto(base + "/#project-ai-data-analyst-agent");
    await page.reload();
    const caseStudy = page.getByRole("dialog", {name:"AI Data Analyst Agent", exact:true});
    await caseStudy.waitFor();
    await caseStudy.getByRole("button", {name:"Evidence", exact:true}).click();
    assert.equal(await caseStudy.locator(".case-metrics li").count(), 3);
    const evidenceAxe = await new AxeBuilder({page}).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    assert.deepEqual(evidenceAxe.violations.map(v => v.id), [], "Project evidence modal accessibility");
    assert.ok(await noOverflow(), "Evidence modal horizontal overflow");
    await caseStudy.getByRole("button", {name:"Demo", exact:true}).click();
    assert.ok(await caseStudy.getByRole("link", {name:"Sample sales CSV"}).isVisible());
    assert.ok(await caseStudy.getByRole("link", {name:"Open live demo"}).isVisible());
    await caseStudy.getByRole("button", {name:"Close project details"}).click();
    await caseStudy.waitFor({state:"hidden"});
    await page.locator("#contact").waitFor();
    await page.getByRole("button", { name: "Send message" }).click();
    assert.equal(await page.locator("#cf-name").getAttribute("aria-invalid"), "true");
    await page.locator("#cf-name").fill("QA Tester");
    await page.locator("#cf-email").fill("qa@example.com");
    await page.locator("#cf-message").fill("Testing local fallback behavior only.");
    await page.getByRole("button", { name: "Send message" }).click();
    await page.getByText("Direct delivery is unavailable.", { exact: false }).waitFor();
    assert.ok(await page.getByRole("link", { name: "Open email draft instead" }).isVisible());
    for (const section of await page.locator("main section").all()) await section.scrollIntoViewIfNeeded();
    assert.ok(await noOverflow(), "Page overflow after reveals at " + viewport.width);
    assert.deepEqual(errors, []);
    // Explicitly exercise the hover state, including intermediate color transitions.
    await page.locator("#contact a.group").nth(1).hover();
    const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    reports.push({ viewport, theme: "dark", violations: axe.violations.map(({ id, impact, description, nodes }) => ({ id, impact, description, nodes: nodes.map(node => node.target) })) });
    await page.screenshot({ path: "qa-results/" + viewport.width + "-dark.png", fullPage: true, animations: "disabled" });
    await page.getByRole("button", { name: "Switch to light mode" }).click();
    await page.locator("#contact a.group").nth(1).hover();
    const lightAxe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    reports.push({ viewport, theme: "light", violations: lightAxe.violations.map(({ id, impact, description, nodes }) => ({ id, impact, description, nodes: nodes.map(node => node.target) })) });
    await page.screenshot({ path: "qa-results/" + viewport.width + "-light.png", fullPage: true, animations: "disabled" });
    console.log("PASS viewport", viewport.width, "responsive + interaction checks");
    await context.close();
  }
  assert.ok(reports.every(report => report.violations.length === 0), "WCAG axe regression; inspect accessibility.json");
} finally {
  writeFileSync("qa-results/accessibility.json", JSON.stringify(reports, null, 2));
  await browser.close();
}
