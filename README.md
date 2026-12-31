<div align="center">

# Better UI Imropvement for Codex

**Interface and workflow improvements for Codex Script Loader.**

[![Version](https://img.shields.io/badge/version-1.5.13-14b8a6)](https://github.com/JHees/better-ui-improvements-for-codex)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Runtime](https://img.shields.io/badge/runtime-Codex%20Script%20Loader-111827)](https://github.com/JHees/codex-script-loader)
[![Mode](https://img.shields.io/badge/mode-renderer--only-7c3aed)](#compatibility)

**English** · [简体中文](README.zh-CN.md)

</div>

![Better UI: project colors, usage and Markdown previews](docs/images/cover.png)

[Watch the ~15-second visual tour](docs/images/quick-tour.gif) · A slideshow of screenshots and illustrations, not a live recording.

[Download](https://github.com/JHees/better-ui-improvements-for-codex/releases/latest) · [Install](#install) · [Contribute](CONTRIBUTING.md)

Better UI Imropvement 1.5.13 is a renderer-only plugin for [Codex Script Loader](https://github.com/JHees/codex-script-loader). It brings project-aware sidebar styling, reliable quota display, focused formula and local-image preview support, title regeneration, Markdown export and permanent deletion, and a dedicated settings page into one installable script.

Version 1.5.13 shows [usage icons and balances](#usage-data-behavior) in both sidebar layouts. [Release notes](docs/RELEASE-1.5.13.md)

## Highlights

| Area | What it adds |
| --- | --- |
| Sidebar | Project and conversation colors, project-color controls, and slash-menu polish. |
| Usage | Real 5-hour and weekly quota data, optional Credit view, reset-time tooltips, and explicit `API` mode. |
| History | Leaves ordinary and project conversations to Codex's native, independently scoped pagination. |
| Markdown | Adds KaTeX formulas and local/relative images to `.md` previews while leaving tables, links, and layout to Codex. |
| Thread actions | Adds title regeneration, Markdown export, and confirmed permanent deletion to Codex's built-in thread menu while leaving native project movement in place. |
| Settings | A dedicated Better UI Imropvement panel with per-feature switches. |
| Noise reduction | Hides Codex quota-exhaustion and Plus/Pro upgrade prompts while keeping the composer and app-update notices visible. |

## Install

**Download the ready-made package. No Node.js, Git, or build step is needed.** These steps target Windows. The macOS Loader has not been hardware-tested; see [platform support](https://github.com/JHees/codex-script-loader#platform-support).

1. Download `windows-x64-setup.exe` from the [latest Loader release](https://github.com/JHees/codex-script-loader/releases/latest), or `windows-arm64-setup.exe` for Windows on Arm. Save your work and close Codex before the initial installation, then start it through the **Codex Script Loader** shortcut.
2. Open the [latest Better UI release](https://github.com/JHees/better-ui-improvements-for-codex/releases/latest). Under **Assets**, download `better-ui-imropvement-<version>.zip`. Do not choose GitHub's **Source code** archives. The `.sha256` file is a checksum, not the plugin.
3. In **Codex Settings → Script-Loader**, use plugin management to install a ZIP. Select the downloaded file, review the package name and permissions, then install and enable it. Keep the ZIP compressed.
4. Open **Interface enhancements** and choose the features you want. Project colors or the sidebar usage control provide a visible starting point; usage requires available account data.

**Language** follows the selection in **Codex Settings → Script-Loader → Settings → Language**. Choose English or Simplified Chinese there. Other Loader languages use English in Better UI. On older hosts without the language selector, Better UI follows Codex.

**Update or disable:** Check for plugin updates in Loader; automatic updates are opt-in. Use Interface enhancements to turn individual features off, or disable the entire plugin in Loader. If a package with the previous plugin identity is still installed, remove that old package before installing this one.

For help, open an [issue](https://github.com/JHees/better-ui-improvements-for-codex/issues) with your Codex, Loader and Better UI versions and an anonymized screenshot.

<details>
<summary>Full feature list and defaults</summary>

## Features

| Feature | Default | Support |
| --- | ---: | --- |
| Project backgrounds and colors | On | Stable |
| Conversation project colors | On | Stable for assigned project conversations; ordinary chats keep the default style |
| 5-hour / Weekly / Credit usage | On | Stable when the current page exposes usage data |
| Collapse project chats | On | After expanding a project list, select **Show less** to return to its default five chats. |
| App theme toggle | On | Independent sidebar button switches and saves Codex's light/dark appearance; shows the target mode on hover |
| Hide quota-exhaustion prompts | On | Stable |
| Hide Plus/Pro upgrade prompts | On | Stable; Codex app-update notices remain visible |
| Formula and local-image preview | On | Stable for `.md` and `.markdown` previews; native tables are untouched |
| Slash-menu polish | On | Stable |
| Thread title regeneration | On | Local non-ephemeral threads; uses Codex title suggestions when available |
| Thread Markdown export | On | Local non-ephemeral threads; uses the native Codex App Server |
| Thread permanent deletion | On | Local non-ephemeral threads; irreversible and explicitly confirmed |

Feature switches are available under **Codex Settings → Script-Loader → Interface enhancements**. Preferences are stored locally and survive script reloads. Version 1.4.11 restores quota retrieval through Codex's renderer HTTP service and suppresses the redundant leading chat icon on pinned sidebar rows. The plugin-defined settings page continues to use the current Codex settings layout, typography, cards, controls, and scroll surface. Markdown tables, links, and layout remain delegated to Codex's native preview, and project-color choices continue to migrate from the legacy Codex++ storage namespace to the Script Loader namespace.

</details>

### Project palette and themes

![Project palette and feature controls](docs/images/settings-overview.png)


Under **Interface enhancements → Sidebar and conversation colors**, choose a Codex default, GitHub, or VS Code inspired preset. Presets only style Better UI's project backgrounds, titles/icons and conversation coloring; they do not change Codex's theme, global background, fonts or code palette. Follow Codex's light/dark mode or select a fixed mode.

- Edit all seven color slots in both light and dark variants: accent, project text/icon, background, and border, using a color picker or `#RRGGBB`. Existing per-project slot assignments remain intact.
- Customize corner radius, border width, project hover intensity, and normal/hover/selected conversation tint strength. The preview canvas color only affects the preview.
- Palette settings are grouped below the sidebar coloring switches. Palette and title-model dropdowns mount Codex’s existing Dropdown / RadioGroup / RadioItem components, which provide the popup, checked state, keyboard navigation and theme styling. Color/number inputs and the import dialog remain native browser controls. Presets and modes save immediately; color/text edits save on leaving the field. Switch between light/dark palettes, expand **Advanced** for geometry, or **Preview** for an example. Import opens a dialog and remains a draft until **Apply theme**; it can also be cancelled.
- Import a Better UI theme JSON file or paste JSON (schemaVersion 1, at most 64 KB). Export includes both variants and all styles for backup/sharing. VS Code extension and Codex theme files are not directly supported. Invalid imports leave saved settings intact.

Change a project color from the **Project color** submenu in the project's built-in context menu. Every option includes both a label and a color swatch: **Auto** keeps name-based color assignment, while **No color** restores Codex's native styling for the project and its conversations. Explicit choices are bound to the stable project ID when Codex exposes one, with the project name retained as a compatibility fallback. The plugin appends only this submenu to Codex's project-menu data; it does not replace or cover the native context menu.

Project color edits are shared across windows using the same local storage. If a change cannot be saved, Better UI shows a warning. Select the color again to retry.

Conversation colors use Codex's stable project ID for both local and cloud conversations, including cloud conversations shown separately in recent or pinned lists. A working-directory name shown in an ordinary chat is not treated as project membership.

## Native thread context actions

![Illustrative thread actions: titles, Markdown export and deletion](docs/images/thread-actions.png)

This is a feature illustration with example titles and filenames, not a recording of real operations.


- **Move to project** and **Remove from project** remain Codex-native operations. Better UI Imropvement does not duplicate or replace them.
- **Regenerate title** uses the same suggestion as Codex’s inline rename editor. It applies the suggestion directly to an idle thread unless the title changed while generation was in progress. If Codex has no recent messages cached, the plugin reads recent user messages from the saved local history. Native Rename is still available.
- **Fallback model** applies to local OpenAI chats. If native automatic naming or an inline suggestion returns an empty title, the selected model receives the native title prompt in a temporary chat without tools. On the specific Windows build affected by the [title generation bug](https://github.com/openai/codex/issues/71532), the plugin skips the broken call. Other builds try native generation first. Each fallback uses one model request. Disable thread title regeneration to turn off this fallback. Existing chats keep their titles until you explicitly regenerate them. Older builds without the suggestion helper still use a compacted temporary fork.
- **Export Markdown** appears next to Share and Copy. It saves a `.md` file without changing the clipboard. It reads the selected thread from the Codex App Server and exports chronological user and assistant text plus local-image path markers, excluding system/developer context, reasoning, and tool payloads.
- **Delete permanently** uses Codex's native confirmation dialog and deletion API. After confirmation, the dialog closes immediately while deletion continues in the background with a progress notification; success is reported only after the request completes. An existing native menu item uses the same flow without adding a duplicate. Deletion includes subagent tasks and cannot be undone. If the native dialog is unavailable, the plugin reports an error without deleting anything.
- All three additions have independent switches. When any is active, obsolete Codex++ inline More/Delete buttons are hidden without affecting Codex's Pin or Archive controls.
- These actions call the local Codex App Server directly and do not require the Codex++ session-delete bridge or helper service.

## Conversation project colors

![Anonymized project and conversation colors](docs/images/projects-demo.png)

Project and conversation names are anonymized; the underlying data was not changed.

- Standalone conversation rows inherit their project's color in the normal sidebar and limited-filter results. Rows inside a project share its enclosing color frame without individual coloring.
- The display uses a soft rounded background, a stronger hover tint, and a thin inset outline for the selected row. There is no leading stripe; titles and unread indicators retain their native styling.
- Conversations without a known project keep Codex's default appearance.
- Turn the feature on or off from **Codex Settings → Script-Loader → Interface enhancements**. Project color choices continue to apply automatically.
- Changing a project color updates currently visible conversation rows immediately.

## Native conversation pagination

Current Codex builds own conversation discovery, grouping, and pagination. Better UI Imropvement no longer calls private history-refresh modules or exposes a separate history limit.

- **Recents** uses Codex's projectless infinite-scroll scope.
- Every project uses its own project-scoped catalog and loads older conversations independently when the project is expanded.
- Pinned conversations remain in Codex's separate pinned container.
- When CC Switch unified session history is enabled, CC Switch/Codex still own the merge. Better UI Imropvement neither reads session files nor creates a second conversation database.

## Usage-data behavior

![Light and dark toolbar and compact sidebar previews showing a clock, calendar, coins, a low balance and API mode](docs/images/usage-example.png)

From left to right, the examples show five-hour usage, weekly usage, credits, a low weekly balance and API mode. Each theme shows the horizontal toolbar above the compact sidebar layout. The widget displays one view at a time.

- Click to switch views. Hover over a percentage to see the local reset time in 24-hour format. Weekly resets include a short weekday, such as `Wed 16:49`.
- Remaining usage below 15% appears in red. Hovering over credits keeps the balance visible.
- The light and dark mode toggle works independently of the usage widget. Find both under **Settings → Script-Loader → Interface enhancements → Sidebar**.
- Saved quota snapshots are not presented as fresh data after startup.
- The widget accepts only current main-account data from `/wham/usage`; persisted snapshots, renderer events, and page text are not used as quota sources.
- The quota control reads only the main account `rate_limit`; `additional_rate_limits` such as GPT-5.3 Codex-specific limits are excluded.
- Credit appears only when actual credit data is available.
- API or pure-API providers show `API`; Better UI Imropvement does not fabricate ChatGPT quota values.
- The standalone `market-hide-usage-alert.js` script is no longer needed because that behavior is built in.

## Quota-prompt filtering

![Independent sidebar and notification switches](docs/images/settings-overview.png)


- Hides Codex quota-exhaustion notices and upgrade prompts while keeping conversation content, the composer, and app-update notices visible.
- Works in both the main Codex interface and embedded ChatGPT views.
- Enable or disable it from **Codex Settings → Script-Loader → Interface enhancements**.

## Markdown preview

The right-side Markdown preview enhancement is deliberately limited to:

- Inline and display math: `$...$`, `$$...$$`, `\(...\)`, and `\[...\]`.
- Codex's bundled KaTeX renderer—no external math CDN is required.
- Local and relative image paths resolved from the current document.
- Selecting rendered math to inspect its LaTeX source.

Markdown tables, links, wrapping, and column sizing remain Codex-native. Currency values such as `$25` are not treated as formula delimiters.

![Markdown preview with rendered inline and display math](docs/images/markdown-preview-math.png)

## Compatibility

Better UI Imropvement runs through Codex Script Loader and does not modify the official Codex installation. Features that depend on Codex's interface may need updates after major Codex releases.

## Optional companion script

[`scripts/hidden-user-message-visibility-fix.js`](scripts/hidden-user-message-visibility-fix.js) is an independent compatibility fix for user messages hidden by conversation compaction or steering-rendering issues. It is not part of the Better UI Imropvement core script.

## Development and contributions

For normal use, download the release package above. Development requires Node.js 22+; ZIP packaging also requires PowerShell 7.

```powershell
git clone https://github.com/JHees/better-ui-improvements-for-codex.git
cd better-ui-improvements-for-codex
npm run check
npm test
npm run package
```

Output: `dist/better-ui-imropvement-<version>.zip` and its `.sha256`. For development, Loader can also install the repository folder; `manifest.json` declares its entry point. This plugin is packaged and released independently; Loader installs and runs it.

Feedback, translations, screenshots and focused fixes are welcome. Start with the [contribution guide](CONTRIBUTING.md).

## Credits and license

- Active runtime: [JHees/codex-script-loader](https://github.com/JHees/codex-script-loader)
- The last Better UI version for Codex++ was `1.2.4`. [Script Market archive](https://github.com/BigPizzaV3/CodexPlusPlusScriptMarket)
- Maintained repository: [JHees/better-ui-improvements-for-codex](https://github.com/JHees/better-ui-improvements-for-codex)

Released under the [MIT License](LICENSE). Original copyright, attribution, and permission notices are preserved in the distributed script and [`NOTICE.md`](NOTICE.md).

The interface design was informed by the open-source [Bennett UI plugin](https://github.com/b-nnett/codex-plusplus-bennett-ui). Thank you to its author and contributors for sharing their work.
