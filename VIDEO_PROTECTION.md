# 课堂视频保护策略

## 当前状态（2026-12-14）

用户选择：暂不启用云账号，先完成现有 GitHub Pages 网站可做的防护。

已实施的是降低随手保存与未经允许转发的门槛提示，**不是访问控制或 DRM**：

- 完整课堂和童谣片段烧录课程日期、编号及“仅供课程复习 · 请勿转载”。水印在视频像素中，全屏播放和下载后仍保留，可被裁切或修复，不能阻止录屏。
- 播放器设置 `controlslist="nodownload"`；支持该属性的浏览器隐藏内置下载入口。浏览器支持程度不同。
- 只在视频区域阻止右键菜单和拖拽保存，不影响网页其他内容、全屏、循环或正常触控。
- 原始视频保留在被 Git 忽略的 `materials/`；公开的日期目录与旧兼容路径使用水印版。

**仍可获取的渠道：** GitHub 公开仓库、Git 历史版本、站点直接媒体 URL、浏览器开发工具、缓存，以及已经被下载的副本。音频也仍公开可访问。水印及前端限制不能撤销上述访问能力；不适合发布需要保密的视频。将仓库改私有也不自动为 GitHub Pages 页面提供访问控制。

## 每日制作

原件先放到 `materials/日期-编号/`。从原件制作完整视频和童谣片段，给两者各烧录一次水印，再移入对应 assets 目录。脚本需要 ffmpeg/ffprobe 和 Pillow；这仅是媒体制作依赖，普通网页构建仍只需 Python 标准库。

```sh
python3 -m pip install Pillow
python3 scripts/watermark.py --input materials/日期-编号/original.mp4 --output materials/日期-编号/publish-watermarked.mp4 --font /本机中文字体路径/font.ttf --label 'K108 · 2026-12-14'
```

使用本机有权使用的中文字体路径。脚本拒绝覆盖已有输出；不要对已加水印的素材再次压制。确认水印可读、不遮挡教学内容后，用生成文件替换公开版本。检查音频非静音、iPad 编码、时长和播放，再执行 build 并发布。

## 需要真正限制访问时

1. 将视频移至腾讯云/阿里云的私有对象存储或受保护点播服务，关闭匿名原始文件访问。开启服务商的密钥防盗链；Referer 白名单仅作辅助，不能代替鉴权。
2. 通过服务端登录/家长访问授权校验后，签发约几分钟有效的播放链接。密钥保留在服务端环境配置，绝不写入公开仓库、课程 JSON、网页或 JS。永久有效的公开视频地址不能作为回退路径。
3. 验证匿名访问被拒、链接过期失效、已登录 iPad 可播放，再切换课程网页。限流及适度会话限制减少公开传播，注意不要误伤家庭网络切换。
4. 删除公开源文件并处理 Git 历史、站点缓存、旧兼容链接和发布包；先备份并单独确认历史改写或不可恢复的删除。已被他人保存的副本无法收回。
5. 保护要求更高时再考虑 DRM 和可追溯的用户水印；仍不能保证阻止所有录屏。

## 官方参考

- [GitHub Pages 发布与公开访问说明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [浏览器 controlsList 及兼容性](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/controlsList)
- [腾讯云点播密钥防盗链](https://intl.cloud.tencent.com/en/document/product/266/33986)
