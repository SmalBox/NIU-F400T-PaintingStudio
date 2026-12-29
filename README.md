# 蘸糖 · 小牛 F400T 车贴设计室

[打开设计室](https://smalbox.github.io/NIU-F400T-PaintingStudio/) · [整车展示与海报](https://smalbox.github.io/NIU-F400T-PaintingStudio/gallery/) · [初始方案试贴纸样](docs/downloads/f400t-a4.pdf)

为小牛 F400T 设计的个人涂装项目。可以切换整车、双视图、正面、侧面、座桶和侧裙，选中白片调整位置和轮廓，再导出预览图与 A4 裁剪纸样。页面中的车辆为效果示意。

![前向聚锋整车效果](docs/assets/cover.webp)

## 使用

- 点选白片可移动或编辑顶点。A、B 两面默认联动。按方向键微调 0.5 mm，按住 Shift 微调 2 mm。
- 编辑内容保存在当前浏览器。通过「方案」导出 PNG 或 JSON，换设备或从离线版迁移时用 JSON 重新导入。
- 原车头已录入 11 项实测值。制作前请到「实测尺寸」核对，座桶、侧裙和灯侧三斜杠需补量。带星号的部分只供试贴。
- 在「导出 A4」里选择分区。打印时选择实际大小 100%，关闭适应页面，核对 50 mm 校准线。先用普通纸试贴，确认折面和灯组留空后再裁膜。

## 本地运行

这是纯静态项目，无需安装前端依赖。在仓库根目录启动本地服务。

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory docs
```

浏览器打开 [本地工作室](http://127.0.0.1:8080/)。通过 HTTP 打开可正常导出包含车体底图的 PNG。修改几何、视图或纸样代码后，可用 Node.js 运行 `node tests/check.cjs`。

## GitHub Pages

发布目录为 `docs/`，站点内资源使用相对地址。进入仓库 **Settings → Pages**，选择 **Deploy from a branch**，指定 **main** 和 **/docs** 并保存。保留 `docs/.nojekyll`。详见 [GitHub Pages 发布来源](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)。

| 路径 | 用途 |
| --- | --- |
| `docs/index.html` 和 `docs/studio/` | 设计室入口、轮廓、编辑、渲染与纸样排版 |
| `docs/gallery/` 和 `docs/assets/` | 整车展示、海报和分区特写 |
| `docs/downloads/` | 初始方案试贴 PDF |
| `docs/video-config.js` | 两个平台的视频编号 |
| `tests/` | 编辑、联动、投影、拖动及纸样回归测试 |

## 宣传片

[哔哩哔哩](https://www.bilibili.com/video/BV1K12KzfEca/) · [YouTube](https://www.youtube.com/watch?v=YB0FYcqej24)

设计室点「宣传片」，或打开整车展示页。默认用哔哩哔哩播放。切换平台或点击原站链接会沿用上次选择的章节起点，播放器内部的实时进度由平台管理。

更换短片时编辑 [视频配置](docs/video-config.js)，将 B 站完整 BV 号填入 `bilibili`，将 YouTube 链接中 11 位视频 ID 填入 `youtube`。只填编号，无需密钥。

两项留空时展示海报。只填一个编号时显示对应平台，填入两个后可切换。访客主动播放后才加载第三方播放器。分镜时间对应原剪辑，若重新剪辑，请同步修改 `docs/gallery/index.html` 的 `data-at` 秒数。

[哔哩哔哩外链播放器](https://player.bilibili.com/) · [YouTube 嵌入设置](https://support.google.com/youtube/answer/171780?hl=zh-Hans)

## 使用统计

设计室和整车展示共用站点 `f400t`。统计仅在本站正式域名和项目路径内运行，使用随站发布的 [DipSugar Analytics SDK](docs/stats/sdk.js)。首次访问不弹窗，默认启用站内去重。浏览器发出 DNT 或 GPC 信号时只计次数，不使用访客标识。以前选择不参与的浏览器继续停发。可在设计室「方案 → 统计设置」和展示页底部更改选择。

- 页面首次可见时立即尝试上报，视频播放请求和原站点击也会立即尝试发送，其余操作按批发送。可在统计设置查看最近一次服务器确认时间或请求失败信息。仅统计次数时，事件以随机编号去重。允许站内去重时另存最长 30 天的站内随机标识，用于估算访客和会话。拒绝或退出后仍可正常编辑与导出。
- 统计接收方为蘸糖自建服务 `analytics.aibox.nl`。仅上报页面、来源类别、功能、分区与动作等固定分类，以及操作结果和耗时。设计、文件、输入值和实际尺寸留在浏览器。日汇总保留 400 天，明细保留当天及过去 30 天。
- 预览、视图变更、有效编辑、标定、导入和打开 A4 面板分别记录。PDF、PNG、JSON 以生成成功计使用次数。海报查看、静态下载点击分别记录。视频行为按目标平台区分。`video_request` 记录直接播放、章节跳转或切换平台。`video_outbound` 记录打开原站的点击。下载完成、视频实际播放和完播无法由这些操作推断。
- 可在已安装 Playwright 的环境运行 `node tests/analytics.cjs`，通过 `CHROME_PATH` 指定浏览器可执行文件。测试拦截网络请求，不向统计服务发送数据。
