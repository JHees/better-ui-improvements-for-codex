<div align="center">

# Better UI Imropvement for Codex

**面向 Codex Script Loader 的界面与工作流增强插件。**

[![Version](https://img.shields.io/badge/version-1.5.13-14b8a6)](https://github.com/JHees/better-ui-improvements-for-codex)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Runtime](https://img.shields.io/badge/runtime-Codex%20Script%20Loader-111827)](https://github.com/JHees/codex-script-loader)
[![Mode](https://img.shields.io/badge/mode-renderer--only-7c3aed)](#兼容性)

[English](README.md) · **简体中文**

</div>

![Better UI：项目配色、额度和 Markdown 预览](docs/images/cover.png)

[观看约 15 秒图文演示](docs/images/quick-tour.gif) · 截图与示意图轮播，非实时操作录像。

[下载安装包](https://github.com/JHees/better-ui-improvements-for-codex/releases/latest) · [安装步骤](#安装) · [参与贡献](CONTRIBUTING.zh-CN.md)

Better UI Imropvement 1.5.13 是适用于 [Codex Script Loader](https://github.com/JHees/codex-script-loader) 的 renderer-only 插件。它将项目化侧栏、真实额度显示、Markdown 预览增强、会话标题生成、Markdown 导出和永久删除以及独立设置面板整合为一个可直接安装的脚本。

1.5.13 将横排和窄侧栏的额度控件改为[图标加数字](#额度数据规则)，悬停可查看重置时间。[版本说明](docs/RELEASE-1.5.13.md)

## 功能亮点

| 领域 | 提供的能力 |
| --- | --- |
| 侧栏 | 项目和会话颜色、项目颜色控制和斜杠菜单优化。 |
| 额度 | 真实的 5 小时与 Weekly 额度、可选 Credit、重置时间提示和明确的 `API` 模式。 |
| 历史会话 | 普通会话和项目会话都交由 Codex 原生的独立分页范围管理。 |
| Markdown | 为 `.md` 预览补充 KaTeX 公式与本地/相对图片，表格、链接和排版继续使用 Codex 原生能力。 |
| 会话操作 | 在 Codex 自带会话右键菜单中增加标题重新生成、Markdown 导出和确认式永久删除，同时保留原生项目移动。 |
| 设置 | 独立 Better UI Imropvement 设置页，集中管理功能开关。 |
| 降低干扰 | 隐藏 Codex 额度耗尽提示和 Plus/Pro 升级提示，同时保留输入框和 Codex 软件更新提示。 |

## 安装

**普通用户直接下载安装包，无需 Node.js、Git 或自行打包。** 以下步骤面向 Windows；macOS Loader 尚未经硬件验证，见 [Loader 平台说明](https://github.com/JHees/codex-script-loader#platform-support)。

1. 从 [Loader 最新发布页](https://github.com/JHees/codex-script-loader/releases/latest) 下载 `windows-x64-setup.exe` 安装器；Windows on Arm 设备选择 `windows-arm64-setup.exe`。首次安装前保存工作并退出 Codex，安装后通过 **Codex Script Loader** 快捷方式启动。
2. 打开 [Better UI 最新发布页](https://github.com/JHees/better-ui-improvements-for-codex/releases/latest)，在 **Assets** 中下载 `better-ui-imropvement-<版本>.zip`。不要选择 GitHub 自动生成的 **Source code** 压缩包；`.sha256` 是校验文件，不是插件。
3. 在 **Codex 设置 → Script-Loader** 的插件管理中选择安装 ZIP，选中下载的文件，核对插件名称及权限后安装并启用。无需解压。
4. 打开 **界面增强** 设置页，选择需要的功能。看到项目配色或侧栏额度控件，即可开始使用；额度需要当前账号提供可用数据。

**界面语言**跟随 **Codex 设置 → Script-Loader → 设置 → 语言** 的选择。Better UI 提供简体中文和英语，选择其他语言时显示英语。旧版 Loader 未提供语言选项时，插件跟随 Codex。

**更新与关闭：** 在 Loader 中检查插件更新；自动更新需要单独开启。关闭某项功能用“界面增强”开关；停用整个插件用 Loader 的禁用操作。若仍装着旧身份的插件包，先在 Loader 中移除旧包，再安装当前包。

遇到问题，请附上 Codex、Loader、Better UI 版本和匿名截图，到 [Issues](https://github.com/JHees/better-ui-improvements-for-codex/issues) 反馈。

<details>
<summary>完整功能与默认行为</summary>

## 功能清单

| 功能 | 默认状态 | 支持情况 |
| --- | ---: | --- |
| 项目背景和颜色 | 开启 | 稳定 |
| 会话项目着色 | 开启 | 已归属项目的会话稳定可用；普通对话保持默认样式 |
| 5 小时 / Weekly / Credit 额度 | 开启 | 当前页面能提供额度数据时稳定可用 |
| 项目会话收起按钮 | 开启 | 展开项目会话列表后，点击“收起”即可恢复默认的 5 条会话。 |
| 明暗主题切换按钮 | 开启 | 独立侧栏按钮，切换并保存 Codex 的浅色 / 深色外观；悬停显示目标外观 |
| 隐藏额度耗尽提示 | 开启 | 稳定 |
| 隐藏 Plus/Pro 升级提示 | 开启 | 稳定；保留 Codex 软件更新提示 |
| 公式与本地图片预览 | 开启 | 对 `.md` 和 `.markdown` 预览稳定可用；不接管原生表格 |
| 斜杠菜单优化 | 开启 | 稳定 |
| 会话标题重新生成 | 开启 | 本地非临时会话；优先使用 Codex 原生标题建议 |
| 会话 Markdown 导出 | 开启 | 本地非临时会话；直接使用 Codex 原生 App Server |
| 会话永久删除 | 开启 | 本地非临时会话；不可恢复且必须明确确认 |

所有功能开关都位于 **Codex 设置 → Script-Loader → 界面增强**。设置保存在本地，重新加载脚本不会覆盖用户选择。1.4.11 恢复了通过 Codex renderer HTTP 服务获取额度，并隐藏了置顶会话行中重复出现的前置会话图标。插件声明的设置页继续复用当前 Codex 设置页的布局、字体、卡片、控件和滚动容器。Markdown 表格、链接和排版仍交由 Codex 原生预览，项目颜色偏好会从旧版 Codex++ 存储命名空间迁移到 Script Loader 命名空间。

</details>

### 项目配色与主题

![项目配色与独立功能开关](docs/images/settings-overview.png)


在 **界面增强 → 侧栏与会话着色** 中选择 Codex 默认、GitHub 或 VS Code 风格预设；这些预设仅调整 Better UI 添加的项目背景、标题 / 图标和会话着色，不修改 Codex 自身主题、全局背景、字体或代码配色。明暗模式可跟随 Codex，或固定为浅色 / 深色。

- 七个颜色槽位均可分别编辑浅色、深色下的强调色、项目文字 / 图标、项目底色和边框；支持取色器及 `#RRGGBB` 输入。项目右键菜单继续选择槽位，原有项目分配不会被主题覆盖。
- 样式细节包括圆角、边框宽度，以及项目悬停、普通 / 悬停 / 选中会话的着色强度。预览画布底色仅用于预览。
- 配色设置位于侧栏着色开关下方；配色与标题模型的下拉选择直接复用当前 Codex 的 Dropdown / RadioGroup / RadioItem 组件，弹层、选中勾号、键盘操作和主题样式由 Codex 提供。取色、数字输入和导入弹窗仍使用浏览器原生控件。选择预设、明暗模式，或修改颜色并离开输入框后自动保存；可切换编辑浅色 / 深色配色。尺寸选项收在 **高级**，效果收在 **预览**。导入从主题行打开弹窗，先预览，再点击 **应用主题**，也可取消修改。
- **导入 / 导出主题** 支持 Better UI 的完整 JSON 配置（schemaVersion 1，最多 64 KB），可以选择文件或粘贴 JSON。导出包含两个明暗变体与全部样式，适合备份和分享；不直接支持 VS Code 扩展或 Codex 的主题文件。无效导入不会覆盖已保存配置。

项目颜色通过项目自带右键菜单中的 **项目着色** 二级菜单修改。每个颜色选项同时显示文字和颜色样例：“自动”继续按项目名称分配颜色，“无颜色”恢复项目及其会话的 Codex 原生样式。Codex 提供稳定项目 ID 时，手动选择会优先绑定该 ID，并保留项目名称作为兼容回退。插件只向 Codex 的项目菜单数据追加该子菜单，不替换或遮挡原生右键菜单。

使用同一份本地存储的窗口会同步项目配色。若保存失败，Better UI 会显示提示，重新选择颜色即可重试。

本地及云会话均通过 Codex 的稳定项目 ID 识别归属，包括最近或置顶列表中单独显示的云项目会话。普通会话中显示的工作目录名称不会被视为项目归属。

## 原生会话右键操作

![会话标题、Markdown 导出与删除功能示例](docs/images/thread-actions.png)

上图为功能示意，标题和文件名为示例；不是真实操作记录。


- **移动到项目**和**移出项目**继续使用 Codex 原生实现，Better UI Imropvement 不重复添加或替换。
- **重新生成标题**位于原生“重命名”下方。它调用 Codex 重命名输入框的标题建议，直接更新空闲会话的标题。如果 Codex 的最近消息缓存为空，插件会从本地保存的会话中读取最近的用户消息。生成过程中如果你手动改名，插件会保留你的修改。
- **备用模型**用于本地 OpenAI 会话。新会话自动起名或侧栏请求标题建议时，如果原生服务返回空标题，插件会把原生标题提示词交给所选模型，在无工具的临时会话中生成标题。在已确认存在[标题生成故障](https://github.com/openai/codex/issues/71532)的 Windows 构建中，插件直接用备用模型，其他构建优先调用原生服务。备用生成会使用一次模型请求。关闭“会话标题重新生成”可停用此功能。插件不会批量修改已有会话，旧标题可通过右键菜单逐个重新生成。缺少原生建议接口的旧版 Codex 仍使用临时分支压缩方式。
- **导出 Markdown**位于原生分享和复制操作附近。它从 Codex 原生接口读取所选会话，按时间顺序将用户与助手文本及本地图片路径标记保存为 `.md` 文件，不改动剪贴板。系统和开发者上下文、推理及工具载荷不会写入文件。
- **永久删除**使用 Codex 原生确认窗口和删除接口。确认后立即关闭窗口，在后台删除并显示进度；请求完成后才提示成功。已有原生删除菜单项时使用同一流程，不重复添加。删除包含子代理会话，且无法撤销。原生确认窗口不可用时，插件提示错误，不执行删除。
- 三项功能各有独立开关。任一功能启用时，会隐藏 Codex++ 旧的行内“更多/删除”按钮，但不会影响 Codex 原生的置顶和归档按钮。
- 三项功能直接调用本地 Codex App Server，不依赖 Codex++ 会话删除 bridge 或 helper 服务。

## 会话项目着色

![匿名项目与会话配色示例](docs/images/projects-demo.png)

项目与会话名称已替换为示例文字，未修改真实数据。

- 普通侧栏及有限筛选结果中单独显示的会话，会继承所属项目的颜色；项目内条目共用整个项目的颜色框，不另行着色。
- 使用淡色圆角背景，悬停时稍加深，选中时增加细边缘提示；不再显示左侧色条，标题和未读提示保持原生样式。
- 无法确认项目归属的会话保持 Codex 默认样式。
- 可在 **Codex 设置 → Script-Loader → 界面增强** 中单独开启或关闭；项目颜色设置会自动同步到会话。
- 修改项目颜色后，当前已显示的会话颜色会立即同步更新。

## Codex 原生会话分页

当前 Codex 版本自行负责会话发现、项目分组和分页。Better UI Imropvement 不再调用私有历史刷新模块，也不再提供独立历史上限。

- **最近**区域使用 Codex 的无项目会话无限滚动范围。
- 每个项目都有独立的项目 catalog；展开项目后由 Codex 单独加载更早的项目会话。
- 置顶会话继续保留在 Codex 独立的置顶容器中。
- 启用 CC Switch 的“同步会话”后，历史合并仍由 CC Switch/Codex 管理；Better UI Imropvement 既不读取会话文件，也不会创建第二份会话数据库。

## 额度数据规则

![明暗主题下横排和窄侧栏的额度控件，依次展示时钟、日历、硬币、低额度提醒和 API 模式](docs/images/usage-example.png)

从左到右依次是 5 小时额度、每周额度、剩余点数、每周额度不足和 API 模式。明暗主题各展示两种布局，上排为横向工具栏，下排为窄侧栏。图中使用示例数据，实际控件每次显示一项。

- 点击可切换视图，悬停在百分比上可查看本地重置时间。时间采用 24 小时制，每周额度还会显示英文星期缩写，例如 `Wed 16:49`。
- 剩余额度低于 15% 时显示红色提醒。悬停在点数上时，余额保持可见。
- 明暗主题按钮与额度控件可以单独开关，位置在 **设置 → Script-Loader → 界面增强 → 侧栏**。
- 启动后不会把保存的旧额度快照当作当前数据展示。
- 只接受当前 `/wham/usage` 返回的主账户数据；不会使用旧快照、renderer 事件或页面文本作为额度来源。
- 额度控件只读取主账户 `rate_limit`；`additional_rate_limits`（例如 GPT-5.3 Codex 专属额度）不会被合并进主账户额度。
- 只有真实收到 Credit 数据时才显示点数。
- API 或纯 API provider 显示 `API`，不会伪造 ChatGPT 官方额度。
- `market-hide-usage-alert.js` 的功能已经内置，不再需要单独安装。

## 额度提示过滤

![侧栏与提示的独立开关](docs/images/settings-overview.png)


- 隐藏 Codex 额度耗尽提示和升级提示，同时保留会话正文、输入框及软件更新提示。
- 支持 Codex 主界面和内嵌 ChatGPT 页面中的相关提示。
- 可在 **Codex 设置 → Script-Loader → 界面增强** 中启用或关闭。

## Markdown 预览增强

右侧 Markdown 预览增强仅负责：

- 行内与块级公式：`$...$`、`$$...$$`、`\(...\)` 和 `\[...\]`。
- 使用 Codex 内置 KaTeX，不依赖外部数学公式 CDN。
- 根据当前文档解析本地和相对图片路径。
- 选择已渲染公式并查看对应 LaTeX 源码。

Markdown 表格、链接、换行和列宽继续由 Codex 原生预览负责。`$25` 这样的货币金额不会被当成公式分隔符。

![Markdown 预览中的行内与块级公式渲染效果](docs/images/markdown-preview-math.png)

## 兼容性

Better UI Imropvement 通过 Codex Script Loader 运行，不会修改 Codex 官方安装文件。Codex 大版本更新后，依赖界面的功能可能需要适配。

## 可选附加脚本

[`scripts/hidden-user-message-visibility-fix.js`](scripts/hidden-user-message-visibility-fix.js) 是独立的兼容性修复，用于恢复因会话压缩或 steering 渲染异常而被隐藏的用户消息，不属于 Better UI Imropvement 主脚本。

## 开发与贡献

普通使用请下载上面的发布包。只有修改插件时才需要 Node.js 22+；生成 ZIP 还需要 PowerShell 7。

```powershell
git clone https://github.com/JHees/better-ui-improvements-for-codex.git
cd better-ui-improvements-for-codex
npm run check
npm test
npm run package
```

输出为 `dist/better-ui-imropvement-<版本>.zip` 及其 `.sha256`。开发时也可通过 Loader 安装仓库文件夹；入口由 `manifest.json` 指定。插件独立打包和发布，Loader 只负责安装与运行。

欢迎反馈、翻译、截图和小型修复。开始前阅读[贡献指南](CONTRIBUTING.zh-CN.md)。

## 来源与许可

- 当前运行时：[JHees/codex-script-loader](https://github.com/JHees/codex-script-loader)
- Better UI 最后支持 Codex++ 的版本为 `1.2.4`。[脚本市场存档](https://github.com/BigPizzaV3/CodexPlusPlusScriptMarket)
- 当前维护仓库：[JHees/better-ui-improvements-for-codex](https://github.com/JHees/better-ui-improvements-for-codex)

项目使用 [MIT License](LICENSE)。原始版权、来源与许可声明保留在发布脚本和 [`NOTICE.md`](NOTICE.md) 中。

本插件的界面设计曾参考开源的 [Bennett UI 插件](https://github.com/b-nnett/codex-plusplus-bennett-ui)。感谢原作者与贡献者分享他们的工作。
