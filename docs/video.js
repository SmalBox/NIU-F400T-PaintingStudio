// Both the gallery and the studio defer external requests until the visitor chooses a player.
window.F400TFilm = (() => {
  const { bilibili = "", youtube = "" } = window.F400T_VIDEO || {};
  const providers = [];
  if (/^BV[0-9A-Za-z]{10}$/.test(bilibili)) {
    providers.push({
      key: "bilibili", label: "哔哩哔哩",
      embed: seconds => "https://player.bilibili.com/player.html?bvid=" + bilibili +
        "&autoplay=1&danmaku=0&t=" + seconds,
      page: seconds => "https://www.bilibili.com/video/" + bilibili + "/?t=" + seconds
    });
  }
  if (/^[a-zA-Z0-9_-]{11}$/.test(youtube)) {
    providers.push({
      key: "youtube", label: "YouTube",
      embed: seconds => "https://www.youtube-nocookie.com/embed/" + youtube +
        "?playsinline=1&autoplay=1&start=" + seconds,
      page: seconds => "https://www.youtube.com/watch?v=" + youtube + "&t=" + seconds + "s"
    });
  }

  function mount(host, posterURL) {
    const screen = document.createElement("div");
    screen.className = "film-screen";
    const choices = document.createElement("div");
    choices.className = "film-choices";
    const direct = document.createElement("a");
    direct.target = "_blank";
    direct.rel = "noopener noreferrer";
    host.replaceChildren(screen, choices);
    const buttons = [];
    let time = 0;
    let current = providers[0];

    function cover() {
      const img = new Image();
      img.alt = "小牛 F400T 前向聚锋 · 蘸糖个人车贴设计";
      img.src = posterURL;
      screen.replaceChildren(img);
      direct.hidden = true;
      buttons.forEach(b => b.setAttribute("aria-pressed", "false"));
      if (current) {
        const start = document.createElement("button");
        start.type = "button";
        start.className = "film-start";
        start.textContent = "▶ 播放短片";
        start.onclick = () => play(0);
        screen.append(start);
      }
    }

    function play(at = 0, source = current, trigger = "start") {
      if (!source) return;
      current = source;
      time = Math.max(0, Math.floor(Number(at) || 0));
      const frame = document.createElement("iframe");
      frame.title = "前向聚锋 · " + source.label;
      frame.allowFullscreen = true;
      frame.referrerPolicy = "strict-origin-when-cross-origin";
      frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      frame.src = source.embed(time);
      screen.replaceChildren(frame);
      window.f400tStats?.track("video_request", {platform: source.key, trigger});
      direct.href = source.page(time);
      direct.textContent = "在" + source.label + "观看 ↗";
      direct.hidden = false;
      buttons.forEach((b, i) => b.setAttribute("aria-pressed", String(providers[i] === current)));
    }

    providers.forEach(source => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = source.label;
      button.onclick = () => play(time, source, screen.querySelector("iframe") && source !== current ? "switch" : "start");
      buttons.push(button);
      choices.append(button);
    });
    choices.append(direct);
    choices.hidden = !current;
    cover();
    return { play, cover };
  }
  return { mount, available: providers.length > 0 };
})();
