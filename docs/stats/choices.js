// One consent preference for the two F400T pages. Other Pages projects never opt in here.
(() => {
  "use strict";
  const sdk = window.dipSugar;
  const page = document.currentScript.dataset.page;
  const base = "/NIU-F400T-PaintingStudio/";
  const folder = page === "gallery" ? "gallery/" : "";
  const key = "f400t:stats:v1";
  if (
    !sdk ||
    location.origin !== "https://smalbox.github.io" ||
    ![base + folder, base + folder + "index.html"].includes(location.pathname)
  )
    return;
  const modes = { off: "不参与", counts: "仅统计次数", site: "允许站内去重" };
  const read = () => {
    try {
      const stored = localStorage.getItem(key);
      if (Object.hasOwn(modes, stored)) return stored;
    } catch {}
    return null;
  };
  let mode;
  const remote = navigator.globalPrivacyControl || navigator.doNotTrack === "1";
  const banner = document.createElement("div");
  banner.id = "ds-invite";
  banner.setAttribute("role", "region");
  banner.setAttribute("aria-label", "可选使用统计");
  const buttons = Object.entries(modes)
    .map(([value, label]) => '<button type="button" data-opt="' + value + '">' + label + "</button>")
    .join("");
  banner.innerHTML =
    '<div>是否允许蘸糖统计访问与功能使用？不上传设计或尺寸。 <button data-stats-settings>了解详情</button></div><div class="ds-options">' +
    buttons +
    "</div>";
  const dialog = document.createElement("dialog");
  dialog.id = "ds-settings";
  dialog.setAttribute("aria-labelledby", "ds-title");
  dialog.innerHTML = `<div><button class="ds-close" aria-label="关闭统计设置">✕</button>
    <h2 id="ds-title">使用统计设置</h2>
    <p>帮助蘸糖了解哪些视图常用、哪些导出容易失败。设计室和整车展示共用此选择，拒绝后仍可使用全部功能。</p>
    <p><b>仅统计次数</b>　向蘸糖自建的 analytics.aibox.nl 发送页面与来源类别、功能、分区、导出格式、结果及耗时等。随机事件编号用于去重和关联结果，不保留访客编号。</p>
    <p><b>允许站内去重</b>　额外在本机保存最长 30 天的随机站点标识，用于估算访客和访问次数。</p>
    <p>不上传文件、文件名、轮廓、实测数值、颜色、完整网址或输入内容。服务器处理连接信息，统计库不保存原始 IP。保留当天及过去 30 天的明细，每日汇总保留 400 天。</p>
    <p>可随时在设计室的「方案」或展示页底部更改。选择不参与会停止发送并清除本机统计标识，已收数据按原期限清理。</p>
    <p class="ds-current"></p><div class="ds-options">${buttons}</div></div>`;
  document.body.prepend(banner);
  document.body.append(dialog);
  const resize = () => document.body.style.setProperty("--stats-height", banner.offsetHeight + "px");
  function apply(next) {
    if (remote) next = "off";
    mode = next;
    if (mode === "off") sdk.optOut();
    else sdk.configure(mode || "off");
    banner.hidden = !!mode;
    resize();
    dialog.querySelector(".ds-current").textContent = remote
      ? "浏览器已要求停止追踪，当前未参与统计。"
      : mode
        ? "当前选择　" + modes[mode]
        : "尚未选择，当前未发送数据。";
    for (const b of dialog.querySelectorAll("[data-opt]")) {
      b.disabled = !!remote && b.dataset.opt !== "off";
      b.setAttribute("aria-pressed", String(mode === b.dataset.opt));
    }
  }
  apply(read());
  if (window.ResizeObserver) new ResizeObserver(resize).observe(banner);
  window.addEventListener("storage", (e) => {
    if (e.key === key || e.key === null) apply(read());
  });
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) apply(read());
  });
  for (const b of document.querySelectorAll("[data-stats-settings]")) b.hidden = false;
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-stats-settings]")) {
      document.querySelector("#modal[open]")?.close();
      dialog.showModal();
    }
  });
  dialog.querySelector(".ds-close").onclick = () => dialog.close();
  dialog.addEventListener("keydown", (e) => e.stopPropagation());
  for (const host of [dialog, banner])
    host.addEventListener("click", (e) => {
      const value = e.target.closest("[data-opt]")?.dataset.opt;
      if (!Object.hasOwn(modes, value)) return;
      try {
        localStorage.setItem(key, value);
      } catch {}
      apply(value);
      if (dialog.open) dialog.close();
    });
  window.f400tStats = Object.freeze({
    track: (name, props) => sdk.track(name, props),
    start: (name, props) => sdk.start(name, props),
  });
})();
