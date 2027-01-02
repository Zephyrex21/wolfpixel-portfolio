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
    await page.route("https://api.github.com/repos/**/pulls/**", route => route.fulfill({ status: 503, body: "{}" }));
    await page.route("https://api.github.com/users/Zephyrex21", route => route.fulfill({ status: 200, json: { public_repos: 62 } }));
    await page.goto(base);
    await page.locator("#contact").waitFor().catch(async error => { console.error("Page errors:", errors, "Body:", (await page.locator("body").innerText()).slice(-2500)); throw error; });
    await page.waitForFunction(() => Array.from(document.querySelectorAll(".hero-stat [data-count-target]")).some(el => el.getAttribute("data-count-target") === "62"));
    assert.equal(await page.locator(".work-card").count(), 6);
    assert.equal(await page.locator(".portrait-orbit-track").evaluate(el=>getComputedStyle(el).animationName),"none","Reduced motion disables portrait orbit");
    assert.equal(await page.locator(".portrait-orbit-control,.role-pause").count(),0);
    assert.equal(await page.locator(".terminal-line-1").evaluate(el=>getComputedStyle(el).animationName),"none","Reduced motion disables terminal loop");
    assert.ok(await page.getByRole("button", {name:/Copy git clone command for/}).evaluateAll(nodes => nodes.length > 0 && nodes.every(el => el.getBoundingClientRect().width >= 24 && el.getBoundingClientRect().height >= 24)), "CLI copy controls meet the minimum touch target size");
    assert.ok(await page.locator(".hero-stat [data-count-target]").evaluateAll(nodes=>nodes.every(el=>el.getAttribute("data-counting")==="false")));
    assert.equal(await page.locator(".contact-parallax-panel").evaluate(el=>getComputedStyle(el).transform),"none","Reduced motion disables parallax");
    const noOverflow = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
    assert.ok(await noOverflow(), "Initial horizontal overflow at " + viewport.width);
    await page.evaluate(async () => { await document.fonts.ready; });
    assert.deepEqual(await page.locator(".hero-name-line > span").allTextContents(), ["Saurabh", "Raj Shekhar"]);
    assert.ok(await page.locator(".hero-name-line > span").evaluateAll(nodes => nodes.every(el => {
      const range = document.createRange(); range.selectNodeContents(el);
      const rects = range.getClientRects();
      return rects.length === 1 && rects[0].width <= el.clientWidth + 1;
    })), "Hero name fits exactly two lines at " + viewport.width);
    const echo = page.getByRole("button", { name: "Ask ECHO", exact: true });
    await echo.waitFor();
    await echo.focus();
    await page.keyboard.press("Enter");
    assert.equal(await echo.getAttribute("aria-expanded"), "true");
    const echoLink = page.getByRole("link", { name: "Start a conversation" });
    assert.equal(await echoLink.getAttribute("href"), "https://echo-ai-portfolio.vercel.app");
    assert.ok(await noOverflow(), "ECHO preview overflow at " + viewport.width);
    await page.keyboard.press("Tab");
    assert.equal(await page.evaluate(() => document.activeElement.getAttribute("aria-label")), "Close ECHO preview");
    await page.keyboard.press("Escape");
    assert.equal(await echo.getAttribute("aria-expanded"), "false");
    assert.ok(await echo.evaluate(el => el === document.activeElement));
    await page.locator("h1").click();
    await echo.hover();
    await echoLink.waitFor({state:"visible"});
    await page.locator("h1").hover();
    await echoLink.waitFor({state:"hidden"});
    assert.equal((await page.request.get(base + "/favicon.svg?v=2")).status(), 200);
    if (viewport.width < 960) {
      await page.getByRole("button", { name: "Open navigation" }).click();
      await page.getByRole("navigation", { name: "Mobile navigation" }).getByRole("link", { name: "Projects" }).click();
      await page.getByRole("button", { name: "Open navigation" }).waitFor();
    } else {
      await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Projects" }).click();
    }
    await page.waitForFunction(() => document.querySelector(".portfolio-nav").classList.contains("portfolio-nav-scrolled"));
    assert.match(page.url(), /#projects$/);
    if (viewport.width >= 960) {
      const nav = page.getByRole("navigation", {name: "Main navigation"});
      await nav.getByRole("link", {name: "Contributions"}).click();
      await page.waitForFunction(() => document.querySelector('nav[aria-label="Main navigation"] [aria-current]')?.textContent === "Contributions");
      assert.match(page.url(), /#contributions$/);
      await page.goBack();
      await page.waitForFunction(() => document.querySelector('nav[aria-label="Main navigation"] [aria-current]')?.textContent === "Projects");
    }
    await page.getByRole("button", { name: "AI / ML", exact: true }).click();
    const count = await page.locator(".work-card").count();
    assert.ok(count > 0 && count < 6);
    assert.match(page.url(), /focus=ai-ml/);
    await page.reload();
    await page.locator(".work-card").first().waitFor();
    assert.equal(await page.locator(".work-card").count(), count);
    await page.getByRole("button", { name: "All projects", exact: true }).click();
    assert.equal(await page.locator(".work-card").count(), 6);
    const oss = page.locator("#contributions");
    await oss.waitFor();
    const spotlight = oss.locator("[data-oss-featured]");
    assert.deepEqual(await spotlight.evaluateAll(cards => cards.map(card => card.getAttribute("data-oss-featured"))), ["pytorch/pytorch", "scipy/scipy", "sympy/sympy", "jupyter/notebook"]);
    assert.match(await spotlight.first().locator(".oss-stars").textContent(), /106,616\s+stars/);
    const history = oss.locator("[data-oss-history]");
    assert.equal(await history.locator("[data-oss-repository]").count(), 6);
    if (viewport.width >= 900) {
      assert.equal(await history.evaluate(el => getComputedStyle(el).gridTemplateColumns.split(" ").length), 3);
    }
    assert.equal(await oss.locator("[data-contribution-status]").count(), 0, "Details stay out of the main cards");
    await spotlight.first().click();
    const ossDetails = page.getByRole("dialog", { name: "PyTorch", exact: true });
    await ossDetails.waitFor();
    assert.equal(await ossDetails.locator('a[href="https://github.com/pytorch/pytorch/pull/212222"]').count(), 1);
    assert.equal(await ossDetails.locator('a[href="https://github.com/pytorch/pytorch/pull/212414"]').count(), 1);
    assert.equal(await ossDetails.locator('a[href="https://github.com/pytorch/pytorch/issues/201271#issuecomment-8303898062"]').count(), 1);
    assert.equal(await ossDetails.locator('a[href="https://github.com/pytorch/pytorch/issues/212297#issuecomment-8306264857"]').count(), 1);
    assert.equal(await ossDetails.locator("[data-contribution-status]").count(), 4);
    assert.ok(await ossDetails.evaluate(el => el.getBoundingClientRect().width <= innerWidth && el.getBoundingClientRect().height <= innerHeight));
    const ossAxe = await new AxeBuilder({page}).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    assert.deepEqual(ossAxe.violations.map(v => v.id), [], "Contribution modal accessibility");
    await page.keyboard.press("Escape");
    await ossDetails.waitFor({state:"hidden"});
    await page.waitForFunction(() => document.activeElement?.getAttribute("data-oss-featured") === "pytorch/pytorch" && document.body.style.overflow !== "hidden");
    await oss.getByRole("button", { name: /Open PRs/ }).click();
    assert.ok(await history.locator('[data-repository-status="open"]').count() > 0);
    assert.equal(await history.locator('[data-repository-status="merged"]').count(), 0);
    await oss.getByRole("button", { name: /Issue discussions/ }).click();
    assert.ok(await history.locator('[data-repository-status="discussion"]').count() > 0);
    await oss.getByRole("button", { name: /All activity/ }).click();
    const more = oss.getByRole("button", {name:/Show more/});
    await more.click();
    const allHistory = page.getByRole("dialog", {name:"Contribution history",exact:true});
    await allHistory.waitFor();
    const allCards = allHistory.locator("[data-oss-all-history] [data-oss-repository]");
    assert.ok(await allCards.count() > 6, "Full history contains more than six repositories");
    await allCards.first().click();
    const repositoryDialog = page.getByRole("dialog");
    assert.ok(await repositoryDialog.locator("[data-contribution-status]").count() > 0);
    await repositoryDialog.getByRole("button",{name:"All repositories"}).click();
    await allHistory.waitFor();
    await allHistory.getByRole("button",{name:"Close contribution details"}).click();
    await allHistory.waitFor({state:"hidden"});
    await page.waitForFunction(() => document.activeElement?.classList.contains("oss-show-more"));
    assert.ok(await noOverflow(), "Contribution explorer overflow at " + viewport.width);
    const resume = await page.request.get(base + "/assets/resume.pdf?v=20270101");
    assert.equal(resume.status(), 200);
    assert.equal((await resume.body()).subarray(0, 5).toString(), "%PDF-");
    await page.getByRole("button", { name: "Switch to dark mode" }).click();
    assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
    assert.equal(await page.locator(".work-card img").count(), 0, "No inline thumbnails");
    assert.equal(await page.locator(".work-hover-preview").count(), 0);
    const firstProject = page.locator(".work-card").first();
    await page.mouse.move(0,0);
    await firstProject.scrollIntoViewIfNeeded();
    await firstProject.hover();
    assert.equal(await page.locator(".work-hover-preview").count(), 0, "Hover must not load an overlay");
    await page.mouse.move(0,0);
    const stat = oss.locator(".oss-stat").first();
    await stat.hover();
    assert.equal(await stat.locator("[data-count-target]").getAttribute("data-counting"), "false", "Reduced-motion counter stays static");
    await page.mouse.move(0,0);
    assert.equal(await page.locator(".tech-category-card").count(), 6);
    assert.equal(await page.locator(".tech-stack-item").count(), 30);
    const devops = page.getByRole("list", {name:"DevOps & Tooling",exact:true});
    assert.equal(await devops.locator("button").count(),5);
    const positions=await devops.locator("button").evaluateAll(nodes=>nodes.map(el=>el.getBoundingClientRect().top));
    assert.ok(Math.max(...positions)-Math.min(...positions)<2,"DevOps tools share one row");
    const aiSkills=page.getByRole("list",{name:"AI & ML",exact:true});
    assert.equal(await aiSkills.locator("button").count(),7);
    const aiRows=await aiSkills.locator("button").evaluateAll(nodes=>{
      const rows=[];
      for (const el of nodes) {
        const y=el.getBoundingClientRect().top;
        const row=rows.find(r=>Math.abs(r.y-y)<2);
        if(row) row.count++; else rows.push({y,count:1});
      }
      return rows.map(r=>r.count);
    });
    assert.deepEqual(aiRows,viewport.width>=1001?[7]: (aiRows.length===1?[7]:[4,3]),"AI & ML icons use one line or balanced 4+3");
    const boxes=await page.locator(".skill-cluster").evaluateAll(nodes=>nodes.map(el=>({top:el.getBoundingClientRect().top,height:el.getBoundingClientRect().height})));
    if(viewport.width>=1001){
      assert.ok(Math.abs(boxes[3].top-boxes[4].top)<2 && Math.abs(boxes[4].top-boxes[5].top)<2);
      assert.ok(Math.abs(boxes[3].height-boxes[4].height)<2 && Math.abs(boxes[4].height-boxes[5].height)<2);
    }

    const reducedSkill=page.getByRole("button",{name:"React",exact:true});
    await reducedSkill.hover();
    assert.equal(await reducedSkill.locator("span").first().evaluate(el=>getComputedStyle(el).animationName),"none","Reduced motion disables icon animation");
    assert.equal(await reducedSkill.evaluate(el=>getComputedStyle(el).transform),"none","Reduced motion disables icon lift");
    assert.equal(await reducedSkill.locator(".skill-tooltip").evaluate(el=>getComputedStyle(el).visibility),"visible");
    await page.mouse.move(0,0);
    assert.equal(await page.locator(".capability-node-detail").count(),6);
    assert.equal(await page.locator(".tool-row").count(), 4);
    const toolRow=page.locator(".tool-row").first();
    await toolRow.scrollIntoViewIfNeeded();
    await toolRow.hover();
    assert.equal(await toolRow.evaluate(el=>el.style.transform.includes("rotate")),false);
    assert.equal(await page.locator(".tool-spotlight").count(),0);
    assert.notEqual(await toolRow.evaluate(el=>getComputedStyle(el).boxShadow),"none","Tool hover adds border glow");
    const copy=toolRow.getByRole("button",{name:"Copy git clone command for context-engineering-toolkit"});
    await copy.click();
    await toolRow.getByText("Clone command copied",{exact:true}).waitFor({state:"attached"});
    assert.equal(await page.locator("dialog[open]").count(),0,"Copy does not open tool details");
    assert.equal(await toolRow.getByRole("link",{name:/View Repo/}).getAttribute("href"),"https://github.com/Zephyrex21/context-engineering-toolkit");
    await toolRow.getByRole("button",{name:"Tool details: context-engineering-toolkit"}).click();
    const toolDialog=page.getByRole("dialog",{name:"Context Intelligence Studio",exact:true});
    await toolDialog.waitFor();
    assert.equal(await toolDialog.getByRole("heading",{name:"Key capabilities"}).count(),1);
    assert.equal(await toolDialog.getByRole("link",{name:"Documentation"}).count(),1);
    const toolAxe=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21aa"]).analyze();
    assert.deepEqual(toolAxe.violations.map(v=>v.id),[],"Tool dialog accessibility");
    await page.keyboard.press("Escape");
    await toolDialog.waitFor({state:"hidden"});
    if(viewport.width>=960){
      for(const [slug,title] of [["dev-tools-suite","SYNTRA"],["claude-leetcode-helper","Claude LeetCode Helper"],["cors-toolkit","AllowOrigin"]]){
        await page.getByRole("button",{name:"Tool details: "+slug}).click();
        const dialog=page.getByRole("dialog",{name:title,exact:true});
        await dialog.waitFor();
        assert.equal(await dialog.getByRole("heading",{name:"How to use"}).count(),1);
        await page.keyboard.press("Escape");
        await dialog.waitFor({state:"hidden"});
      }
    }

    await page.getByRole("button", { name: "Project details: AI Data Analyst Agent" }).click();
    const projectDialog = page.getByRole("dialog", { name: "AI Data Analyst Agent" , exact: true });
    await projectDialog.waitFor();
    assert.match(await projectDialog.locator(".project-detail-preview img").getAttribute("src"), /current-dark\.webp/);
    assert.match(await projectDialog.locator(".project-detail-preview img").getAttribute("srcset"), /current-dark-640\.webp 640w/);
    await page.waitForFunction(() => document.querySelector(".project-detail-dialog[open] .project-detail-preview img")?.naturalWidth > 0);
    assert.match(await projectDialog.locator(".project-detail-preview img").evaluate(el=>el.currentSrc), /current-dark-640\.webp$/,"Normal-DPR modal loads the smaller identical screenshot");
    assert.equal(await projectDialog.locator(".architecture-layer").count(),4);
    assert.equal(await projectDialog.getByRole("link",{name:"Architecture documentation"}).count(),1);
    assert.ok(await projectDialog.locator(".architecture-diagram").evaluate(el=>el.scrollWidth<=el.clientWidth+1),"Architecture diagram fits");
    const modalAxe = await new AxeBuilder({page}).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    assert.deepEqual(modalAxe.violations.map(v => v.id), [], "Project overview modal accessibility");
    await projectDialog.getByRole("button", { name: "Enlarge AI Data Analyst Agent screenshot" }).click();
    assert.ok(await page.getByRole("dialog", { name: "AI Data Analyst Agent screenshot" }).isVisible());
    assert.match(await page.getByRole("dialog", { name: "AI Data Analyst Agent screenshot" }).locator("img").getAttribute("src"), /current-dark\.webp$/,"Enlarged screenshot retains full resolution");
    await page.keyboard.press("Escape");
    await page.getByRole("dialog", { name: "AI Data Analyst Agent screenshot" }).waitFor({ state: "hidden" });
    await projectDialog.getByRole("button", {name:"Close project details"}).click();
    await projectDialog.waitFor({state:"hidden"});
    await page.getByRole("button", {name:"Project details: Relay Download Manager"}).click();
    const relayDialog=page.getByRole("dialog", {name:"Relay Download Manager", exact:true});
    await relayDialog.waitFor();
    assert.equal(await relayDialog.locator(".architecture-layer").count(),4);
    assert.equal(await relayDialog.locator(".project-detail-preview img").getAttribute("src"), "/screenshots/relay-hero-dark.webp");
    await page.waitForFunction(() => document.querySelector(".project-detail-dialog[open] .project-detail-preview img")?.naturalWidth > 0);
    await relayDialog.getByRole("button",{name:"Close project details"}).click();
    await relayDialog.waitFor({state:"hidden"});
    for (const [title, stem] of [["Cryptex File Sharing","cryptex"],["Relay Download Manager","relay"]]) {
      await page.getByRole("button", {name:"Project details: "+title, exact:true}).click();
      const details = page.getByRole("dialog", {name:title, exact:true});
      await details.waitFor();
      const img = details.locator(".project-detail-preview img");
      assert.equal(await img.getAttribute("src"), "/screenshots/"+stem+"-hero-dark.webp");
      assert.match(await img.getAttribute("srcset"), new RegExp(stem+"-hero-dark-640\\.webp 640w"));
      await page.waitForFunction(() => document.querySelector(".project-detail-dialog[open] .project-detail-preview img")?.naturalWidth > 0);
      await details.getByRole("button",{name:"Close project details"}).click();
      await details.waitFor({state:"hidden"});
    }
    assert.equal(await page.locator(".collection-panel").count(),4);
    assert.equal(await page.locator(".collection-project").count(),13);
    assert.equal(await page.getByRole("button",{name:"Project details: Vision Interpretability Studio"}).count(),1);
    assert.equal(await page.getByRole("button",{name:"Project details: Smart City Fuzzy Platform"}).count(),1);
    assert.equal(await page.getByRole("button",{name:"Project details: Frost Bloom"}).count(),1);
    assert.equal(await page.getByRole("button",{name:"Project details: Roséa"}).count(),1);
    assert.equal(await page.getByRole("button",{name:"Project details: SYNTRA"}).count(),1);
    assert.equal(await page.getByRole("button",{name:"Project details: Mind Forge"}).count(),1);
    assert.equal(await page.getByRole("button",{name:"Project details: RouteLab"}).count(),1);
    assert.equal(await page.getByRole("button",{name:"Project details: CSP Playground"}).count(),1);
    assert.equal(await page.getByRole("button",{name:"Project details: CFG Studio"}).count(),1);
    assert.deepEqual(await page.locator(".collection-highlight .collection-project strong").allTextContents(),["Vision Interpretability Studio","SYNTRA","Frost Bloom","RouteLab"]);
    if(viewport.width>=960){
      for(const [title,slug,live] of [
        ["Vision Interpretability Studio","vision-interpretability-studio","https://vision-interpretability-studio.vercel.app"],
        ["Frost Bloom","frost-bloom","https://frost-bloom-tau.vercel.app"],
        ["SYNTRA","dev-tools-suite","https://dev-tools-suite-xi.vercel.app/"],
        ["RouteLab","routelab-network-routing-simulator","https://routelab-network-routing-simulator.vercel.app/"]
      ]){
        await page.getByRole("button",{name:"Project details: "+title}).click();
        const detail=page.getByRole("dialog",{name:title,exact:true});
        await detail.waitFor();
        assert.equal(await detail.getByRole("link",{name:"Source code"}).getAttribute("href"),"https://github.com/Zephyrex21/"+slug);
        assert.equal(await detail.getByRole("link",{name:"View project"}).getAttribute("href"),live);
        assert.equal(await detail.getByRole("heading",{name:"Scope & limitations"}).count(),1);
        await page.keyboard.press("Escape");
        await detail.waitFor({state:"hidden"});
      }
    }
    await page.getByRole("button", {name:"Project details: Urban Heat Mitigation"}).click();
    const miniDialog=page.getByRole("dialog", {name:"Urban Heat Mitigation", exact:true});
    await miniDialog.waitFor();
    assert.equal(await miniDialog.getByRole("heading",{name:"Key capabilities"}).count(),1);
    assert.equal(await miniDialog.getByRole("link",{name:"Documentation"}).count(),1);
    await page.keyboard.press("Escape");
    await miniDialog.waitFor({state:"hidden"});
    const jsSkill = page.getByRole("button",{name:"JavaScript",exact:true});
    await jsSkill.click();
    assert.equal(await jsSkill.getAttribute("aria-pressed"),"true");
    await jsSkill.locator(".skill-tooltip").waitFor({state:"visible"});
    assert.ok(await noOverflow(), "Skill tooltip overflow");
    await page.getByRole("button",{name:"Applied AI & agents",exact:true}).click();
    const area = page.getByRole("dialog",{name:"Applied AI & agents",exact:true});
    await area.waitFor();
    assert.equal(await area.getByRole("heading",{name:"Engineering focus"}).count(),1);
    await page.keyboard.press("Escape");
    await area.waitFor({state:"hidden"});
    await page.getByRole("button", { name: "Open command palette" }).click();
    await page.waitForFunction(() => document.querySelector("[data-dialog-active]")?.contains(document.querySelector("[aria-label=\"Search commands\"]")));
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
    assert.equal(await caseStudy.locator(".case-metrics li").count(), 4);
    const evidenceAxe = await new AxeBuilder({page}).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    assert.deepEqual(evidenceAxe.violations.map(v => v.id), [], "Project evidence modal accessibility");
    assert.ok(await noOverflow(), "Evidence modal horizontal overflow");
    await caseStudy.getByRole("button", {name:"Demo", exact:true}).click();
    assert.equal(await caseStudy.getByRole("link",{name:/Share independent feedback/}).getAttribute("href"),"https://github.com/Zephyrex21/wolfpixel-portfolio/blob/main/docs/independent-feedback.md");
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
    assert.equal(await page.locator("#cf-email").getAttribute("aria-invalid"), "true");
    await page.getByText("Use a valid @gmail.com address.").waitFor();
    await page.locator("#cf-email").fill("qa.testing@gmail.com");
    await page.locator("#cf-message").fill("Testing local fallback behavior only.");
    await page.getByRole("button", { name: "Send message" }).click();
    await page.getByText("Direct delivery is unavailable.", { exact: false }).waitFor();
    assert.ok(await page.getByRole("link", { name: "Open email draft instead" }).isVisible());
    if(viewport.width>=960){
      let attempts=0;
      await page.unroute("**/api/contact");
      await page.route("**/api/contact",async route=>{
        attempts++;
        await new Promise(resolve=>setTimeout(resolve,150));
        await route.fulfill({status:200,contentType:"application/json",body:"{}"});
      });
      await page.locator("#cf-message").evaluate(el=>{el.form.requestSubmit();el.form.requestSubmit();});
      await page.getByText("Delivery could not be confirmed.",{exact:false}).waitFor();
      assert.equal(attempts,1,"Double-submit is prevented synchronously");
      assert.equal(await page.locator("#cf-message").inputValue(),"Testing local fallback behavior only.","Malformed success response retains draft");
    }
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
    for (const [title, stem] of [["Cryptex File Sharing","cryptex"],["Relay Download Manager","relay"]]) {
      await page.getByRole("button", {name:"Project details: "+title, exact:true}).click();
      const details = page.getByRole("dialog", {name:title, exact:true});
      await details.waitFor();
      const img = details.locator(".project-detail-preview img");
      assert.equal(await img.getAttribute("src"), "/screenshots/"+stem+"-hero-light.webp");
      assert.match(await img.getAttribute("srcset"), new RegExp(stem+"-hero-light-640\\.webp 640w"));
      await page.waitForFunction(() => document.querySelector(".project-detail-dialog[open] .project-detail-preview img")?.naturalWidth > 0);
      await details.getByRole("button",{name:"Close project details"}).click();
      await details.waitFor({state:"hidden"});
    }
    console.log("PASS viewport", viewport.width, "responsive + interaction checks");
    await context.close();
  }
  const touchContext = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: "reduce" });
  const touchPage = await touchContext.newPage();
  await touchPage.goto(base);
  const touchEcho = touchPage.getByRole("button", {name:"Ask ECHO", exact:true});
  await touchEcho.tap();
  assert.equal(await touchEcho.getAttribute("aria-expanded"), "true");
  await touchPage.getByRole("button", {name:"Close ECHO preview"}).tap();
  assert.equal(await touchEcho.getAttribute("aria-expanded"), "false");
  await touchPage.getByRole("button",{name:"Project details: AI Data Analyst Agent"}).tap();
  await touchPage.getByRole("dialog",{name:"AI Data Analyst Agent",exact:true}).waitFor();
  assert.equal(await touchPage.locator(".work-hover-preview").count(),0);
  await touchContext.close();
  assert.ok(reports.every(report => report.violations.length === 0), "WCAG axe regression; inspect accessibility.json");
} finally {
  writeFileSync("qa-results/accessibility.json", JSON.stringify(reports, null, 2));
  await browser.close();
}


