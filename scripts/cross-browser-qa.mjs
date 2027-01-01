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
    const nav=page.getByRole("navigation",{name:"Main navigation"});
    await nav.getByRole("link",{name:"Contributions"}).click();
    await page.waitForFunction(()=>document.querySelector('nav[aria-label="Main navigation"] [aria-current]')?.textContent==="Contributions");
    assert.match(page.url(),/#contributions$/);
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
