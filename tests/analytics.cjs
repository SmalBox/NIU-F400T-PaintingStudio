// Browser regression test. All network requests are intercepted, including analytics.
const { chromium } = require("playwright");
const path = require("node:path");
const assert = require("node:assert/strict");
const root = path.resolve(__dirname, "../docs");
const base = "https://smalbox.github.io/NIU-F400T-PaintingStudio/";
const collector = "https://analytics.aibox.nl/v1/events";
const captured = [],
  issues = [];
let browser;
async function test() {
  browser = await chromium.launch({
    headless: true,
    ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}),
  });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 950 }, acceptDownloads: true });
  await ctx.route("**/*", async (route) => {
    const req = route.request(),
      url = req.url();
    if (url === collector) {
      captured.push(req.postDataJSON());
      assert.equal(req.headers()["referer"], undefined);
      return route.fulfill({
        status: 204,
        headers: { "Access-Control-Allow-Origin": "https://smalbox.github.io" },
      });
    }
    if (/^https:\/\/(?:www\.youtube(?:-nocookie)?\.com|(?:player|www)\.bilibili\.com)\//.test(url))
      return route.fulfill({ contentType: "text/html", body: "<html></html>" });
    if (!url.startsWith(base)) return route.abort();
    let name = url.slice(base.length).split(/[?#]/)[0];
    if (!name || name.endsWith("/")) name += "index.html";
    const file = path.resolve(root, name);
    if (!file.startsWith(root + path.sep)) return route.abort();
    return route.fulfill({ path: file });
  });
  const p = await ctx.newPage();
  p.setDefaultTimeout(8500);
  p.on("pageerror", (e) => issues.push(e.message));
  const all = () => captured.flatMap((x) => x.events);
  const of = (name) => all().filter((x) => x.name === name);
  const flush = () =>
    p.evaluate(async () => {
      await window.dipSugar.flush();
    });
  const snap = async (name) => {
    if (process.env.PREVIEW_DIR)
      await p.screenshot({ path: path.join(process.env.PREVIEW_DIR, name + ".png") });
  };
  await p.goto(base + "?private=DO_NOT_SEND#duo");
  await p.waitForFunction(() => window.dipSugar?.status().receivedAt > 0);
  assert.equal(await p.locator("#ds-invite, #ds-settings[open]").count(), 0);
  assert.equal(captured.length, 1);
  assert.equal(captured[0].events[0].page, "studio");
  assert.ok(captured[0].vid);
  await snap("studio");
  await p.click("[data-mode=side]");
  await p.click("[data-mode=side]");
  await p.click("#preview");
  await p.click("#preview");
  await p.click("[data-fill='#FA392E']");
  await p.keyboard.down("ArrowRight");
  await p.keyboard.down("ArrowRight");
  await p.keyboard.up("ArrowRight");
  await p.click("#measure");
  await p.click("#commit");
  await p.click("#print");
  await p.click("#clear");
  assert.equal(await p.isDisabled("#pdf"), true);
  await p.click("#all");
  async function download(id) {
    const [dl] = await Promise.all([p.waitForEvent("download"), p.click(id)]);
    assert.equal(await dl.failure(), null);
    return dl.path();
  }
  await download("#pdf");
  await p.click("#file");
  const json = await download("#save");
  await p.setInputFiles("#openFile", json);
  await p.waitForFunction(() => document.querySelector("#notice").textContent.includes("已打开方案"));
  await p.click("#file");
  await download("#image");
  await flush();
  assert.equal(of("page_view").length, 1);
  assert.equal(of("preview_open").length, 1);
  assert.equal(of("view_change").length, 1);
  assert.equal(of("measure_save").length, 1);
  assert.equal(of("import_done").length, 1);
  assert.equal(of("a4_dialog_open").length, 1);
  assert.deepEqual(
    of("edit_apply").map((x) => x.props.action),
    ["color", "move"],
  );
  for (const name of ["export_pdf", "export_json", "export_png"]) {
    assert.deepEqual(
      of(name).map((x) => x.phase),
      ["start", "success"],
    );
    assert.equal(of(name)[0].op, of(name)[1].op);
  }
  assert.equal(of("export_pdf")[1].props.pages, "5_8");
  await p.click("#print");
  await p.evaluate(() => {
    window.exportPdf = () => {
      throw new Error("DO_NOT_SEND");
    };
    window.alert = () => {};
  });
  await p.click("#pdf");
  await flush();
  assert.equal(of("export_pdf").at(-1).phase, "failure");
  assert.equal(of("export_pdf").at(-1).reason, "render");
  await p.click("#modal #close");
  await p.click("#play");
  assert.equal(await p.locator(".film-screen iframe").count(), 0);
  assert.equal(await p.locator(".film-external a").count(), 2);
  await p.click(".film-start");
  assert.match(
    await p.getAttribute(".film-screen iframe", "src"),
    /^https:\/\/player\.bilibili\.com\/player\.html\?bvid=BV1K12KzfEca&.*t=0$/,
  );
  await p.click("button[data-provider=bilibili]");
  await p.click("#close");
  await p.waitForSelector(".film-screen iframe", { state: "detached" });
  await p.waitForFunction(() => !window.dipSugar.status().pending, null, { timeout: 3000 });
  await p.goto(base + "gallery/");
  await p.click("[data-index='6']");
  await p.click("#next");
  await download("#save");
  await p.click("#close");
  await download('a[download][href$=".pdf"]');
  await flush();
  assert.equal(of("page_view").length, 2);
  assert.equal(of("poster_open").length, 1);
  assert.deepEqual(
    of("download_click").map((x) => x.props.asset),
    ["poster", "sample_pdf"],
  );
  assert.equal(of("video_request").length, 1);
  assert.equal(await p.locator(".film-screen iframe").count(), 0);
  assert.equal(
    await p.getAttribute("a[data-provider=youtube]", "href"),
    "https://www.youtube.com/watch?v=YB0FYcqej24",
  );
  await p.click("button[data-provider=youtube]");
  await p.click('.chapter [data-at="54.5"]');
  assert.equal(await p.locator(".chapter .current").getAttribute("data-at"), "54.5");
  assert.match(
    await p.getAttribute(".film-screen iframe", "src"),
    /^https:\/\/www\.youtube-nocookie\.com\/embed\/YB0FYcqej24\?.*start=54$/,
  );
  await p.click("button[data-provider=bilibili]");
  assert.match(await p.getAttribute(".film-screen iframe", "src"), /bvid=BV1K12KzfEca&.*t=54$/);
  assert.equal(
    await p.getAttribute("a[data-provider=bilibili]", "href"),
    "https://www.bilibili.com/video/BV1K12KzfEca/?t=54",
  );
  for (const key of ["bilibili", "youtube"]) {
    const [tab] = await Promise.all([p.waitForEvent("popup"), p.click("a[data-provider=" + key + "]")]);
    await tab.close();
  }
  await p.waitForFunction(() => !window.dipSugar.status().pending, null, { timeout: 3000 });
  assert.deepEqual(
    of("video_request").map((e) => [e.page, e.props.platform, e.props.trigger]),
    [
      ["studio", "bilibili", "start"],
      ["gallery", "youtube", "start"],
      ["gallery", "youtube", "chapter"],
      ["gallery", "bilibili", "switch"],
    ],
  );
  assert.deepEqual(
    of("video_outbound").map((e) => e.props.platform),
    ["bilibili", "youtube"],
  );
  assert.ok(captured.every((x) => x.vid && x.vid === captured[0].vid && x.site === "f400t"));
  assert.ok(!JSON.stringify(captured).includes("DO_NOT_SEND"));
  const before = captured.length;
  await p.click(".stats-entry");
  await p.click("#ds-settings [data-opt=off]");
  assert.equal(await p.evaluate(() => localStorage.getItem("dipsugar:v1:f400t")), null);
  await p.click("button[data-provider=youtube]");
  await p.goto(base);
  await p.click("#preview");
  await flush();
  assert.equal(captured.length, before);
  assert.equal(await p.evaluate(() => dipSugar.status().pending), false);
  await p.click("#file");
  await p.click("#details [data-stats-settings]");
  await p.click("#ds-settings [data-opt=counts]");
  await flush();
  assert.equal(captured.at(-1).vid, undefined);
  await p.setViewportSize({ width: 390, height: 840 });
  await p.reload();
  await p.waitForFunction(() => window.dipSugar?.status().receivedAt > 0);
  assert.equal(await p.locator("#ds-invite, #ds-settings[open]").count(), 0);
  assert.equal(captured.at(-1).vid, undefined);
  await snap("studioMobile");
  assert.equal(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
  await p.click("#file");
  await p.click("#details [data-stats-settings]");
  assert.match(await p.locator(".ds-status").innerText(), /服务器最近确认/);
  await p.click("#ds-settings [data-opt=off]");
  for (const signal of ["doNotTrack", "globalPrivacyControl"]) {
    await p.evaluate(() => localStorage.removeItem("f400t:stats:v1"));
    const q = await ctx.newPage();
    await q.addInitScript(
      (name) => Object.defineProperty(navigator, name, { get: () => (name === "doNotTrack" ? "1" : true) }),
      signal,
    );
    const start = captured.length;
    for (const route of ["gallery/", "index.html"]) {
      await q.goto(base + route);
      await q.waitForFunction(() => window.dipSugar?.status().receivedAt > 0);
      assert.equal(await q.locator("#ds-invite, #ds-settings[open]").count(), 0);
      assert.equal(await q.evaluate(() => localStorage.getItem("dipsugar:v1:f400t")), null);
      assert.equal(captured.at(-1).vid, undefined);
    }
    assert.deepEqual(
      captured.slice(start).flatMap((x) => x.events.map((e) => e.page)),
      ["gallery", "studio"],
    );
    await q.click("#file");
    await q.click("#details [data-stats-settings]");
    assert.equal(await q.isDisabled("#ds-settings [data-opt=site]"), true);
    await q.click("#ds-settings [data-opt=off]");
    const stopped = captured.length;
    await q.goto(base + "gallery/");
    await q.evaluate(() => dipSugar.flush());
    assert.equal(stopped, captured.length);
    await q.close();
    await p.bringToFront();
  }
  await ctx.route("**/stats/sdk.js*", (r) => r.abort());
  await p.reload();
  await p.click("#print");
  await download("#pdf");
  assert.deepEqual(issues, []);
  console.log(
    "PASS studio/gallery, default reporting, DNT, GPC, opt-out, aggregation, export errors and offline PDF",
    all().length,
    "events",
  );
}
test()
  .catch((err) => {
    console.error(
      err,
      issues,
      captured.flatMap((x) => x.events.map((e) => e.name + ":" + (e.phase || ""))),
    );
    process.exitCode = 1;
  })
  .finally(() => browser?.close());
