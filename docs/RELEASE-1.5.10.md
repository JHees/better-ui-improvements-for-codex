# Better UI Imropvement 1.5.10

在一个 Codex 窗口修改项目颜色后，共享同一本地存储的其他窗口会自动更新项目及其会话的配色。

## 修复

- 修复了在多个窗口分别修改项目颜色时，一个窗口可能用旧设置覆盖另一个窗口修改的问题。
- 即使另一个窗口还显示之前的颜色，重新选择该颜色也会生效。
- 选择“自动”后，旧缓存或旧版存储记录不会再覆盖已保存的重置结果。“无颜色”仍保留 Codex 原生样式。
- 如果无法确认项目颜色已写入本地存储，插件会保留原来的选择并提示重试。再次选择目标颜色即可重试。

感谢 @whywhybe 提供详细反馈并在 Windows 上验证多窗口同步。

## 已知问题

部分 Windows 环境中，完全退出并重新启动 Codex Desktop 后，本地存储记录可能丢失。原版 Codex Desktop 在未加载插件时也能复现这一问题。本次更新无法防止这种数据丢失，详情见 [Script Loader #2](https://github.com/JHees/codex-script-loader/issues/2)。

在 Codex Script Loader 中检查插件更新即可。手动安装时，请下载 `better-ui-imropvement-1.5.10.zip`，用配套的 `.sha256` 文件校验后安装。

## English

Change a project’s color in one Codex window and the project and its chats update automatically in other windows that share the same local storage.

### Fixed

- Editing a project in one window could overwrite color changes made in another window. Better UI now reads the latest preferences before applying each change.
- Selecting a previous color again now takes effect even if the window still shows that color.
- After you choose **Auto**, stale caches and legacy preferences no longer override the saved reset. **No color** continues to use Codex’s native styling.
- If Better UI cannot confirm a write to local storage, it keeps the previous selection and shows a warning. Select the desired color again to retry.

Thanks to @whywhybe for the detailed feedback and for verifying cross-window sync on Windows.

### Known issue

On some Windows configurations, local storage entries may disappear after a full restart of Codex Desktop. This has also been reproduced in stock Codex Desktop without any plugins. This update cannot prevent that data loss. See [Script Loader #2](https://github.com/JHees/codex-script-loader/issues/2) for details.

Check for plugin updates in Codex Script Loader. For manual installation, download `better-ui-imropvement-1.5.10.zip` and verify it against the matching `.sha256` file before installing.

[Full Changelog](https://github.com/JHees/better-ui-improvements-for-codex/compare/v1.5.9...v1.5.10)
