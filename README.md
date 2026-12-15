# 小小探险家 · 儿童英语课程册

每次课程一份资料、一组素材、一个独立网页；主页自动按日期和内容索引。现有 K108 的点读、听音小游戏、童谣和练习记录完整保留。

首页顶部可直接进入最新课程。每天新增并发布课程后，该入口自动更新，列表按课程日期倒序显示，最新课程始终在最前；补录旧课不会改变最新入口。

- [课程主页](https://liumingkong.github.io/kids-english/)
- [K108 · 2026.12.13](https://liumingkong.github.io/kids-english/lesson-2026-12-13-k108.html)
- [给接手助手的 AGENTS.md](AGENTS.md)

## 换一台电脑继续做

1. 下载本仓库 ZIP 并解压，或 `git clone https://github.com/liumingkong/kids-english.git`。
2. 用你使用的编程助手打开项目文件夹，告诉它：**“先阅读 AGENTS.md，再根据我提供的素材新增当天课程，保留历史课程。”**
3. 提供日期、课程编号、单词/句型、童谣及素材。可以按 [COURSE_BRIEF.txt](COURSE_BRIEF.txt) 填写。资料文件存在 `courses/`，原始素材暂放 `materials/`。
4. 本机有 Python 3.9 或更新版本即可构建，无需 npm install。Windows 如没有 `python3` 命令，用 `py -3` 替换。

从 ZIP 解压后即使没有 Git 或 GitHub 登录，也能生成和本地预览。发布时才需要在新电脑登录自己的 GitHub；登录信息不放在项目里。

## 日常操作

在项目根目录运行：

```sh
# 先检查旧课基线
python3 scripts/course.py check
# 例如创建一节新课草稿；日期/编号按真实课程填写
python3 scripts/course.py new --date 2026-12-15 --code K109
```

填写新建 JSON，并把处理后的音视频、图片放到相应 `assets/日期-编号/`。草稿不会显示在主页；内容齐全后改为 `published`。新增课程时不覆盖 `2026-12-13-k108.json`。示例日期仅作说明，命令示例不是已安排的课程。

```sh
python3 scripts/course.py build
python3 -m unittest discover -s scripts -p 'test_*.py'
python3 scripts/course.py serve --port 4187
```

打开终端显示的本机网址。预览只监听本机；关闭终端或 Ctrl+C 即可停止。素材/源码改动后重新 build 并刷新浏览器。如果端口被占用，换一个端口，不要结束其他项目的服务。

## 文件怎么找

```text
kids-english/
├── AGENTS.md / README.md / COURSE_BRIEF.txt
├── courses/              每课 JSON，唯一课程资料源
├── assets/               按日期-编号归档的公开素材
│   └── 2026-12-13-k108/   K108 点读、视频、封面、game/ 三遍发音
├── materials/            原始素材暂存（不提交、不打包）
├── src/                  共享 HTML 模板、JS、CSS
├── scripts/              构建工具与回归测试
├── index.html            自动生成的课程目录
├── lesson-日期-编号.html   自动生成的每课页面
├── courses.js            自动生成的公开目录数据
└── app.js / styles.css / catalog.js / catalog.css  自动生成的发布脚本和样式
```

根目录的网页是为了 GitHub Pages 直接发布而保留。修改 `courses/` 和 `src/`，再执行 build，不能只改根目录生成文件。构建不会清空仓库，不会自动删除旧课。

## 新主题与素材

当前内置八种动物插画。新增颜色、食物等主题时，为单词提供自己的 `image` 和可选课程 `cover`；不要复用不相关动物图。单词数由资料决定，支持不同长度的课。

当前模板支持词汇课和句型课，均带听音游戏。提供童谣时填写 `song` 及对应的媒体字段，参考 `courses/2026-12-14-k108.json`。只有课堂视频时可省略 `song`、`media.songVideo` 和 `media.songCaption`。句型课可在每个动物下用 `wordAudio` 添加独立单词点读，也可用 `teacherNote` 显示老师的练习提示，参考 `courses/2026-12-15-k108.json`。资料字段详见 K108 JSON 和 AGENTS.md。

如制作音视频，另需安装官方 ffmpeg/ffprobe；构建本身不需要这些工具。媒体检查：

```sh
python3 scripts/course.py media-check
```

它会检查音频非静音以及 MP4 的 H.264/AAC 编码；仍需试听三遍次数、词音准确性与观看剪辑内容。合成音频生成成功不一定代表有声音。

## 语音与视频保护

后续课程优先使用清晰完整的老师原声，保留自然语调与原速，游戏三遍朗读期间仍可作答。12.14 已按此要求制作；来源和切点见该课 JSON。

公开课堂视频和童谣片段烧录课程水印，播放器减少直接保存入口。这些措施不能阻止从公开仓库、历史版本或直链获取视频。实施范围、每日制作方法和以后迁移私有存储的步骤见 [视频保护策略](VIDEO_PROTECTION.md)。

## 发布和迁移

GitHub Pages 使用 `main` 分支 `/ (root)`，保留 `.nojekyll`，不需要额外 Actions 工作流。把检查后的新课程、素材、源码和生成文件一并提交推送；等待原有 Pages 部署成功。首页网址不变，新课会自动进入目录。

无 Git 命令行认证时可用 GitHub 网页按相同目录上传，覆盖同名生成文件。不要把其他项目的部署密钥复用过来。GitHub 网页 Code → Download ZIP 得到的是可继续维护的完整项目。

```sh
# 另存一份可携带的项目 ZIP（不含原始素材、凭据、Git 目录）
python3 scripts/course.py package --output ../kids-english-project.zip
```

小红花、已听记录只保存在当前浏览器，换设备不会同步；K108 原有课程 id 不变。用户原始视频、公开素材与合成发音的来源记录在课程 JSON 中，本项目不额外授予第三方素材版权。

兼容说明：`assets/` 中早期未按日期归档的文件、`assets/game/` 和根目录 `lesson.js` 仅保留给旧缓存页面使用，不是新课素材源。新课和当前构建只引用 `assets/日期-编号/`；不要继续修改兼容文件。
