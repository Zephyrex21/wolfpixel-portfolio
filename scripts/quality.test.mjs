import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { flagshipProjects, showcasedProjectCount } from "../src/data/projects.ts";
import { miniProjectDetails } from "../src/data/moreProjectDetails.ts";
import { projectCollections } from "../src/data/projectCollections.ts";
import { moreProjects } from "../src/data/moreProjects.ts";
import { developerTools } from "../src/data/developerTools.ts";
import { architectureFor } from "../src/data/projectArchitectures.ts";
import { projectTracks, projectEvidence } from "../src/data/caseStudies.ts";
import { validationFor, projectValidation } from "../src/data/projectValidation.ts";
import { projectAnchor, projectShareUrl, readProjectTrack, updateTrackUrl } from "../src/utils/projectLinks.ts";
import { contributions, contributionCount, contributionGroups, mergedRepositoryCount, repositoryStars, featuredContributionGroups, isUpstreamPR } from "../src/data/contributions.ts";
import { profile } from "../src/data/profile.ts";
import { requestSignal } from "../src/utils/requestSignal.ts";
import { refreshContributions } from "../src/utils/contributionRefresh.ts";
import contact, { isGmailAddress as isServerGmailAddress } from "../api/contact.ts";
import { isGmailAddress } from "../src/utils/contactEmail.ts";

const origin = "https://saurabhraj.is-a.dev";
test("project inventory, stable anchors, and unique repository links", () => {
  const all = [...flagshipProjects, ...moreProjects];
  assert.equal(showcasedProjectCount, all.length);
  assert.equal(flagshipProjects.find(project => project.codeLink.endsWith('/cryptex-file-sharing'))?.title, 'Cryptex File Sharing');
  assert.equal(new Set(all.map(p => p.codeLink)).size, all.length);
  assert.equal(new Set(all.map(p => projectAnchor(p.codeLink))).size, all.length);
  for (const project of all) {
    assert.equal(new URL(project.link).protocol, "https:");
    assert.equal(new URL(project.codeLink).hostname, "github.com");
  }
});
test("all secondary projects appear exactly once with complete popup contents",()=>{
  const ids = projectCollections.flatMap(group=>group.ids);
  assert.equal(moreProjects.length,13);
  assert.equal(new Set(ids).size,13);
  assert.deepEqual([...ids].sort(),moreProjects.map(project=>project.codeLink.split("/").at(-1)).sort());
  assert.ok(ids.every(id=>miniProjectDetails[id]?.features.length>=3 && miniProjectDetails[id].flow.length>=3 && miniProjectDetails[id].limitation));
});
test("each developer tool has repository-backed details and unique actions",()=>{
  assert.equal(developerTools.length,4);
  assert.equal(new Set(developerTools.map(tool=>tool.name)).size,4);
  for(const tool of developerTools){
    assert.equal(tool.link,"https://github.com/Zephyrex21/"+tool.name);
    assert.ok(tool.title && tool.capabilities.length>=3 && tool.stack.length>=3 && tool.usage && tool.limitation);
    if(tool.live) assert.equal(new URL(tool.live).protocol,"https:");
  }
});
test("every flagship has both preview files and an evidence case", () => {
  for (const project of flagshipProjects) {
    assert.ok(project.image);
    for (const theme of ["light", "dark"]) assert.ok(existsSync("public" + project.image[theme]), project.image[theme]);
    const evidence = projectEvidence(project.codeLink);
    assert.ok(evidence);
    assert.ok(evidence.architecture.length >= 3 && evidence.links.length > 0);
    const diagram = architectureFor(project.codeLink);
    assert.ok(diagram && diagram.layers.length === 4 && diagram.note && diagram.source.startsWith(project.codeLink));
    assert.ok(diagram.layers.every(layer=>layer.nodes.length>=2 && layer.nodes.every(node=>node.title && node.detail)));
    assert.ok(diagram.layers.slice(0,-1).every(layer=>layer.next));
    assert.ok(evidence.qualifier && evidence.tradeOff);
  }
});
test("first four flagship previews use current theme-specific captures", () => {
  for (const project of flagshipProjects.slice(0, 4)) {
    for (const theme of ["light", "dark"]) assert.match(project.image[theme], new RegExp("current-" + theme + "\\.webp$"));
    assert.notEqual(project.image.light, project.image.dark);
  }
});
test("responsive previews preserve original screenshots and have smaller derivatives", () => {
  for (const project of flagshipProjects) {
    for (const theme of ["light", "dark"]) {
      const original = "public" + project.image[theme];
      if (!original.endsWith(".webp")) continue;
      const reduced = original.replace(".webp", "-640.webp");
      assert.ok(existsSync(reduced), reduced);
      assert.ok(readFileSync(reduced).length < readFileSync(original).length, reduced);
    }
  }
  assert.ok(readFileSync("public/assets/photo-cutout-640.webp").length < readFileSync("public/assets/photo-cutout.webp").length);
  for (const font of ["funnel-sans", "jost", "jetbrains-mono"]) assert.ok(existsSync("public/fonts/" + font + "-latin.woff2"));
});
test("each flagship has scoped source-linked evidence and a guided demo", () => {
  assert.equal(Object.keys(projectValidation).length, flagshipProjects.length);
  for (const project of flagshipProjects) {
    const validation = validationFor(project.codeLink);
    assert.ok(validation && validation.metrics.length >= 2);
    assert.ok(validation.limitation.length > 20);
    assert.ok(validation.demo.steps.length >= 3 && validation.demo.expected);
    for (const metric of validation.metrics) {
      assert.ok(metric.value && metric.label && metric.scope);
      const url = new URL(metric.href);
      assert.ok(["github.com", "api.github.com"].includes(url.hostname));
      assert.ok(url.pathname.includes(new URL(project.codeLink).pathname));
    }
    if (validation.demo.asset) assert.ok(existsSync("dist" + validation.demo.asset.href));
  }
});
test("latest flagship evidence retains benchmark failures and release limitations", () => {
  const relay = "https://github.com/Zephyrex21/relay-download-manager";
  const analyst = "https://github.com/Zephyrex21/ai-data-analyst-agent";
  assert.match(projectEvidence(relay).evidence, /9\.4\.1/);
  assert.equal(validationFor(relay).metrics[0].value, "9.4.1");
  assert.ok(validationFor(relay).metrics.some(m => m.href.endsWith("53164596989")));
  assert.match(architectureFor(relay).note, /unencrypted HLS\/DASH VOD/);
  assert.ok(validationFor(analyst).metrics.some(m => m.value === "12/20 correct" && m.scope.includes("0/8") && m.scope.includes("4/4")));
  assert.ok(validationFor(analyst).metrics.some(m => m.value === "5/8 correct"));
  assert.ok(existsSync("docs/engineering-notes.md"));
  assert.ok(existsSync("docs/independent-feedback.md"));
});
test("the synthetic demonstration has a reproducible answer", () => {
  const lines = readFileSync("public/demo/sales.csv", "utf8").trim().split("\n");
  assert.equal(lines.slice(1).reduce((sum, row) => sum + Number(row.split(",")[1]), 0), 360);
  assert.match(readFileSync("public/demo/reference.txt", "utf8"), /Ledger Pro costs \$89 per month and supports unlimited seats and transactions/);
});
for (const track of projectTracks) test("shareable role: " + track, () => {
  const url = new URL(projectShareUrl(origin, track));
  assert.equal(url.hash, "#projects");
  assert.equal(readProjectTrack(url.search), track);
  assert.ok(flagshipProjects.some(project => track === "All projects" || projectEvidence(project.codeLink).tracks.includes(track)));
});
test("invalid role defaults safely and preserves unrelated search parameters", () => {
  assert.equal(readProjectTrack("?focus=unknown"), "All projects");
  const updated = new URL(updateTrackUrl(origin + "/?utm_source=test&focus=ai-ml#project-ai-data-analyst-agent", "All projects"));
  assert.equal(updated.searchParams.get("utm_source"), "test");
  assert.equal(updated.searchParams.has("focus"), false);
  assert.equal(updated.hash, "#projects");
});
test("case share link opens the expected card with no role restriction", () => {
  const url = new URL(projectShareUrl(origin, "All projects", projectAnchor(flagshipProjects[0].codeLink)));
  assert.equal(url.hash, "#project-ai-data-analyst-agent");
  assert.equal(url.search, "");
});
test("SEO and downloadable assets exist in production output", () => {
  const html = readFileSync("dist/index.html", "utf8");
  for (const path of ["favicon.png", "og-image.png", "assets/resume.pdf", "robots.txt", "sitemap.xml"]) assert.ok(existsSync("dist/" + path), path);
  assert.ok(html.includes(origin + "/"));
  assert.match(html, /<noscript>/);
  assert.match(html, /name="description"/);
  assert.match(html, /"affiliation"/);
  assert.ok(readFileSync("dist/sitemap.xml", "utf8").includes(origin + "/"));
});
test("contribution explorer has unique sourced records and accurate grouped totals", () => {
  assert.equal(new Set(contributions.map(item => item.url)).size, contributions.length);
  assert.equal(contributionCount("all"), contributions.length);
  assert.equal(mergedRepositoryCount, new Set(contributions.filter(item => item.status === "merged").map(item => item.repository)).size);
  for (const status of ["merged", "open", "discussion", "related"]) {
    const grouped = contributionGroups(status).flatMap(([, items]) => items);
    assert.equal(grouped.length, contributionCount(status));
    for (const item of grouped) {
      assert.equal(item.status, status);
      assert.equal(new URL(item.url).hostname, "github.com");
      assert.ok(item.url.includes("/" + item.repository + "/"));
      assert.match(item.url, status === "discussion" ? /\/issues\/\d+/ : /\/pull\/\d+/);
      assert.ok(item.title && item.summary && /^\d{4}-\d{2}-\d{2}$/.test(item.date));
      assert.match(item.activityAt,/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/);
      assert.ok(Number.isFinite(Date.parse(item.activityAt)));
      assert.equal(item.date,item.activityAt.slice(0,10));
    }
  }
});
test("open source highlights prioritize verified popular upstream repositories", () => {
  const featured = featuredContributionGroups();
  assert.deepEqual(featured.map(([repo]) => repo), ["pytorch/pytorch", "scipy/scipy", "sympy/sympy", "jupyter/notebook"]);
  assert.deepEqual(featured.map(([, records]) => records.length), [2, 3, 3, 1]);
  assert.ok(featured.flatMap(([, items]) => items).every(item => isUpstreamPR(item.status)));
  for (const item of contributions) assert.ok(Number.isInteger(repositoryStars[item.repository]) && repositoryStars[item.repository] >= 0);
  const groups = contributionGroups("all");
  const firstDiscussionOnly = groups.findIndex(([, items]) => !items.some(item => isUpstreamPR(item.status)));
  assert.ok(groups.slice(firstDiscussionOnly).every(([, items]) => !items.some(item => isUpstreamPR(item.status))));
  assert.equal(contributions.filter(item => isUpstreamPR(item.status)).length, 29);
  assert.equal(contributionCount("open"), 15);
  assert.equal(contributionCount("merged"), 14);
  assert.equal(contributionCount("discussion"), 11);
  assert.equal(contributionCount("all"), 42);
  assert.ok(contributions.some(item => item.url === "https://github.com/pytorch/pytorch/issues/212297#issuecomment-8306264857" && item.status === "discussion" && item.activityAt === "2027-01-02T11:56:31Z"));
  assert.ok(contributions.some(item => item.url === "https://github.com/scalingwolf/ssh-aimirror-mcp/pull/80" && item.status === "open" && item.activityAt === "2027-01-02T11:29:05Z"));
  assert.ok(contributions.some(item => item.url === "https://github.com/scalingwolf/ssh-aimirror-mcp/issues/69#issuecomment-8305627140" && item.status === "discussion" && item.activityAt === "2027-01-02T11:20:23Z"));
  assert.ok(contributions.some(item => item.url === "https://github.com/scalingwolf/ssh-aimirror-mcp/pull/79" && item.status === "open" && item.activityAt === "2027-01-02T11:17:43Z"));
  assert.ok(contributions.some(item => item.url === "https://github.com/Dewolf1/LipiGrade/pull/60" && item.status === "open" && item.activityAt === "2027-01-02T11:07:43Z"));
  assert.ok(contributions.some(item => item.url === "https://github.com/Dewolf1/LipiGrade/pull/59" && item.status === "open" && item.activityAt === "2027-01-02T10:41:35Z"));
});
test("master resume is a real PDF copied unchanged into production", () => {
  const pdf = readFileSync("public/assets/resume.pdf");
  assert.equal(pdf.subarray(0, 5).toString(), "%PDF-");
  assert.deepEqual(readFileSync("dist/assets/resume.pdf"), pdf);
  assert.match(profile.resumeHref, /^\/assets\/resume\.pdf\?v=\d+$/);
  assert.equal(profile.resumeFileName, "Saurabh_Raj_Shekhar_Master_Resume.pdf");
});
test("initial bundle stays below 120 KiB gzip", () => {
  const file = readdirSync("dist/assets").find(name => /^index-.*\.js$/.test(name));
  assert.ok(file);
  assert.ok(gzipSync(readFileSync("dist/assets/" + file)).length < 120 * 1024);
});
function mockResponse() {
  return { code: 0, body: null, headers: {}, setHeader(k,v) { this.headers[k] = v; }, status(code) { this.code = code; return this; }, json(body) { this.body = body; return this; } };
}
test("contact rejects disallowed HTTP methods", async () => {
  const res = mockResponse(); await contact({ method: "GET", headers: {} }, res);
  assert.equal(res.code, 405); assert.equal(res.headers.Allow, "POST"); assert.equal(res.headers["Cache-Control"], "no-store");
});
test("contact rejects cross-site submissions", async () => {
  const res = mockResponse(); await contact({ method: "POST", headers: { origin: "https://external.example", host: "wolfpixel-portfolio.vercel.app" } }, res);
  assert.equal(res.code, 403);
});
test("Gmail-only policy rejects other domains and malformed addresses", () => {
  for (const address of ["qa.user@gmail.com", "QA.User+project@GMAIL.COM", "someone@gmail.com"]) { assert.ok(isGmailAddress(address), address); assert.ok(isServerGmailAddress(address), address); }
  for (const address of ["qa@example.com", "x@mailinator.com", "x@googlemail.com", "x@gmail.com.evil.test", "a@@gmail.com", "a @gmail.com", "a..b@gmail.com", ".a@gmail.com", "a.@gmail.com", "a@gmail.com/evil", "", null, 123]) { assert.equal(isGmailAddress(address), false, String(address)); assert.equal(isServerGmailAddress(address), false, String(address)); }
});

test("contact sends a safe Brevo request, accepts Gmail only, handles provider and config failures", async () => {
  const keys = ["PORTFOLIO_REDIS_URL", "PORTFOLIO_REDIS_TOKEN", "BREVO_API_KEY", "CONTACT_TO_EMAIL", "CONTACT_FROM_EMAIL", "RESEND_API_KEY", "CONTACT_FROM_EMAI"];
  const prior = Object.fromEntries(keys.map(key => [key, process.env[key]]));
  const originalFetch = globalThis.fetch;
  const headers = { origin, host: new URL(origin).host };
  const valid = { name: "Test User", email: "QA.User+project@GMAIL.COM", message: "<script>hello</script>" };
  const call = async (body = valid) => { const res = mockResponse(); await contact({ method: "POST", headers, body }, res); return res; };
  let calls = 0;
  try {
    delete process.env.PORTFOLIO_REDIS_URL; delete process.env.PORTFOLIO_REDIS_TOKEN;
    process.env.BREVO_API_KEY = "test-placeholder";
    process.env.CONTACT_TO_EMAIL = "recipient@example.com";
    process.env.CONTACT_FROM_EMAIL = "sender@example.com";
    process.env.RESEND_API_KEY = "legacy-unused";
    process.env.CONTACT_FROM_EMAI = "legacy@example.com";
    globalThis.fetch = async (url, options) => {
      calls++;
      assert.equal(url, "https://api.brevo.com/v3/smtp/email");
      assert.equal(options.headers["api-key"], "test-placeholder");
      assert.equal(options.headers.Authorization, undefined);
      assert.equal(options.method, "POST");
      const body = JSON.parse(options.body);
      assert.deepEqual(body.sender, { name: "Saurabh Raj Shekhar", email: "sender@example.com" });
      assert.deepEqual(body.to, [{ email: "recipient@example.com" }]);
      assert.deepEqual(body.replyTo, { email: "qa.user+project@gmail.com" });
      assert.ok(body.htmlContent.includes("&lt;script&gt;"));
      assert.ok(!body.htmlContent.includes("<script>"));
      assert.equal(body.tags[0], "portfolio-contact");
      assert.equal(body.subject, "Portfolio inquiry from Test User");
      for (const fragment of ["Saurabh Raj Shekhar", "New portfolio inquiry", "Contact details", "Email address", "Received", "IST", "Message", "Reply to sender", "mailto:qa.user+project@gmail.com", "saurabhraj.is-a.dev"]) assert.ok(body.htmlContent.includes(fragment), fragment);
      assert.ok(!body.htmlContent.includes("WolfPixel"));
      assert.ok(body.htmlContent.includes('role="presentation"'));
      return { ok: true, status: 201, json: async () => ({ messageId: "mock-id" }) };
    };
    for (const email of ["invalid", "user@example.com", "user@temp-mail.org", "user@gmail.com.evil.test", "x".repeat(255) + "@gmail.com"]) {
      const res = await call({ ...valid, email }); assert.equal(res.code, 400); assert.equal(res.body.error, "gmail-required");
    }
    assert.equal((await call({ ...valid, name: "Name\nInjected" })).code, 400);
    assert.equal((await call({ ...valid, message: "short" })).code, 400);
    assert.equal(calls, 0);
    assert.equal((await call()).code, 200); assert.equal(calls, 1);
    assert.equal((await call()).code, 409); assert.equal(calls, 1);
    delete process.env.CONTACT_FROM_EMAIL;
    assert.equal((await call()).code, 503); // legacy sender cannot bypass
    process.env.CONTACT_FROM_EMAIL = "sender@example.com";
    delete process.env.BREVO_API_KEY;
    assert.equal((await call()).code, 503); // no old-provider fallback
    assert.equal(calls, 1);
    process.env.BREVO_API_KEY = "test-placeholder";
    globalThis.fetch = async () => ({ ok:false, status:401 });
    assert.equal((await call({ ...valid, email: "provider.failure1@gmail.com", message: "Provider rejected request" })).code, 502);
    globalThis.fetch = async () => ({ ok:true, status:201, json:async () => ({}) });
    assert.equal((await call({ ...valid, email: "provider.failure2@gmail.com", message: "Provider malformed response" })).code, 502);
    globalThis.fetch = async () => { throw new Error("mock timeout"); };
    assert.equal((await call({ ...valid, email: "provider.failure3@gmail.com", message: "Provider timeout simulation" })).code, 504);
  } finally {
    globalThis.fetch = originalFetch;
    for (const key of keys) if (prior[key] === undefined) delete process.env[key]; else process.env[key] = prior[key];
  }
});

test("contact guard canonicalizes Gmail aliases, hashes personal data, and limits duplicates", async () => {
  const {contactKeys,reserveContact}=await import("../api/contact.ts");
  const a=contactKeys("secret","127.0.0.1","qa.user+tag@gmail.com","Tester","A useful message");
  const b=contactKeys("secret","127.0.0.1","qauser@gmail.com","Tester","A useful message");
  assert.deepEqual(a,b);
  assert.ok(a.every(key=>key.startsWith("portfolio-contact:v1:")&&!key.includes("qauser")));
  assert.equal(await reserveContact(a),"ok");
  assert.equal(await reserveContact(b),"duplicate");
});
test("honeypot and missing origin fail before sending", async () => {
  const res=mockResponse();
  await contact({method:"POST",headers:{},body:{}},res);
  assert.equal(res.code,403);
  const trapped=mockResponse();
  await contact({method:"POST",headers:{origin,host:new URL(origin).host},body:{website:"spam"}},trapped);
  assert.equal(trapped.code,400);
});



test("request timeout supports parent cancellation and cleanup", async () => {
  const parent = new AbortController();
  const child = requestSignal(1000,parent.signal);
  parent.abort("cancelled");
  assert.equal(child.signal.aborted,true);
  child.dispose();
  const timeout = requestSignal(5);
  await new Promise(resolve => timeout.signal.addEventListener("abort",resolve,{once:true}));
  assert.equal(timeout.signal.aborted,true);
  timeout.dispose();
});

test("PR refresh bounds network concurrency, caches verified data and preserves fallback on rate limit", async () => {
  const originalFetch = globalThis.fetch;
  const originalStorage = Object.getOwnPropertyDescriptor(globalThis,"sessionStorage");
  const cache = new Map();
  Object.defineProperty(globalThis, "sessionStorage", {configurable:true,value:{
    getItem: key => cache.get(key) ?? null,
    setItem: (key,value) => cache.set(key,value),
  }});
  const tracked = contributions.filter(item => item.status === "open");
  let calls = 0, active = 0, peak = 0;
  try {
    globalThis.fetch = async url => {
      calls++;
      peak = Math.max(peak, ++active);
      await new Promise(resolve => setTimeout(resolve,2));
      active--;
      const item = tracked.find(pr => url.endsWith(`/repos/${pr.repository}/pulls/${pr.number}`));
      assert.ok(item);
      return new Response(JSON.stringify({state:"open",created_at:item.activityAt}),{status:200});
    };
    const fresh = await refreshContributions(new AbortController().signal);
    assert.equal(fresh.checked,true);
    assert.equal(calls,tracked.length);
    assert.ok(peak <= 3);
    assert.equal(fresh.records.length, contributions.length);
    const fromCache = await refreshContributions(new AbortController().signal);
    assert.equal(fromCache.checked,true);
    assert.equal(calls,tracked.length,"fresh cache avoids all duplicate requests");
    cache.clear();
    calls = 0;
    globalThis.fetch = async () => { calls++; return new Response("{}",{status:429}); };
    const limited = await refreshContributions(new AbortController().signal);
    assert.equal(limited.checked,false);
    assert.deepEqual(limited.records,contributions);
    assert.ok(calls <= 3,"stop scheduling after the rate-limit response");
    const aborted = new AbortController();
    aborted.abort();
    calls = 0;
    await refreshContributions(aborted.signal);
    assert.equal(calls,0);
  } finally {
    globalThis.fetch = originalFetch;
    if (originalStorage) Object.defineProperty(globalThis,"sessionStorage",originalStorage);
    else delete globalThis.sessionStorage;
  }
});
