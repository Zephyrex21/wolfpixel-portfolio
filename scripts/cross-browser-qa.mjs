import { chromium, firefox, webkit } from "playwright";
import assert from "node:assert/strict";
const base=process.env.QA_URL || "http://127.0.0.1:4173";
for (const [name,engine] of Object.entries({chromium,firefox,webkit})) {
  const browser=await engine.launch({headless:true});
  try {
    const page=await browser.newPage({viewport:{width:1366,height:900},reducedMotion:"no-preference"});
    const errors=[];
    page.on("pageerror",error=>errors.push(error.message));
    await page.route("https://api.github.com/**",route=>route.fulfill({status:503,body:"{}"}));
    await page.route("**/api/contact",route=>route.fulfill({status:200,contentType:"application/json",body:'{"success":true}'}));
    await page.goto(base);
    await page.locator("#contact").waitFor();
    const counter = page.locator(".oss-stat").first().locator("[data-count-target]");
    await counter.waitFor({state:"attached"});
    assert.equal(await counter.getAttribute("data-count-started"),"false","Offscreen counter has not started");
    assert.equal(await counter.locator("[aria-hidden=true]").textContent(),"0");
    const nav=page.getByRole("navigation",{name:"Main navigation"});
    await nav.getByRole("link",{name:"Contributions"}).click();
    await page.waitForFunction(()=>document.querySelector('nav[aria-label="Main navigation"] [aria-current]')?.textContent==="Contributions");
    assert.match(page.url(),/#contributions$/);
    await page.waitForFunction(() => document.querySelector(".oss-stat [data-count-target]")?.getAttribute("data-count-started") === "true");
    await page.waitForFunction(() => document.querySelector(".oss-stat [data-count-target]")?.getAttribute("data-counting") === "false");
    assert.equal(await counter.locator("[aria-hidden=true]").textContent(),await counter.getAttribute("data-count-target"));
    await counter.hover();
    assert.equal(await counter.getAttribute("data-counting"),"false","Hover must not restart counter");
    await page.locator('[data-oss-featured="pytorch/pytorch"]').click();
    const ossDetails=page.getByRole("dialog",{name:"PyTorch",exact:true});
    await ossDetails.waitFor();
    assert.equal(await ossDetails.locator('[data-contribution-status]').count(),1);
    await page.keyboard.press("Escape");
    await ossDetails.waitFor({state:"hidden"});
    await page.locator("#contributions").getByRole("button",{name:/Show more/}).click();
    const history=page.getByRole("dialog",{name:"Contribution history",exact:true});
    await history.waitFor();
    assert.ok(await history.locator("[data-oss-repository]").count()>6);
    await history.getByRole("button",{name:"Close contribution details"}).click();
    await history.waitFor({state:"hidden"});
    await nav.getByRole("link",{name:"Contact"}).click();
    await page.waitForFunction(()=>document.querySelector('nav[aria-label="Main navigation"] [aria-current]')?.textContent==="Contact");
    await page.locator("#cf-name").fill("QA Tester");
    await page.locator("#cf-email").fill("qa.test@gmail.com");
    await page.locator("#cf-message").fill("Mocked contact workflow, no live email.");
    await page.getByRole("button",{name:"Send message"}).click();
    await page.getByText("Message submitted.",{exact:true}).waitFor();
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    assert.deepEqual(errors,[]);
    console.log("PASS full-motion browser",name);
  } finally { await browser.close(); }
}

