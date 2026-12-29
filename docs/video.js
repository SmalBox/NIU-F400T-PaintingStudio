// Both the gallery and the studio defer external requests until the visitor chooses a player.
window.F400TFilm = (() => {
  const { bilibili = "", youtube = "" } = window.F400T_VIDEO || {};
  const providers = [];
  if (/^BV[0-9A-Za-z]{10}$/.test(bilibili)) {
    providers.push({
      key: "bilibili",
      label: "哔哩哔哩",
      embed: (seconds) =>
        "https://player.bilibili.com/player.html?bvid=" + bilibili + "&autoplay=1&danmaku=0&t=" + seconds,
      page: (seconds) =>
        "https://www.bilibili.com/video/" + bilibili + "/" + (seconds ? "?t=" + seconds : ""),
    });
  }
  if (/^[a-zA-Z0-9_-]{11}$/.test(youtube)) {
    providers.push({
      key: "youtube",
      label: "YouTube",
      embed: (seconds) =>
        "https://www.youtube-nocookie.com/embed/" + youtube + "?playsinline=1&autoplay=1&start=" + seconds,
      page: (seconds) =>
        "https://www.youtube.com/watch?v=" + youtube + (seconds ? "&t=" + seconds + "s" : ""),
    });
  }

  function mount(host, posterURL, onSeek) {
    const screen = document.createElement("div");
    screen.className = "film-screen";
    const choices = document.createElement("div");
    choices.className = "film-choices";
    const controls = document.createElement("div");
    const links = document.createElement("div");
    controls.className = "film-platforms";
    links.className = "film-external";
    controls.innerHTML = "<span>站内播放</span>";
    links.innerHTML = "<span>原站观看</span>";
    choices.append(controls, links);
    host.replaceChildren(screen, choices);
    const buttons = [],
      originals = [];
    let time = 0;
    let current = providers[0];

    function update(active) {
      originals.forEach((a, i) => (a.href = providers[i].page(Math.floor(time))));
      buttons.forEach((b, i) => b.setAttribute("aria-pressed", String(active && providers[i] === current)));
      onSeek?.(active ? time : null);
    }

    function cover() {
      const img = new Image();
      img.alt = "小牛 F400T 前向聚锋 · 蘸糖个人车贴设计";
      img.src = posterURL;
      screen.replaceChildren(img);
      time = 0;
      update(false);
      if (current) {
        const start = document.createElement("button");
        start.type = "button";
        start.className = "film-start";
        start.textContent = "▶ 播放短片";
        start.setAttribute("aria-label", "在本站用" + current.label + "播放宣传片");
        start.onclick = () => play(0);
        screen.append(start);
      }
    }

    function play(at = 0, source = current, trigger = "start") {
      if (!source) return;
      current = source;
      time = Math.max(0, Number(at) || 0);
      const frame = document.createElement("iframe");
      frame.title = "前向聚锋 · " + source.label;
      frame.allowFullscreen = true;
      frame.referrerPolicy = "strict-origin-when-cross-origin";
      frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      frame.src = source.embed(Math.floor(time));
      screen.replaceChildren(frame);
      window.f400tStats?.track("video_request", { platform: source.key, trigger });
      update(true);
    }

    providers.forEach((source) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = source.label;
      button.dataset.provider = source.key;
      button.onclick = () => {
        const playing = screen.querySelector("iframe");
        if (playing && current === source) return;
        play(time, source, playing ? "switch" : "start");
      };
      buttons.push(button);
      controls.append(button);
      const direct = document.createElement("a");
      direct.target = "_blank";
      direct.rel = "noopener noreferrer";
      direct.dataset.provider = source.key;
      direct.textContent = source.label + " ↗";
      direct.setAttribute("aria-label", "前往" + source.label + "观看宣传片（新窗口）");
      const outbound = (e) => {
        if (!e.defaultPrevented && (e.type === "click" || e.button === 1)) {
          window.f400tStats?.track("video_outbound", { platform: source.key });
        }
      };
      direct.addEventListener("click", outbound);
      direct.addEventListener("auxclick", outbound);
      originals.push(direct);
      links.append(direct);
    });
    choices.hidden = !current;
    cover();
    return { play, cover };
  }
  return { mount, available: providers.length > 0 };
})();
