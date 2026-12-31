# Better UI Imropvement 1.5.11

右键点击侧栏中的本地会话，又能看到 **重新生成标题** 和 **导出 Markdown** 了。Windows 版 Codex 26.1218.14179.0 上，新建的本地 OpenAI 会话也能自动生成标题。

## 修复

- 适配新版侧栏菜单，保留原生重命名、复制和多选操作。导出 Markdown 会将用户和助手消息保存为 `.md` 文件，保留本地图片路径，不写入推理或工具输出，也不改动剪贴板。
- 旧会话的最近消息缓存为空时，插件会从保存的历史记录读取最近的用户消息。生成期间如果你手动改名，插件会保留你的修改。
- 针对 [Codex 标题服务的 #J 异常](https://github.com/openai/codex/issues/71532)，插件在已验证的 Windows 构建中跳过出错的调用，复用 Codex 的标题提示词和保存流程。其他构建仍优先使用原生服务。

## 使用与升级

标题备用方案适用于本地 OpenAI 会话。每次备用生成会在无工具的临时会话中请求一次所选模型，消耗模型额度。可在 **界面增强 → 会话标题重新生成** 下选择可用的备用模型，或关闭该功能。已有会话不会被批量改名。

在 Codex Script Loader 中检查插件更新即可。手动安装请下载 `better-ui-imropvement-1.5.11.zip`，用配套的 `.sha256` 文件校验后安装。

## English

Right-click a local chat in the sidebar to **Regenerate title** or **Export Markdown** again. This release also restores automatic titles for new local OpenAI chats on Codex Desktop for Windows 26.1218.14179.0.

### Fixed

- The updated sidebar menu now shows both commands alongside native Rename and Copy. Multi-select menus stay unchanged. Markdown export saves user and assistant messages and local image paths to a `.md` file, omits reasoning and tool output, and leaves the clipboard untouched.
- If Codex has no recent messages cached for an older chat, Better UI reads recent user messages from saved history. A manual rename made during generation takes precedence.
- On the verified Windows build, Better UI skips the call affected by the [Codex title service #J error](https://github.com/openai/codex/issues/71532) and reuses the Codex title prompt and save flow. Other builds try native generation first.

### Usage and upgrade

The fallback applies to local OpenAI chats. Each use makes one model request in a temporary chat without tools and counts toward model usage. Choose an available fallback model under **Interface enhancements → Thread title regeneration**, or turn off the feature there. Existing chats keep their titles until you regenerate them individually.

Check for plugin updates in Codex Script Loader. For manual installation, download `better-ui-imropvement-1.5.11.zip` and verify it against the matching `.sha256` file before installing.

[Full Changelog](https://github.com/JHees/better-ui-improvements-for-codex/compare/v1.5.10...v1.5.11)
