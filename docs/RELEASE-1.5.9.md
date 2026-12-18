# Better UI Imropvement 1.5.9

置顶会话现在会沿用所属项目的颜色，包括关联到云项目的本地会话。没有项目的会话仍保留默认背景。

## 修复

- 在 Windows 版 Codex 26.1215.2850.0 中，侧栏结构变化曾导致置顶会话失去项目颜色。插件现在能在新版侧栏中找到项目归属信息。
- 新建会话保存后，侧栏可能暂时保留创建时的临时 ID。此时置顶会话，插件会用正式会话 ID 查找所属项目，无需重新打开侧栏。

在 Codex Script Loader 中检查插件更新即可，已有配色设置会保留。手动安装时，请下载 `better-ui-imropvement-1.5.9.zip`，用同名 `.sha256` 文件校验后安装。

## English

Pinned chats once again match their project’s color, including local chats linked to cloud projects. Chats without a project keep their default background.

### Fixed

- The sidebar update in Codex Desktop for Windows 26.1215.2850.0 caused pinned chats to lose their colors. Better UI can now find project assignments in the updated sidebar.
- When you pin a newly saved chat, the sidebar may still show a temporary ID internally. Better UI now uses the saved conversation ID to find the project without waiting for the sidebar to reopen.

Check for plugin updates in Codex Script Loader. Your existing color settings carry over. For manual installation, download `better-ui-imropvement-1.5.9.zip` and verify it against the matching `.sha256` file before installing.

[Full Changelog](https://github.com/JHees/better-ui-improvements-for-codex/compare/v1.5.8...v1.5.9)
