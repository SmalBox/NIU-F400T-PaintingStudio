// Defaults apply only to the two published pages. Always honor a saved refusal.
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
  const privateMode = navigator.globalPrivacyControl === true || navigator.doNotTrack === "1";
  const buttons = Object.entries(modes)
    .map(([value, label]) => '<button type="button" data-opt="' + value + '">' + label + "</button>")
    .join("");
  const dialog = document.createElement("dialog");
  dialog.id = "ds-settings";
  dialog.setAttribute("aria-labelledby", "ds-title");
  dialog.innerHTML = `<div><button class="ds-close" aria-label="关闭统计设置">✕</button>
    <h2 id="ds-title">使用统计设置</h2>
    <p>设计室和整车展示共用设置。默认统计使用情况，帮助蘸糖了解常用视图和导出故障。退出统计不影响任何功能。</p>
    <p><b>仅统计次数</b>　向蘸糖自建的 analytics.aibox.nl 发送页面与来源类别、功能、分区、导出格式、结果及耗时，以及短片平台、播放入口与原站点击。随机事件编号用于去重和关联结果，不保留访客编号。</p>
    <p><b>允许站内去重</b>　额外在本机保存最长 30 天的随机站点标识，用于估算访客和访问次数。</p>
    <p>不上传文件、文件名、轮廓、实测数值、颜色、完整网址或输入内容。服务器处理连接信息，统计库不保存原始 IP。保留当天及过去 30 天的明细，每日汇总保留 400 天。</p>
    <p>可随时在设计室的「方案」或展示页底部更改。选择不参与会停止发送并清除本机统计标识，已收数据按原期限清理。</p>
    <p class="ds-current"></p><p class="ds-status" role="status"></p><div class="ds-options">${buttons}</div></div>`;
  document.body.append(dialog);
  // No persistent visitor identifier when the browser requests tracking protection.
  function apply(saved) {
    const previous = mode;
    mode = saved === "off" ? "off" : privateMode || saved === "counts" ? "counts" : "site";
    if (mode === "off") sdk.optOut();
    else {
      if (mode === "counts" && !previous) sdk.optOut();
      sdk.configure(mode);
    }
    const explanation =
      mode === "off"
        ? "已停止发送。"
        : privateMode
          ? "浏览器开启了隐私保护，不生成访客标识。"
          : !saved
            ? "本站默认设置。"
            : "";
    dialog.querySelector(".ds-current").textContent = "当前模式　" + modes[mode] + "　" + explanation;
    for (const b of dialog.querySelectorAll("[data-opt]")) {
      b.disabled = privateMode && b.dataset.opt === "site";
      b.setAttribute("aria-pressed", String(mode === b.dataset.opt));
    }
    showStatus();
  }
  function showStatus() {
    const output = dialog.querySelector(".ds-status");
    const state = sdk.status?.();
    output.hidden = !state || mode === "off";
    if (output.hidden) return;
    if (state.error)
      output.textContent =
        state.error === "network"
          ? "请求未到达或未收到确认，请检查网络及浏览器拦截设置。"
          : "统计请求未成功，响应码 " + state.error + "。";
    else if (state.receivedAt)
      output.textContent =
        "服务器最近确认　" + new Date(state.receivedAt).toLocaleTimeString("zh-CN", { hour12: false });
    else output.textContent = state.pending ? "正在等待服务器确认…" : "本页暂无待发记录。";
  }
  let statusTimer;
  dialog.addEventListener("close", () => clearInterval(statusTimer));
  apply(read());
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
      showStatus();
      dialog.showModal();
      clearInterval(statusTimer);
      statusTimer = setInterval(showStatus, 1000);
    }
  });
  dialog.querySelector(".ds-close").onclick = () => dialog.close();
  dialog.addEventListener("keydown", (e) => e.stopPropagation());
  dialog.addEventListener("click", (e) => {
    const value = e.target.closest("[data-opt]")?.dataset.opt;
    if (!Object.hasOwn(modes, value)) return;
    try {
      localStorage.setItem(key, value);
    } catch {}
    apply(value);
    if (dialog.open) dialog.close();
  });
  window.f400tStats = Object.freeze({
    track(name, props) {
      sdk.track(name, props);
      // A player or an external link can take focus away from this page immediately.
      if (name === "video_request" || name === "video_outbound") sdk.flush();
    },
    start: (name, props) => sdk.start(name, props),
  });
})();
