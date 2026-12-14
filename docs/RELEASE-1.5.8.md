# Better UI Imropvement 1.5.8

适配 Windows 版 Codex 26.1209.5187.0。更新后，侧栏里的会话操作、用量显示和主题切换重新可用。

## 修复

- 恢复会话和项目的右键菜单。Codex 延迟加载菜单时，插件会保留原生操作。多选会话时，菜单仅显示适用于多选的原生操作。
- 从单个会话菜单请求删除时，继续使用 Codex 的原生确认框。兼容新版接收会话列表的确认接口。
- 恢复标题模型列表和配色设置中的原生下拉菜单。新版侧栏将用量和主题按钮排在个人资料菜单旁，旧版导航栏保留纵向排列。

通过 Codex Script Loader 检查插件更新，或下载 `better-ui-imropvement-1.5.8.zip`，用配套的 `.sha256` 文件校验后安装。现有设置可以继续使用。

## English

This update restores sidebar controls and thread actions in Codex Desktop for Windows 26.1209.5187.0.

- Thread and project context menus work again. Better UI keeps native actions when menus load asynchronously and leaves multi-selection menus to Codex.
- Deleting a single thread still opens the native confirmation dialog, including on builds that expect a list of threads.
- The title model list and native color dropdowns are available again. Usage and theme controls sit beside the profile menu in the new sidebar and retain their vertical layout on older navigation rails.

Check for plugin updates in Codex Script Loader, or verify `better-ui-imropvement-1.5.8.zip` against its `.sha256` file and install the ZIP. Existing settings carry over.

[Full Changelog](https://github.com/JHees/better-ui-improvements-for-codex/compare/v1.5.7...v1.5.8)
