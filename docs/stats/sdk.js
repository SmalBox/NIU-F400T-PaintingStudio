// DipSugar Analytics • Browser SDK v1. Off until explicitly enabled.
(() => {
  "use strict";
  const script = document.currentScript;
  if (!script || window.dipSugar) return;
  const cfg = script.dataset,
    site = cfg.site,
    base = cfg.base || "/";
  const valid = (s) => typeof s === "string" && /^[a-z][a-z0-9_-]{0,39}$/.test(s);
  const value = (s) => typeof s === "string" && /^[a-z0-9][a-z0-9_-]{0,39}$/.test(s);
  if (!valid(site) || !valid(cfg.page) || !base.endsWith("/") || !location.pathname.startsWith(base)) return;
  let endpoint;
  try {
    // A pinned copy may live on the website, separate from the collector.
    const collector = new URL(cfg.collector || script.src);
    if (cfg.collector && (collector.protocol !== "https:" || collector.origin !== cfg.collector)) return;
    endpoint = new URL("/v1/events", collector).href;
  } catch {
    return;
  }
  const key = "dipsugar:v1:" + site;
  let mode = "off",
    page = cfg.page,
    viewed = false,
    generation = 0;
  let buffer = [],
    busy = false,
    timer,
    active,
    resumeAt = 0;
  // Expose only delivery state. Never include the payload, site ID or visitor ID.
  let receivedAt = 0,
    lastError = "";
  const id = () =>
    Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) => n.toString(16).padStart(2, "0")).join("");
  function visitor() {
    if (mode !== "site") return;
    try {
      let old;
      try {
        old = JSON.parse(localStorage.getItem(key));
      } catch {}
      if (old && old.expires > Date.now() && /^[0-9a-f]{32}$/.test(old.id)) return old.id;
      const v = { id: id(), expires: Date.now() + 2592000000 };
      localStorage.setItem(key, JSON.stringify(v));
      return v.id;
    } catch {
      return;
    } // Storage blocked. Only send counts.
  }
  function source() {
    try {
      const ref = new URL(document.referrer);
      if (ref.origin === location.origin) return "self";
      const h = ref.hostname;
      if (/(^|\.)github\.com$/.test(h)) return "github";
      if (/(^|\.)bilibili\.com$/.test(h)) return "bilibili";
      if (/(^|\.)(youtube\.com|youtu\.be)$/.test(h)) return "youtube";
      if (/(^|\.)(google|baidu|bing|duckduckgo)\./.test(h)) return "search";
      return "other";
    } catch {
      return "direct_or_unknown";
    }
  }
  const size = (obj) => new TextEncoder().encode(JSON.stringify(obj)).length;
  function schedule(ms) {
    clearTimeout(timer);
    timer = setTimeout(flush, ms);
  }
  async function flush() {
    if (mode === "off" || busy || !buffer.length) return;
    if (Date.now() < resumeAt) {
      schedule(resumeAt - Date.now());
      return;
    }
    clearTimeout(timer);
    const gen = generation;
    busy = true;
    let sent = [],
      delay = 0;
    try {
      const getID = () => (gen === generation ? visitor() : undefined);
      const vid =
        mode === "site" && navigator.locks ? await navigator.locks.request(key, getID).catch(getID) : getID();
      if (gen !== generation) return;
      const payload = { v: 1, site, vid, events: [] };
      while (buffer.length && sent.length < 10) {
        const item = buffer[0];
        if (sent.length && (item.isolate || sent[0].isolate)) break;
        if (Date.now() - item.time > 60000) {
          buffer.shift();
          continue;
        }
        payload.events.push(item.event);
        if (size(payload) > 8192) {
          payload.events.pop();
          break;
        }
        sent.push(buffer.shift());
      }
      if (!sent.length) return;
      active = new AbortController();
      const timeout = setTimeout(() => active?.abort(), 6000);
      try {
        const res = await fetch(endpoint, {
          method: "POST",
          mode: "cors",
          credentials: "omit",
          referrerPolicy: "no-referrer",
          cache: "no-store",
          keepalive: true,
          body: JSON.stringify(payload),
          signal: active.signal,
        });
        if (generation !== gen) return;
        if (res.status === 204) {
          receivedAt = Date.now();
          lastError = "";
        } else lastError = String(res.status);
        if (res.status === 422 && sent.length > 1) {
          // The collector atomically rejected the batch. Isolate bad events once.
          for (const item of sent) item.isolate = true;
          buffer = sent.concat(buffer).slice(0, 50);
          sent = [];
        } else if (res.status === 429) {
          delay = 60000;
          resumeAt = Date.now() + delay;
        } else if (res.status < 500) sent = [];
      } finally {
        clearTimeout(timeout);
      }
    } catch {
      if (generation === gen) lastError = "network";
    } finally {
      busy = false;
      active = undefined;
      if (generation === gen && sent.length) {
        const retry = sent.filter((x) => ++x.retries <= 2);
        if (retry.length) {
          delay = delay || (retry[0].retries === 1 ? 1000 : 4000) + Math.random() * 300;
          buffer = retry.concat(buffer).slice(0, 50);
        }
      }
      if (buffer.length && mode !== "off") schedule(delay);
    }
  }
  function enqueue(name, props = {}, extra = {}) {
    if (mode === "off" || !valid(name)) return;
    try {
      if (!props || Object.getPrototypeOf(props) !== Object.prototype) return;
      if (
        Object.keys(props).length > 12 ||
        !Object.entries(props).every(([k, v]) => valid(k) && value(v)) ||
        size(props) > 512
      )
        return;
      const event = { eid: id(), page, name, props: { ...props }, ...extra };
      if (buffer.length >= 50) buffer.shift();
      buffer.push({ event, retries: 0, time: Date.now() });
      if (buffer.length === 1) schedule(name === "page_view" ? 0 : 5000);
      if (buffer.length >= 10) flush();
      return true;
    } catch {}
  }
  function visible() {
    if (mode !== "off" && !viewed && document.visibilityState === "visible") {
      viewed = true;
      enqueue("page_view", {}, { source: source() });
    }
  }
  function configure(next) {
    if (!["off", "site", "counts"].includes(next) || next === mode) return;
    // If permission changes before dispatch, requeue the pending view at the new level.
    if (buffer.some((x) => x.event.name === "page_view" && x.event.page === page && !x.retries))
      viewed = false;
    generation++;
    lastError = "";
    if (next === "off") receivedAt = 0;
    resumeAt = 0;
    active?.abort();
    clearTimeout(timer);
    buffer = [];
    if (mode === "site" && next !== "site") {
      try {
        localStorage.removeItem(key);
      } catch {}
    }
    mode = next;
    visible();
  }
  const track = (name, props) => {
    if (name !== "page_view") enqueue(name, props);
  };
  function start(name, props = {}) {
    const noop = { success() {}, fail() {}, cancel() {} };
    if (mode === "off" || !valid(name) || name === "page_view") return noop;
    try {
      const gen = generation,
        op = id(),
        t = performance.now(),
        first = page;
      const initial = { ...props };
      let done = false;
      if (!enqueue(name, initial, { op, phase: "start" })) return noop;
      function end(phase, reason, data = {}) {
        if (done || generation !== gen) return;
        done = true;
        const duration = Math.min(86400000, Math.max(0, Math.round(performance.now() - t)));
        try {
          enqueue(name, { ...initial, ...data }, { page: first, op, phase, reason, duration });
        } catch {}
      }
      return {
        success: (p) => end("success", undefined, p),
        cancel: () => end("cancel"),
        fail: (r) =>
          end(
            "failure",
            ["input", "network", "timeout", "render", "encode", "server"].includes(r) ? r : "other",
          ),
      };
    } catch {
      return noop;
    }
  }
  window.dipSugar = Object.freeze({
    track,
    start,
    configure,
    flush,
    status: () => ({ receivedAt, error: lastError, pending: mode !== "off" && (busy || !!buffer.length) }),
    page(next) {
      if (valid(next) && next !== page) {
        page = next;
        viewed = false;
        visible();
      }
    },
    optOut() {
      configure("off");
      try {
        localStorage.removeItem(key);
      } catch {}
    },
  });
  document.addEventListener("visibilitychange", () => (document.hidden ? flush() : visible()));
  window.addEventListener("pagehide", flush);
  document.addEventListener(
    "click",
    (e) => {
      const name = e.target.closest?.("[data-stat]")?.dataset.stat;
      if (name) track(name);
    },
    true,
  );
  window.addEventListener("storage", (e) => {
    if (mode === "site" && e.key === key && !e.newValue) configure("off");
  });
  configure(cfg.mode || "off");
})();
