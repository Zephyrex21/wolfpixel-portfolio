import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { flagshipProjects, moreProjects, showcasedProjectCount } from "../src/data/projects.ts";
import { projectTracks, projectEvidence } from "../src/data/caseStudies.ts";
import { validationFor, projectValidation } from "../src/data/projectValidation.ts";
import { projectAnchor, projectShareUrl, readProjectTrack, updateTrackUrl } from "../src/utils/projectLinks.ts";
import { contributions, contributionCount, contributionGroups, mergedRepositoryCount } from "../src/data/contributions.ts";
import { profile } from "../src/data/profile.ts";
import contact from "../api/contact.ts";

const origin = "https://wolfpixel-portfolio.vercel.app";
test("project inventory, stable anchors, and unique repository links", () => {
  const all = [...flagshipProjects, ...moreProjects];
  assert.equal(showcasedProjectCount, all.length);
  assert.equal(new Set(all.map(p => p.codeLink)).size, all.length);
  assert.equal(new Set(all.map(p => projectAnchor(p.codeLink))).size, all.length);
  for (const project of all) {
    assert.equal(new URL(project.link).protocol, "https:");
    assert.equal(new URL(project.codeLink).hostname, "github.com");
  }
});
test("every flagship has both preview files and an evidence case", () => {
  for (const project of flagshipProjects) {
    assert.ok(project.image);
    for (const theme of ["light", "dark"]) assert.ok(existsSync("public" + project.image[theme]), project.image[theme]);
    const evidence = projectEvidence(project.codeLink);
    assert.ok(evidence);
    assert.ok(evidence.architecture.length >= 3 && evidence.links.length > 0);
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
    }
  }
});
test("master resume is a real PDF copied unchanged into production", () => {
  const pdf = readFileSync("public/assets/resume.pdf");
  assert.equal(pdf.subarray(0, 5).toString(), "%PDF-");
  assert.deepEqual(readFileSync("dist/assets/resume.pdf"), pdf);
  assert.match(profile.resumeHref, /^\/assets\/resume\.pdf\?v=\d+$/);
  assert.equal(profile.resumeFileName, "Saurabh_Raj_Shekhar_Master_Resume.pdf");
});
test("initial bundle stays below 135 KiB gzip", () => {
  const file = readdirSync("dist/assets").find(name => /^index-.*\.js$/.test(name));
  assert.ok(file);
  assert.ok(gzipSync(readFileSync("dist/assets/" + file)).length < 135 * 1024);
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
test("contact validation, safe error and sanitized email rendering using mocked delivery", async () => {
  const previous = { key: process.env.RESEND_API_KEY, to: process.env.CONTACT_TO_EMAIL };
  const originalFetch = globalThis.fetch;
  try {
    process.env.RESEND_API_KEY = "test-placeholder";
    process.env.CONTACT_TO_EMAIL = "test@example.com";
    let calls = 0;
    globalThis.fetch = async (_url, options) => {
      calls++;
      const body = JSON.parse(options.body);
      assert.ok(body.html.includes("&lt;script&gt;"));
      assert.ok(!body.html.includes("<script>"));
      assert.equal(body.reply_to, "test@example.com");
      return { ok: true };
    };
    const headers = { origin, host: new URL(origin).host };
    for (const body of [{ name: "A", email: "invalid", message: "test" }, { name: "Name\nInjected", email: "test@example.com", message: "A valid message" }, { name: "Name", email: "x".repeat(255) + "@example.com", message: "A valid message" }]) {
      const res = mockResponse(); await contact({ method: "POST", headers, body }, res); assert.equal(res.code, 400);
    }
    assert.equal(calls, 0);
    const res = mockResponse();
    await contact({ method: "POST", headers, body: { name: "Test User", email: "test@example.com", message: "<script>hello</script>" } }, res);
    assert.equal(res.code, 200); assert.equal(calls, 1);
    delete process.env.RESEND_API_KEY;
    const unconfigured = mockResponse();
    await contact({ method: "POST", headers, body: {} }, unconfigured);
    assert.equal(unconfigured.code, 503);
  } finally {
    globalThis.fetch = originalFetch;
    for (const [key, value] of [["RESEND_API_KEY", previous.key], ["CONTACT_TO_EMAIL", previous.to]]) {
      if (value === undefined) delete process.env[key]; else process.env[key] = value;
    }
  }
});

test("canonical sender takes precedence over the legacy Vercel variable", async () => {
  const keys = ["RESEND_API_KEY", "CONTACT_TO_EMAIL", "CONTACT_FROM_EMAIL", "CONTACT_FROM_EMAI"];
  const prior = Object.fromEntries(keys.map(key => [key, process.env[key]]));
  const originalFetch = globalThis.fetch;
  const senders = [];
  try {
    process.env.RESEND_API_KEY = "test-placeholder";
    process.env.CONTACT_TO_EMAIL = "test@example.com";
    process.env.CONTACT_FROM_EMAI = "legacy@example.com";
    delete process.env.CONTACT_FROM_EMAIL;
    globalThis.fetch = async (_url, options) => { senders.push(JSON.parse(options.body).from); return {ok:true}; };
    const req = {method:"POST", headers:{}, body:{name:"Test Example", email:"reply@example.com", message:"Test content only"}};
    await contact(req, mockResponse());
    process.env.CONTACT_FROM_EMAIL = "canonical@example.com";
    await contact(req, mockResponse());
    assert.deepEqual(senders, ["Portfolio Contact <legacy@example.com>", "Portfolio Contact <canonical@example.com>"]);
  } finally {
    globalThis.fetch = originalFetch;
    for (const key of keys) if (prior[key] === undefined) delete process.env[key]; else process.env[key] = prior[key];
  }
});
