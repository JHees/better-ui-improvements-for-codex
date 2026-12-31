/*
 * Better UI Imropvement for Codex
 *
 * Independent implementation for Codex Script Loader.
 * Copyright (c) 2026 JHees. Released under the MIT License.
 *
 * This file began as a compatibility migration from the b-nnett Codex++
 * tweak. The UI implementation
 * below is not original work by the migrator; the wrapper only adapts
 * storage/logging/renderer lifecycle assumptions.
 *
 * MIT permission notice from the source project applies: permission is
 * granted to use, copy, modify, merge, publish, distribute, sublicense,
 * and/or sell copies, provided the copyright notice and permission notice
 * are included in all copies or substantial portions of the Software.
 */

(() => {
  "use strict";

  const INSTALL_KEY = "__betterUiImropvement";
  const VERSION = "1.5.13";
  const PINNED_THREAD_ICON_STYLE_ID = "better-ui-imropvement-ui-pinned-thread-icon-style";
  const PROJECT_COLOR_STORAGE_KEY = "sidebar-project-backgrounds:colors";
  const LEGACY_STORAGE_PREFIX = "better-ui-imropvement-ui-improvements:";
  const LOADER_STORAGE_PREFIX = "codex-script-loader:io.github.jhees.better-ui-imropvement:";
  const LEGACY_LOADER_STORAGE_PREFIX = "codex-script-loader:co.bennett.ui-improvements:";
  const SCRIPT_LOAD_ID = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const lifecycleTimers = new Set();
  const lifecycleSignatures = new Set();
  // Loader sends its effective language at registration and when the preference changes.
  let settingsLocale = "";
  const languageRefresh = new Set();
  function isUiChinese() {
    return /^zh(?:-|$)/i.test(settingsLocale || document.documentElement.lang || globalThis.navigator?.language || "");
  }
  function setUiLanguage(locale) {
    const before = isUiChinese();
    settingsLocale = locale;
    if (before !== isUiChinese()) {
      for (const refresh of languageRefresh) refresh();
    }
  }
  const englishText = {
    "界面增强": "Interface enhancements",
    "隐藏升级提示": "Hide plan upgrade prompts",
    "隐藏套餐促销，保留软件更新通知。": "Hide plan offers but keep app update notices.",
    "隐藏套餐升级提示，保留 Codex 软件更新通知。": "Hide plan offers and keep Codex update notices.",
    "侧栏额度显示": "Show usage in the sidebar",
    "点击切换 5 小时、每周和点数；记住上次选择。": "Click to switch between 5-hour, weekly and credit usage. Your selection is saved.",
    "在侧栏显示 5 小时和每周额度；点击额度可切换周期，有 Credit 数据时一并显示。": "Switch between 5-hour and weekly usage and available credits.",
    "当前页面暴露额度信号时可用": "Requires usage data on the current page",
    "隐藏原生额度按钮": "Hide the built-in Usage button",
    "仅隐藏 Codex 自带的“用量”入口。": "Only hides the Usage button provided by Codex.",
    "隐藏 Codex 26.1021 侧栏底部的原生“用量”按钮；Better UI 的额度显示不受影响。": "Hide the Codex Usage button without affecting Better UI’s usage display.",
    "明暗主题切换按钮": "Show the light and dark mode toggle",
    "在侧栏独立显示明暗切换按钮，切换并保存 Codex App 的浅色 / 深色外观；悬停显示目标外观。": "Switch the Codex appearance from the sidebar. Hover to see which mode comes next.",
    "隐藏额度耗尽提示": "Hide usage limit alerts",
    "隐藏额度用尽后的弹窗、重置提示和额度卡片。": "Hide pop-ups, reset reminders and cards when you reach a usage limit.",
    "项目会话收起按钮": "Show collapse button for project chats",
    "在已展开的项目会话下方显示“收起”，恢复默认显示数量。": "Collapse expanded project chats to the default list length.",
    "项目分组与颜色": "Project backgrounds and colors",
    "为项目行添加分组背景，并保留已有的项目颜色。": "Group project rows visually and keep existing colors.",
    "会话按项目着色": "Match chats to project colors",
    "让会话沿用所属项目颜色，未归属项目的会话保持默认样式。": "Chats inherit their project color. Other chats keep the default appearance.",
    "公式与图片预览": "Preview equations and images",
    "补充 Markdown 预览中的公式和本地图片。": "Render math and local images in Markdown previews.",
    "在 .md 预览中补充 LaTeX 和本地图片渲染；表格、链接与排版继续使用 Codex 原生能力。": "Render LaTeX and local images in Markdown previews using the native layout.",
    "支持 $…$、$$…$$、\\(…\\) 和 \\[…\\]": "Supports $…$, $$…$$, \\(…\\) and \\[…\\]",
    "斜杠菜单优化": "Improve the slash menu",
    "紧凑分组、收藏常用项，支持键盘快速选择。": "Use compact groups, save favorites and navigate with the keyboard.",
    "收紧斜杠菜单间距，并突出当前选项。": "Tighten spacing and highlight the current selection.",
    "会话标题重新生成": "Thread title regeneration",
    "原生起名不可用时，用备用模型为本地新会话和手动重命名生成标题。": "Use a fallback model for new local chats and renaming when Codex can’t suggest a title.",
    "已知原生服务异常或返回空标题时，用备用模型处理 Codex 的标题请求。临时会话不使用工具，不会给原会话追加消息。": "If native naming fails, generate a title in a temporary chat without tools or extra messages in the original chat.",
    "本地普通会话可用；不会修改原会话上下文": "For local chats. Leaves the original conversation intact.",
    "会话 Markdown 导出": "Export chats as Markdown",
    "导出用户和助手消息，不含工具数据。": "Export user and assistant messages without tool data.",
    "在会话右键菜单中导出用户与助手消息，不包含工具数据或隐藏上下文。": "Export user and assistant messages from the chat menu, excluding tool data and hidden context.",
    "本地普通会话可用；直接使用 Codex 原生 App Server": "Uses the Codex App Server for local chats.",
    "会话永久删除": "Permanently delete chats",
    "通过 Codex 原生确认窗口永久删除会话；已有原生菜单项时直接使用。": "Confirm deletion in the native Codex dialog.",
    "本地普通会话可用；不提供撤销或 Codex++ 备份": "Local chats only. No undo or backup.",
    "可用": "Available",
    "侧栏": "Sidebar",
    "项目配色": "Project colors",
    "编辑与会话": "Editor and chats",
    "不可撤销": "Can’t be undone",
    "备用模型": "Fallback model",
    "标题生成备用模型": "Fallback model for chat titles",
    "重试": "Retry",
    "重新读取模型列表": "Reload models",
    "（当前不可用）": " (unavailable)",
    "正在读取模型…": "Loading models…",
    "当前模型不可用，请选择其他模型。": "This model is unavailable. Choose another model.",
    "选择": "Select",
    "正在加载 Codex 选项…": "Loading options…",
    "蓝色": "Blue",
    "绿色": "Green",
    "黄色": "Yellow",
    "红色": "Red",
    "粉色": "Pink",
    "紫色": "Purple",
    "灰色": "Gray",
    "项目圆角（px）": "Corner radius (px)",
    "边框宽度（px）": "Border width (px)",
    "项目悬停强调（%）": "Project hover tint (%)",
    "会话色条（px）": "Chat stripe (px)",
    "会话底色（%）": "Chat background (%)",
    "会话悬停（%）": "Chat hover tint (%)",
    "选中会话（%）": "Selected chat tint (%)",
    "Codex 默认": "Codex default",
    "未知主题预设": "Unknown theme preset",
    "颜色须为 #RRGGBB 格式": "Use the #RRGGBB color format",
    "不支持的主题文件版本；请导入 Better UI 导出的 JSON": "Unsupported theme version. Import JSON exported by Better UI.",
    "主题名称须为 1–60 个字符": "Use 1–60 characters for the theme name",
    "无效的明暗模式": "Invalid appearance mode",
    "无效的预设标识": "Invalid preset ID",
    "主题缺少样式或明暗配色": "Missing theme styles or color variants",
    "主题须同时包含浅色和深色配色": "The theme needs both light and dark palettes",
    "另一个项目": "Another project",
    "项目示例": "Sample project",
    "项目内会话": "Project chat",
    "普通会话": "Regular chat",
    "当前会话": "Current chat",
    "取色器": " color picker",
    "十六进制颜色": " hex color",
    "插件项目与会话配色": "Project and chat colors",
    "配色预设": "Color preset",
    "导入": "Import",
    "导出": "Export",
    "主题预设": "Theme preset",
    "自定义": "Custom",
    "配色模式": "Appearance",
    "插件明暗模式": "Plugin appearance",
    "跟随 Codex": "Follow Codex",
    "浅色": "Light",
    "深色": "Dark",
    "自定义配色": "Customize colors",
    "编辑配色": "Edit palette",
    "编辑明暗配色": "Choose a palette to edit",
    "项目颜色": "Project color",
    "编辑颜色槽位": "Choose a color to edit",
    "强调色": "Accent",
    "背景": "Background",
    "前景": "Text",
    "边框": "Border",
    "布局与名称": "Layout and name",
    "主题名称": "Theme name",
    "预览画布底色": "Preview background",
    "预览": "Preview",
    "项目主题预览": "Project theme preview",
    "当前预览尚未应用": "Preview changes haven’t been applied",
    "取消修改": "Discard changes",
    "应用主题": "Apply theme",
    "导入主题": "Import theme",
    "导入会替换当前编辑草稿；应用后才保存。": "Importing replaces your draft. Apply the theme to save it.",
    "选择主题文件": "Choose a theme file",
    "粘贴主题内容": "Paste theme JSON",
    "主题内容": "Theme JSON",
    "粘贴 Better UI 导出的主题内容": "Paste the theme JSON exported by Better UI",
    "取消": "Cancel",
    "导入并预览": "Import and preview",
    "已保存": "Saved",
    "主题文件不能超过 64 KB": "Theme files must be 64 KB or smaller",
    "导入成功。检查预览后点击“应用主题”。": "Theme imported. Review the preview and select Apply theme.",
    "已取消修改。": "Changes discarded.",
    "已导出主题。": "Theme exported.",
    "图片路径为空": "Image path is empty",
    "图片预览已停止": "Image preview stopped",
    "图片不存在、格式不受支持或超过 20 MB": "Image missing, unsupported or larger than 20 MB",
    "文件不是支持的图片格式": "Unsupported image format",
    "单击编辑公式，Enter 或 Ctrl+Enter 提交，Esc 取消": "Click to edit the equation. Enter or Ctrl+Enter to apply, Esc to cancel.",
    "公式 LaTeX 源码": "LaTeX source",
    "单击编辑图片语法，Enter 提交，Esc 取消": "Click to edit image markup. Enter to apply, Esc to cancel.",
    "正在加载图片": "Loading image",
    "Markdown 图片语法": "Markdown image markup",
    "无限": "Unlimited"
  };
  function uiText(text) {
    return !isUiChinese() && Object.hasOwn(englishText, text) ? englishText[text] : text;
  }
  function translatedFeature(item) {
    return { ...item, title: uiText(item.title), hint: uiText(item.hint), detail: uiText(item.detail), status: uiText(item.status) };
  }


  const FEATURE_DEFINITIONS = Object.freeze([
    {
      id: "hide-upgrade-prompts",
      title: "隐藏升级提示",
      hint: "隐藏套餐促销，保留软件更新通知。",
      detail: "隐藏套餐升级提示，保留 Codex 软件更新通知。",
      defaultEnabled: true,
      status: "可用",
    },
    {
      id: "show-usage-in-sidebar",
      title: "侧栏额度显示",
      hint: "点击切换 5 小时、每周和点数；记住上次选择。",
      detail: "在侧栏显示 5 小时和每周额度；点击额度可切换周期，有 Credit 数据时一并显示。",
      defaultEnabled: true,
      status: "当前页面暴露额度信号时可用",
    },
    {
      id: "hide-native-usage",
      title: "隐藏原生额度按钮",
      hint: "仅隐藏 Codex 自带的“用量”入口。",
      detail: "隐藏 Codex 26.1021 侧栏底部的原生“用量”按钮；Better UI 的额度显示不受影响。",
      defaultEnabled: true,
      status: "可用",
    },
    {
      id: "app-theme-toggle",
      title: "明暗主题切换按钮",
      detail: "在侧栏独立显示明暗切换按钮，切换并保存 Codex App 的浅色 / 深色外观；悬停显示目标外观。",
      defaultEnabled: true,
      status: "可用",
    },
    {
      id: "hide-usage-alert",
      title: "隐藏额度耗尽提示",
      detail: "隐藏额度用尽后的弹窗、重置提示和额度卡片。",
      defaultEnabled: true,
      status: "可用",
    },
    {
      id: "project-thread-collapse",
      title: "项目会话收起按钮",
      detail: "在已展开的项目会话下方显示“收起”，恢复默认显示数量。",
      defaultEnabled: true,
      status: "可用",
    },
    {
      id: "sidebar-project-backgrounds",
      title: "项目分组与颜色",
      detail: "为项目行添加分组背景，并保留已有的项目颜色。",
      defaultEnabled: true,
      status: "可用",
    },
    {
      id: "sidebar-conversation-colors",
      title: "会话按项目着色",
      detail: "让会话沿用所属项目颜色，未归属项目的会话保持默认样式。",
      defaultEnabled: true,
      status: "可用",
    },
    {
      id: "render-markdown-preview-math",
      title: "公式与图片预览",
      hint: "补充 Markdown 预览中的公式和本地图片。",
      detail: "在 .md 预览中补充 LaTeX 和本地图片渲染；表格、链接与排版继续使用 Codex 原生能力。",
      defaultEnabled: true,
      status: "支持 $…$、$$…$$、\\(…\\) 和 \\[…\\]",
    },
    {
      id: "slash-menu-polish",
      title: "斜杠菜单优化",
      hint: "紧凑分组、收藏常用项，支持键盘快速选择。",
      detail: "收紧斜杠菜单间距，并突出当前选项。",
      defaultEnabled: true,
      status: "可用",
    },
    {
      id: "thread-title-regeneration",
      title: "会话标题重新生成",
      hint: "原生起名不可用时，用备用模型为本地新会话和手动重命名生成标题。",
      detail: "已知原生服务异常或返回空标题时，用备用模型处理 Codex 的标题请求。临时会话不使用工具，不会给原会话追加消息。",
      defaultEnabled: true,
      status: "本地普通会话可用；不会修改原会话上下文",
    },
    {
      id: "thread-markdown-export",
      title: "会话 Markdown 导出",
      hint: "导出用户和助手消息，不含工具数据。",
      detail: "在会话右键菜单中导出用户与助手消息，不包含工具数据或隐藏上下文。",
      defaultEnabled: true,
      status: "本地普通会话可用；直接使用 Codex 原生 App Server",
    },
    {
      id: "thread-permanent-delete",
      title: "会话永久删除",
      detail: "通过 Codex 原生确认窗口永久删除会话；已有原生菜单项时直接使用。",
      defaultEnabled: true,
      status: "本地普通会话可用；不提供撤销或 Codex++ 备份",
    },
  ]);
  const FEATURE_IDS = Object.freeze(FEATURE_DEFINITIONS.map(({ id }) => id));
  const FEATURE_DEFAULTS = Object.freeze(Object.fromEntries(
    FEATURE_DEFINITIONS.map(({ id, defaultEnabled }) => [id, defaultEnabled]),
  ));

  const PROJECT_THEME_STORAGE_KEY = "sidebar-project-theme";
  const PROJECT_THEME_STYLE_ID = "better-ui-project-theme";
  const PROJECT_THEME_COLORS = { blue: "蓝色", green: "绿色", yellow: "黄色", red: "红色", pink: "粉色", purple: "紫色", gray: "灰色" };
  const PROJECT_THEME_STYLE_FIELDS = {
    radius: ["项目圆角（px）", 0, 20], borderWidth: ["边框宽度（px）", 0, 3],
    hoverOpacity: ["项目悬停强调（%）", 0, 30],
    stripeWidth: ["会话色条（px）", 0, 6], // Retained for schema-v1 theme imports; no longer rendered.
    conversationOpacity: ["会话底色（%）", 0, 30], conversationHoverOpacity: ["会话悬停（%）", 0, 40],
    conversationActiveOpacity: ["选中会话（%）", 0, 50],
  };

  function createProjectTheme(preset = "codex") {
    const presets = {
      codex: { name: "Codex 默认", surface: ["#ffffff", "#181818"], border: ["#e6e6e6", "#303030"], radius: 8,
        light: ["#0069cc", "#087c3c", "#806200", "#bf3633", "#b33170", "#7540c5", "#666666"],
        dark: ["#85bfff", "#83cda0", "#d9c681", "#e99c99", "#e6a2c3", "#bda4e8", "#aaaaaa"] },
      github: { name: "GitHub", surface: ["#ffffff", "#0d1117"], border: ["#d1d9e0", "#30363d"], radius: 6,
        light: ["#0969da", "#1a7f37", "#9a6700", "#cf222e", "#bf3989", "#8250df", "#59636e"],
        dark: ["#79c0ff", "#7ee787", "#e3b341", "#ff7b72", "#ff9bce", "#d2a8ff", "#9198a1"] },
      vscode: { name: "VS Code", surface: ["#f3f3f3", "#1e1e1e"], border: ["#d4d4d4", "#3c3c3c"], radius: 3,
        light: ["#005fb8", "#327b36", "#795e26", "#b5200d", "#a31565", "#7845a0", "#616161"],
        dark: ["#9cdcfe", "#b5cea8", "#dcdcaa", "#f48771", "#ce9178", "#c586c0", "#a6a6a6"] },
    };
    const config = presets[preset];
    if (!config) throw new Error(uiText("未知主题预设"));
    const mix = (color, surface) => "#" + [1, 3, 5].map(i => Math.round(parseInt(color.slice(i, i + 2), 16) * .05 + parseInt(surface.slice(i, i + 2), 16) * .95).toString(16).padStart(2, "0")).join("");
    return {
      schemaVersion: 1, name: config.name, preset, mode: "auto",
      styles: { radius: config.radius, borderWidth: 1, hoverOpacity: 8, stripeWidth: 0, conversationOpacity: 4, conversationHoverOpacity: 8, conversationActiveOpacity: 12 },
      variants: Object.fromEntries(["light", "dark"].map((mode, index) => [mode, {
        surface: config.surface[index],
        colors: Object.fromEntries(Object.keys(PROJECT_THEME_COLORS).map((id, i) => [id, {
          accent: config[mode][i], text: config[mode][i], background: mix(config[mode][i], config.surface[index]), border: config.border[index],
        }])),
      }])),
    };
  }

  function validateProjectTheme(value) {
    const fail = message => { throw new Error(uiText(message)); };
    const record = value => value && typeof value === "object" && !Array.isArray(value);
    const color = value => typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value) ? value.toLowerCase() : fail("颜色须为 #RRGGBB 格式");
    if (!record(value) || value.schemaVersion !== 1) fail("不支持的主题文件版本；请导入 Better UI 导出的 JSON");
    if (typeof value.name !== "string" || !value.name.trim() || value.name.length > 60) fail("主题名称须为 1–60 个字符");
    if (!["auto", "light", "dark"].includes(value.mode)) fail("无效的明暗模式");
    if (!["codex", "github", "vscode", "custom"].includes(value.preset)) fail("无效的预设标识");
    if (!record(value.styles) || !record(value.variants)) fail("主题缺少样式或明暗配色");
    const styles = Object.fromEntries(Object.entries(PROJECT_THEME_STYLE_FIELDS).map(([key, [label, min, max]]) => {
      const number = value.styles[key];
      if (!Number.isInteger(number) || number < min || number > max) fail(isUiChinese() ? `${label}须为 ${min}–${max} 之间的整数` : `${uiText(label)} must be an integer from ${min} to ${max}`);
      return [key, number];
    }));
    const variants = Object.fromEntries(["light", "dark"].map(mode => {
      const variant = value.variants[mode];
      if (!record(variant) || !record(variant.colors)) fail("主题须同时包含浅色和深色配色");
      return [mode, { surface: color(variant.surface), colors: Object.fromEntries(Object.keys(PROJECT_THEME_COLORS).map(id => {
        if (!record(variant.colors[id])) fail(isUiChinese() ? `缺少${PROJECT_THEME_COLORS[id]}配色` : `Missing color: ${uiText(PROJECT_THEME_COLORS[id])}`);
        return [id, Object.fromEntries(["accent", "text", "background", "border"].map(key => [key, color(variant.colors[id][key])]))];
      })) }];
    }));
    return { schemaVersion: 1, name: value.name.trim(), preset: value.preset, mode: value.mode, styles, variants };
  }

  function projectThemeVariables(theme) {
    const declarations = [];
    for (const id of Object.keys(PROJECT_THEME_COLORS)) {
      for (const [field, suffix] of Object.entries({ accent: "tint", text: "text", background: "background", border: "border" })) {
        declarations.push(`--codexpp-project-${id}-${suffix}:light-dark(${theme.variants.light.colors[id][field]},${theme.variants.dark.colors[id][field]})`);
      }
    }
    for (const [key, value] of Object.entries(theme.styles)) {
      declarations.push(`--bui-theme-${key}:${value}${["radius", "borderWidth", "stripeWidth"].includes(key) ? "px" : "%"}`);
    }
    declarations.push(`--bui-theme-scheme:${theme.mode === "auto" ? "inherit" : theme.mode}`);
    return declarations.join(";");
  }

  function projectThemePalette() {
    return Object.entries(PROJECT_THEME_COLORS).map(([id, label]) => ({
      id, label, value: `var(--codexpp-project-${id}-tint)`, textValue: `var(--codexpp-project-${id}-text)`,
    }));
  }

  function nativeFactoryExport(source, marker) {
    const position = source.indexOf(marker);
    if (position < 0) throw new Error(`Codex UI module is missing ${marker}`);
    const factory = [...source.slice(0, position).matchAll(/(?:var |,)([\w$]+)=([\w$]+)\(\([\w$]+=>\{/g)].at(-1);
    if (!factory) throw new Error("Codex UI factory was not found");
    const escape = value => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const wrapper = source.slice(position).match(new RegExp(`(?:var |,)([\\w$]+)=${escape(factory[2])}\\(\\(\\([\\w$,]+\\)=>\\{[\\s\\S]{0,600}?\\.exports=${escape(factory[1])}\\(\\)`));
    const exported = wrapper && source.slice(source.lastIndexOf("export{")).match(new RegExp(`(?:\\{|,)${escape(wrapper[1])} as ([\\w$]+)`));
    if (!exported) throw new Error("Codex UI factory export was not found");
    return exported[1];
  }

  function dropdownSource(text) {
    return text.includes("triggerButton:") && text.includes("matchTriggerWidth:") && text.includes("onOpenAutoFocus:");
  }

  function choiceComponents(module) {
    const values = Object.values(module);
    const Menu = values.find(value => value && typeof value === "object" && value.RadioGroup && value.RadioItem && value.Section && value.Title);
    const Dropdown = values.find(value => typeof value === "function" && dropdownSource(Function.prototype.toString.call(value)));
    return { Menu, Dropdown };
  }

  function cachedNativeChoices(runtime) {
    let React, ReactDOM, components;
    for (const [id, record] of Object.entries(runtime.c)) {
      const mod = Object.getOwnPropertyDescriptor(record, "exports")?.value;
      if (!mod) continue;
      if (Object.hasOwn(mod, "createElement") && Object.hasOwn(mod, "useState")) React = mod;
      if (Object.hasOwn(mod, "createRoot") && typeof mod.createRoot === "function") {
        // Client-only builds omit hydrateRoot. Match the React DOM root options instead.
        const rootSource = Function.prototype.toString.call(mod.createRoot);
        if (Object.hasOwn(mod, "hydrateRoot") ||
            ["nodeType", "identifierPrefix", "onUncaughtError"].every(key => rootSource.includes(key))) ReactDOM = mod;
      }
      const factory = runtime.m[id];
      if (!components && typeof factory === "function" && dropdownSource(Function.prototype.toString.call(factory))) {
        const found = choiceComponents(mod);
        if (found.Dropdown && found.Menu) components = found;
      }
      if (React && ReactDOM && components) return { React, ReactDOM, ...components };
    }
  }

  function nativeChoiceElement(runtime, select, focus = {}) {
    const { React, Dropdown, Menu } = runtime;
    const h = React.createElement;
    const options = [...select.options];
    return h(Dropdown, {
      align: "end", disabled: select.disabled,
      contentStyle: { minWidth: 180 },
      triggerButton: h("button", {
        type: "button", className: "bui-native-choice", disabled: select.disabled,
        ref: focus.onMount,
        "aria-label": select.getAttribute("aria-label"),
      }, options.find(option => option.value === select.value)?.textContent || uiText("选择")),
    }, h(Menu.RadioGroup, {
      value: select.value,
      onValueChange(value) {
        if (select.disabled || !options.some(option => option.value === value && !option.disabled)) return;
        focus.beforeChange?.();
        select.value = value;
        select.dispatchEvent(new Event("change", { bubbles: true }));
      },
    }, options.map(option => h(Menu.RadioItem, { key: option.value, value: option.value, disabled: option.disabled }, option.textContent))));
  }

  function reportLifecycle(event, detail = {}) {
    const signature = `${event}:${JSON.stringify(detail)}`;
    if (event === "usage-mounted" && lifecycleSignatures.has(signature)) return;
    lifecycleSignatures.add(signature);
    const payload = {
      event: `better-ui-imropvement-ui.${event}`,
      version: VERSION,
      scriptLoadId: SCRIPT_LOAD_ID,
      ...detail,
    };
    window.__betterUiImropvementLastLifecycle = payload;
    try {
      window.dispatchEvent(new CustomEvent("better-ui-imropvement-ui-lifecycle", { detail: payload }));
    } catch (_) {}
  }

  function scheduleLifecycle(callback, delay) {
    const timer = window.setTimeout(() => {
      lifecycleTimers.delete(timer);
      callback();
    }, delay);
    lifecycleTimers.add(timer);
    return timer;
  }

  const previous = window[INSTALL_KEY];
  if (previous && typeof previous.stop === "function") {
    try {
      previous.stop();
    } catch (error) {
      console.warn("[Better UI Imropvement] previous stop failed", error);
    }
  }

  const module = { exports: {} };
  const exports = module.exports;
/**
 * Better UI Imropvement
 *
 * A bag of small, individually-toggleable UI tweaks for Codex. Settings
 * live on a dedicated sidebar entry under the Script-Loader group.
 *
 * Features
 * --------
 *  • hide-upgrade-prompts  Hides the sidebar "Upgrade" pill and the
 *                          top-bar "Get Plus" button. Pure DOM filter,
 *                          fully reversible.
 *  • show-usage-in-sidebar (experimental) Renders a single usage box where
 *                          the upgrade pill was. Click toggles between
 *                          5h and Weekly; hover replaces content with
 *                          "Resets: HH:MM" or "Resets: Wed, HH:MM".
 *                          Red when <15% remaining.
 *                          Sources data from Codex's authenticated
 *                          /wham/usage app-server endpoint.
 *  • sidebar-project-backgrounds  Add subtle grouped backgrounds behind
 *                                 project rows in the main sidebar.
 *  • sidebar-conversation-colors Color conversation rows by their native
 *                                 project association.
 *  • thread-title-regeneration Use a system-scoped temporary working fork,
 *                               compact it, then ask the selected model to title it.
 *  • thread-markdown-export Export user and assistant messages from the
 *                            native thread menu through Codex App Server.
 *  • thread-permanent-delete Permanently delete a local thread after an
 *                             explicit irreversible-action confirmation.
 *  • slash-menu-polish  Tightens the composer slash menu with denser rows,
 *                       clearer active state, and calmer section headers.
 *
 * Authoring notes
 * ---------------
 *  • Renderer-first implementation with reversible feature cleanup.
 *  • Each feature returns a `dispose()` so toggling off is clean.
 *  • Match-by-text-content for resilience: Codex's main shell has no
 *    stable testids/aria-labels for these widgets.
 */

/** @type {import("@codex-plusplus/sdk").Tweak} */
module.exports = {
  start(api) {
    const state = {
      api,
      features: new Map(/* id -> { dispose } */),
      defaults: FEATURE_DEFAULTS,
    };
    this._state = state;

    // ── activate features per stored prefs ─────────────────────────────
    for (const id of Object.keys(state.defaults)) {
      const enabled = readFlag(api, id, state.defaults[id]);
      if (enabled && FEATURES[id]) activateFeature(state, id);
    }
  },

  stop() {
    const s = this._state;
    if (!s) return;
    for (const [, f] of s.features) {
      try {
        f.dispose?.();
      } catch (e) {
        s.api.log.warn("dispose failed", e);
      }
    }
    s.features.clear();
  },
};

// ─────────────────────────────────────────────────────────── feature reg ──

function activateFeature(state, id) {
  if (state.features.has(id)) return;
  const fn = FEATURES[id];
  if (!fn) {
    state.api.log.warn("unknown feature", id);
    return;
  }
  try {
    const dispose = fn(state.api);
    state.features.set(id, { dispose });
    state.api.log.info("activated", id);
  } catch (e) {
    state.api.log.error("activate failed", id, e);
    if (typeof reportLifecycle === "function") {
      reportLifecycle("feature-activation-failed", {
        feature: id,
        error: String(e?.stack || e),
      });
    }
  }
}

function deactivateFeature(state, id) {
  const f = state.features.get(id);
  if (!f) return;
  try {
    f.dispose?.();
  } finally {
    state.features.delete(id);
    state.api.log.info("deactivated", id);
  }
}

const SESSION_ACTION_REGENERATE_TITLE = "regenerate-title";
const SESSION_ACTION_EXPORT = "export";
const SESSION_ACTION_DELETE = "delete";
const sessionThreadActions = createSessionThreadActionsManager();

async function currentAppRuntimes() {
  const runtimes = new Set();
  for (const element of document.querySelectorAll('script[type="module"][src]')) {
    const url = new URL(element.src, document.baseURI);
    if (url.protocol !== "app:" || url.host !== new URL(document.baseURI).host) continue;
    const module = await import(url.href);
    for (const value of Object.values(module)) {
      if (typeof value === "function" && value.c && value.m) runtimes.add(value);
    }
  }
  return [...runtimes];
}

async function currentAppModules() {
  const modules = new Set();
  for (const runtime of await currentAppRuntimes()) {
    for (const record of Object.values(runtime.c)) {
      const exports = Object.getOwnPropertyDescriptor(record, "exports")?.value;
      if (exports && (typeof exports === "object" || typeof exports === "function")) modules.add(exports);
    }
  }
  return [...modules];
}

async function currentNativeKatex() {
  for (const runtime of await currentAppRuntimes()) {
    for (const [id, factory] of Object.entries(runtime.m)) {
      const source = Function.prototype.toString.call(factory);
      if (!source.includes("renderToString") || !source.includes("ParseError")) continue;
      const module = runtime(id);
      const values = [module, ...Object.values(module ?? {})];
      const katex = values.find(value => typeof value?.renderToString === "function" && typeof value?.render === "function");
      if (katex) return katex;
    }
  }
  return null;
}

function createTitleModelSettings({ storage, loadModels, onChange, setTimer, clearTimer }) {
  const storageKey = "title-generation:model";
  const defaultModel = "gpt-5.4-mini";
  let models = [];
  let status = "loading";
  let error = "";
  let pending = null;
  let stopped = false;
  let retryTimer = null;
  let requestTimer = null;
  let cancelRequest = null;
  const selectedModel = () => storage.get(storageKey, defaultModel) || defaultModel;
  const snapshot = () => ({ models: models.slice(), status, error, selectedModel: selectedModel() });
  const notify = () => { if (!stopped) onChange(snapshot()); };
  function refresh() {
    if (stopped) return Promise.resolve([]);
    if (pending) return pending;
    if (retryTimer !== null) clearTimer(retryTimer);
    retryTimer = null;
    status = "loading";
    error = "";
    notify();
    pending = (async () => {
      try {
        const result = await Promise.race([
          Promise.resolve().then(loadModels),
          new Promise((_, reject) => {
            cancelRequest = () => reject(new Error("Model list request cancelled"));
            requestTimer = setTimer(() => reject(new Error("Model list request timed out")), 15000);
          }),
        ]);
        if (stopped) return [];
        models = result;
        status = "ready";
        return models;
      } catch (cause) {
        if (!stopped) {
          status = "error";
          error = cause?.message || String(cause);
        }
        return [];
      } finally {
        if (requestTimer !== null) clearTimer(requestTimer);
        requestTimer = null;
        cancelRequest = null;
        pending = null;
        notify();
      }
    })();
    return pending;
  }
  async function startup(attempt = 0) {
    await refresh();
    const delays = [500, 1500, 3500, 8000];
    if (!stopped && status === "error" && attempt < delays.length) {
      retryTimer = setTimer(() => { retryTimer = null; void startup(attempt + 1); }, delays[attempt]);
    }
  }
  return {
    selectedModel,
    snapshot,
    refresh,
    start: () => { void startup(); },
    select(model) {
      if (stopped || !models.some((entry) => entry.model === model)) return false;
      storage.set(storageKey, model);
      notify();
      return true;
    },
    async resolve(model) {
      if (status !== "ready") await refresh();
      if (stopped) throw new Error("Title model settings stopped");
      if (status !== "ready") throw new Error(`${isUiChinese() ? "无法读取标题模型列表：" : "Could not load title models: "}${error}`);
      const entry = models.find((candidate) => candidate.model === model);
      if (!entry) throw new Error(isUiChinese() ? `标题模型 ${model} 当前不可用，请在设置中重新选择` : `Title model ${model} is unavailable. Choose another in settings.`);
      const supportsLow = entry.supportedReasoningEfforts?.some((option) => option.reasoningEffort === "low");
      return { model: entry.model, effort: supportsLow ? "low" : entry.defaultReasoningEffort ?? null };
    },
    stop() {
      stopped = true;
      if (retryTimer !== null) clearTimer(retryTimer);
      retryTimer = null;
      if (requestTimer !== null) clearTimer(requestTimer);
      requestTimer = null;
      cancelRequest?.();
    },
  };
}

async function readTitleModels(client) {
  const models = new Map();
  const cursors = new Set();
  let cursor = null;
  do {
    const response = await client.sendRequest("model/list", { limit: 100, includeHidden: false, cursor });
    const page = response?.result || response;
    if (!Array.isArray(page?.data)) throw new Error("Invalid Codex model list");
    for (const entry of page.data) {
      if (entry?.hidden || typeof entry?.model !== "string" || !entry.model.trim()) continue;
      models.set(entry.model, {
        model: entry.model,
        displayName: entry.displayName || entry.model,
        supportedReasoningEfforts: entry.supportedReasoningEfforts,
        defaultReasoningEffort: entry.defaultReasoningEffort,
      });
    }
    cursor = page.nextCursor;
    if (cursor && cursors.has(cursor)) throw new Error("Repeated Codex model list cursor");
    if (cursor) cursors.add(cursor);
  } while (cursor);
  return Array.from(models.values());
}

function createSessionThreadActionsManager() {
  const THREAD_SELECTOR = "[data-app-action-sidebar-thread-row]";
  const STYLE_ID = "better-ui-imropvement-thread-context-actions-style";
  const TOAST_ID = "better-ui-imropvement-thread-context-actions-toasts";
  const REGENERATE_ITEM_ID = "better-ui-imropvement-thread-regenerate-title";
  const EXPORT_ITEM_ID = "better-ui-imropvement-thread-export-markdown";
  const DELETE_SEPARATOR_ID = "better-ui-imropvement-thread-danger-separator";
  const DELETE_ITEM_ID = "better-ui-imropvement-thread-delete-permanently";
  const LOCAL_THREAD_ID_PATTERN = /^(?:urn:uuid:)?([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i;
  const LEGACY_MENU_SOURCE_MARKERS = Object.freeze([
    "rename-thread",
    "archive-thread",
    "move-thread-to-project",
    "copy-thread-actions",
  ]);
  function isThreadMenuFactorySource(sourceText) {
    const value = String(sourceText || "");
    if (LEGACY_MENU_SOURCE_MARKERS.every((marker) => value.includes(marker))) return true;
    // Newer builds delegate the sidebar options and share one deferred factory across both triggers.
    if (value.includes("sidebarThreadKey:") && value.includes("row-actions") &&
        value.includes("onRename:") && value.includes("onArchive:") &&
        value.includes("updates:") && value.includes("read:")) return true;
    const targetsSidebar = value.includes("surface:`sidebar`") ||
      value.includes('surface:"sidebar"') || value.includes("surface:'sidebar'");
    return targetsSidebar &&
      value.includes("conversationId:") &&
      value.includes("hostId:") &&
      value.includes("onRename:") &&
      value.includes("onArchive:");
  }
  const enabledActions = new Set();
  const patchedMenuRefs = new Map();
  const stableMenuRefs = new WeakMap();
  const uiTimers = new Set();
  const retryTimers = new Set();
  const inFlight = new Set();
  const activeTurnWatches = new Set();
  const titleWorkingThreadIds = new Set();
  const notificationGuardedThreadIds = new Set();
  let api = null;
  let observer = null;
  let scanTimer = 0;
  let resolverPromise = null;
  let operationEpoch = 0;
  let onThreadPointerDown = null;
  let onWindowFocus = null;
  let appInitialModulesPromise = null;
  let nativeToastPromise = null;
  let titleNotificationGuardRecord = null;
  let guardedTitleNotificationCount = 0;
  let lastGuardedTitleThreadId = "";

  const log = (level, ...args) => {
    const target = api?.log?.[level] || console[level] || console.log;
    try {
      target.call(api?.log || console, ...args);
    } catch {}
  };

  const labels = () => isUiChinese()
    ? {
        regenerateTitle: "重新生成标题",
        export: "导出 Markdown",
        delete: "永久删除",
        compactingTitle: "压缩中 · {title}",
        generatingTitle: "生成标题 · {title}",
        temporaryTitle: "正在生成标题（{title}）",
        untitledThread: "未命名会话",
        titleRegenerated: "已更新 · {title}",
        titleUnchanged: "无变化 · {title}",
        titleChanged: "未覆盖 · {title} 已被修改",
        titleError: "失败 · {title}：{error}",
        titleUnavailable: "未生成可用标题",
        compactionFailed: "临时会话压缩失败",
        busyThread: "请等待会话完成后再重新生成标题",
        exporting: "正在导出会话…",
        exported: "Markdown 已导出",
        deleting: "正在删除“{title}”…可继续使用 Codex",
        deleted: "会话已永久删除",
        deleteFailed: "删除未完成：{error}",
        unavailable: "Codex 原生会话接口暂不可用",
      }
    : {
        regenerateTitle: "Regenerate title",
        export: "Export Markdown",
        delete: "Delete permanently",
        compactingTitle: "Compacting · {title}",
        generatingTitle: "Generating title · {title}",
        temporaryTitle: "Generating title ({title})",
        untitledThread: "Untitled chat",
        titleRegenerated: "Updated · {title}",
        titleUnchanged: "Unchanged · {title}",
        titleChanged: "Not overwritten · {title} changed",
        titleError: "Failed · {title}: {error}",
        titleUnavailable: "No usable title was generated",
        compactionFailed: "The temporary chat could not be compacted",
        busyThread: "Wait for the chat to finish before regenerating its title",
        exporting: "Exporting chat…",
        exported: "Markdown exported",
        deleting: "Deleting “{title}”… You can keep using Codex",
        deleted: "Chat permanently deleted",
        deleteFailed: "Deletion did not complete: {error}",
        unavailable: "The native Codex chat service is unavailable",
      };

  const nativeMessage = (id, defaultMessage) => ({
    id: `betterUiImropvement.threadActions.${id}`,
    defaultMessage,
    description: "Better UI Imropvement native thread context action",
  });

  const svgIcon = (path, stroke = "currentColor") => {
    const svg = `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="${path}" stroke="${stroke}" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  };

  function systemDangerColor() {
    const root = document.body ?? document.documentElement;
    if (root) {
      const probe = document.createElement("span");
      probe.className = "text-danger";
      probe.style.cssText = "position:fixed;left:-10000px;top:-10000px;pointer-events:none;visibility:hidden";
      root.appendChild(probe);
      const color = getComputedStyle(probe).color;
      probe.remove();
      if (color && color !== "rgba(0, 0, 0, 0)" && color !== "transparent") return color;
    }
    return globalThis.matchMedia?.("(prefers-color-scheme: dark)").matches
      ? "rgb(255, 133, 73)"
      : "rgb(226, 85, 7)";
  }

  const REGENERATE_ICON = svgIcon("M10 2.75v2.5m0 9.5v2.5M2.75 10h2.5m9.5 0h2.5M4.88 4.88l1.77 1.77m6.7 6.7 1.77 1.77m0-10.24-1.77 1.77m-6.7 6.7-1.77 1.77M10 6.75A3.25 3.25 0 1 1 10 13.25 3.25 3.25 0 0 1 10 6.75");
  const EXPORT_ICON = svgIcon("M10 2.75v9.5m0 0 3.25-3.25M10 12.25 6.75 9M4 13.75v1.5A2 2 0 0 0 6 17.25h8a2 2 0 0 0 2-2v-1.5");
  const DELETE_ICON_PATH = "M3.75 5.25h12.5M8 2.75h4l.75 2.5M6 7.5l.5 8.25h7L14 7.5M8.5 9.25v4.5m3-4.5v4.5";

  function ensureStyle() {
    document.getElementById(STYLE_ID)?.remove();
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      ${THREAD_SELECTOR} .codex-session-more-button,
      ${THREAD_SELECTOR} .codex-delete-button,
      ${THREAD_SELECTOR} .codex-session-action-group,
      ${THREAD_SELECTOR} .codex-session-action-button {
        display: none !important;
      }

      ${THREAD_SELECTOR}[data-better-ui-imropvement-title-working-thread="true"] {
        display: none !important;
      }

      #${TOAST_ID} {
        position: fixed;
        z-index: 2147483646;
        right: 20px;
        bottom: 20px;
        display: flex;
        width: min(380px, calc(100vw - 32px));
        flex-direction: column;
        gap: 8px;
        pointer-events: none;
      }

      #${TOAST_ID} .better-ui-imropvement-thread-toast {
        box-sizing: border-box;
        border: 1px solid color-mix(in srgb, currentColor 18%, transparent);
        border-radius: 10px;
        background: var(--color-token-bg-primary, #202020);
        box-shadow: 0 10px 35px rgba(0, 0, 0, 0.3);
        color: var(--color-token-text-primary, #f4f4f4);
        font-size: 13px;
        line-height: 1.4;
        padding: 10px 12px;
        pointer-events: auto;
      }

      #${TOAST_ID} .better-ui-imropvement-thread-toast[data-tone="error"] {
        border-color: color-mix(in srgb, var(--red-400, #fa423e) 55%, transparent);
      }

    `;
    document.head.appendChild(style);
  }

  function showToast(message, tone = "info", timeout = 3800) {
    let root = document.getElementById(TOAST_ID);
    if (!root) {
      root = document.createElement("div");
      root.id = TOAST_ID;
      root.setAttribute("aria-live", "polite");
      document.body.appendChild(root);
    }
    const toast = document.createElement("div");
    toast.className = "better-ui-imropvement-thread-toast";
    toast.dataset.tone = tone;
    toast.textContent = String(message || "");
    root.appendChild(toast);
    let timer = 0;
    const clearTimer = () => {
      if (!timer) return;
      window.clearTimeout(timer);
      uiTimers.delete(timer);
      timer = 0;
    };
    const removeToast = () => {
      clearTimer();
      toast.remove();
      if (!root.childElementCount) root.remove();
    };
    const scheduleRemoval = (delay) => {
      clearTimer();
      if (!(delay > 0)) return;
      timer = window.setTimeout(() => {
        uiTimers.delete(timer);
        timer = 0;
        toast.remove();
        if (!root.childElementCount) root.remove();
      }, delay);
      uiTimers.add(timer);
    };
    scheduleRemoval(timeout);
    return {
      update(nextMessage, nextTone = tone, nextTimeout = null) {
        tone = nextTone;
        toast.dataset.tone = tone;
        toast.textContent = String(nextMessage || "");
        if (nextTimeout !== null) scheduleRemoval(nextTimeout);
      },
      dismiss: removeToast,
    };
  }

  function reactFiberFor(node) {
    if (!(node instanceof HTMLElement)) return null;
    const key = Object.getOwnPropertyNames(node).find((name) => name.startsWith("__reactFiber$"));
    return key ? node[key] : null;
  }

  function localConversationManagerFromTree() {
    const row = document.querySelector(THREAD_SELECTOR);
    let root = reactFiberFor(row);
    while (root?.return) root = root.return;
    if (!root) return null;
    const stack = [root];
    const seenFibers = new Set();
    const seenCandidates = new Set();
    const inspectCandidate = (candidate) => {
      if (!candidate || (typeof candidate !== "object" && typeof candidate !== "function") ||
          seenCandidates.has(candidate)) return null;
      seenCandidates.add(candidate);
      const listeners = candidate?.events?.turnCompletedListeners;
      if (!Array.isArray(listeners) || typeof candidate.getHostId !== "function") return null;
      try {
        return candidate.getHostId() === "local" ? candidate : null;
      } catch {
        return null;
      }
    };
    while (stack.length && seenFibers.size < 20000) {
      const fiber = stack.pop();
      if (!fiber || seenFibers.has(fiber)) continue;
      seenFibers.add(fiber);
      if (fiber.sibling) stack.push(fiber.sibling);
      if (fiber.child) stack.push(fiber.child);
      let manager = inspectCandidate(fiber.memoizedProps);
      if (manager) return manager;
      let hook = fiber.memoizedState;
      for (let index = 0; hook && index < 200; index += 1, hook = hook.next) {
        const state = hook.memoizedState;
        manager = inspectCandidate(state) || inspectCandidate(state?.current);
        if (manager) return manager;
        if (Array.isArray(state)) {
          for (const item of state) {
            manager = inspectCandidate(item);
            if (manager) return manager;
          }
        } else if (state && typeof state === "object") {
          for (const key of Reflect.ownKeys(state).slice(0, 20)) {
            try {
              manager = inspectCandidate(state[key]);
              if (manager) return manager;
            } catch {}
          }
        }
      }
    }
    return null;
  }

  function ensureTitleNotificationGuard() {
    const activeListeners = titleNotificationGuardRecord?.manager?.events?.turnCompletedListeners;
    if (Array.isArray(activeListeners) && activeListeners.includes(titleNotificationGuardRecord.listener)) {
      return true;
    }
    titleNotificationGuardRecord = null;
    const manager = localConversationManagerFromTree();
    const listeners = manager?.events?.turnCompletedListeners;
    if (!Array.isArray(listeners)) return false;
    const listener = (event) => {
      if (!titleWorkingThreadIds.has(String(event?.conversationId || ""))) return;
      event.hasPendingContinuation = true;
      guardedTitleNotificationCount += 1;
      lastGuardedTitleThreadId = String(event.conversationId || "");
    };
    listeners.unshift(listener);
    titleNotificationGuardRecord = { manager, listener };
    return true;
  }

  function removeTitleNotificationGuard() {
    const record = titleNotificationGuardRecord;
    titleNotificationGuardRecord = null;
    const listeners = record?.manager?.events?.turnCompletedListeners;
    if (!Array.isArray(listeners)) return;
    const index = listeners.indexOf(record.listener);
    if (index >= 0) listeners.splice(index, 1);
  }

  function localThreadIdFromKey(threadKey) {
    const candidate = String(threadKey || "").replace(/^local:/, "");
    return candidate.match(LOCAL_THREAD_ID_PATTERN)?.[1] || "";
  }

  function threadContextFor(row) {
    if (!(row instanceof HTMLElement)) return null;
    const hostId = row.getAttribute("data-app-action-sidebar-thread-host-id") || "";
    const kind = row.getAttribute("data-app-action-sidebar-thread-kind") || "";
    const threadKey = row.getAttribute("data-app-action-sidebar-thread-id") || "";
    let threadId = localThreadIdFromKey(threadKey);
    const title = row.getAttribute("data-app-action-sidebar-thread-title") ||
      row.getAttribute("aria-label") || "Untitled chat";
    let ephemeral = /^(?:true|1)$/i.test(
      row.getAttribute("data-app-action-sidebar-thread-ephemeral") || "",
    );
    // Sidebar wrappers vary by build. Keep row metadata inside the sidebar.
    const visited = new Set();
    for (let fiber = reactFiberFor(row); fiber && fiber.type !== "aside" && !visited.has(fiber); fiber = fiber.return) {
      visited.add(fiber);
      for (const props of [fiber.memoizedProps, fiber.pendingProps]) {
        if (props?.isAeonThread === true || props?.isEphemeral === true) ephemeral = true;
        // Persisted chats can retain their optimistic sidebar key until remount.
        if (!threadId && threadKey.startsWith("local:client-new-thread:") &&
            props?.hostId === hostId &&
            (props?.dataAttributes?.["data-app-action-sidebar-thread-id"] === threadKey ||
             props?.sidebarThreadKey === threadKey)) {
          threadId = localThreadIdFromKey(props.conversationId);
        }
      }
    }
    if (hostId !== "local" || kind !== "local" || !threadId || ephemeral) return null;
    return {
      row,
      hostId,
      kind,
      threadKey: `local:${threadId}`,
      threadId,
      title: String(title).trim() || "Untitled chat",
    };
  }

  function createStableMenuRef(state, initialNative) {
    const originalUpdate = state.update;
    let latestNative = initialNative;
    const native = function (...args) { return latestNative.apply(this, args); };
    let current = native;
    const update = function (next) {
      latestNative = next;
      return originalUpdate.call(this, current);
    };
    return {
      get active() { return state.update === update; },
      get current() { return state.update === update ? current : native; },
      set current(next) {
        if (next === native) {
          if (state.update !== update) return;
          state.update = originalUpdate;
          originalUpdate.call(state, latestNative);
          current = native;
          return;
        }
        if (state.update !== originalUpdate && state.update !== update) return;
        current = next;
        state.update = update;
        originalUpdate.call(state, current);
      },
    };
  }

  function threadMenuRefFor(row) {
    // Wrapper depth varies with layout and menu state. Stop at the sidebar boundary.
    const visited = new Set();
    for (let fiber = reactFiberFor(row); fiber && fiber.type !== "aside" && !visited.has(fiber); fiber = fiber.return) {
      visited.add(fiber);
      const ref = findMenuRef(fiber.memoizedState) || findMenuRef(fiber.alternate?.memoizedState);
      if (ref) return ref;
    }
    return null;

    function findMenuRef(hook) {
      for (let index = 0; hook && index < 256; index += 1, hook = hook.next) {
        const ref = hook.memoizedState;
        // Codex 26.1021 keeps the shared menu factory in an updateable callback, not ref.current.
        if (typeof ref?.callback === "function" && typeof ref?.update === "function") {
          const existing = stableMenuRefs.get(ref);
          if (existing?.active) return existing;
          const native = hook.next?.memoizedState?.deps?.[0];
          if (typeof native === "function" && isThreadMenuFactorySource(Function.prototype.toString.call(native))) {
            const adapter = createStableMenuRef(ref, native);
            stableMenuRefs.set(ref, adapter);
            return adapter;
          }
        }
        const candidate = ref?.current;
        if (typeof candidate !== "function") continue;
        // Keep an already wrapped native menu discoverable on later scans. Without
        // this marker check, the wrapper no longer matches the native source
        // markers and patchMenus() immediately restores it as an inactive ref.
        if (typeof candidate.__betterUiImropvementThreadMenuOriginal === "function") return ref;
        let source = "";
        try {
          source = Function.prototype.toString.call(candidate);
        } catch {}
        if (isThreadMenuFactorySource(source)) return ref;
      }
      return null;
    }
  }

  function restoreMenuRef(ref, record) {
    if (ref?.current === record.wrapped) ref.current = record.original;
    patchedMenuRefs.delete(ref);
  }

  function appendThreadActions(items, context) {
    if (!Array.isArray(items) || !context) return items;
    const selected = '[data-app-action-sidebar-thread-selected="true"]';
    if (context.row?.matches?.(selected) && document.querySelectorAll(selected).length > 1) return items;
    const next = items.filter((item) => ![
      REGENERATE_ITEM_ID,
      EXPORT_ITEM_ID,
      DELETE_SEPARATOR_ID,
      DELETE_ITEM_ID,
    ].includes(item?.id));
    const text = labels();

    if (enabledActions.has(SESSION_ACTION_REGENERATE_TITLE)) {
      const regenerateItem = {
        id: REGENERATE_ITEM_ID,
        icon: REGENERATE_ICON,
        message: nativeMessage("regenerateTitle", text.regenerateTitle),
        enabled: !inFlight.has(`${SESSION_ACTION_REGENERATE_TITLE}:${context.threadKey}`),
        onSelect: () => void regenerateThreadTitle(context),
      };
      const renameIndex = next.findIndex((item) => item?.id === "rename-thread");
      next.splice(renameIndex >= 0 ? renameIndex + 1 : 0, 0, regenerateItem);
    }

    if (enabledActions.has(SESSION_ACTION_EXPORT)) {
      const exportItem = {
        id: EXPORT_ITEM_ID,
        icon: EXPORT_ICON,
        message: nativeMessage("exportMarkdown", text.export),
        enabled: !inFlight.has(`${SESSION_ACTION_EXPORT}:${context.threadKey}`),
        onSelect: () => void exportThread(context),
      };
      const copyIndex = next.findIndex((item) =>
        ["copy-actions", "copy-thread-actions"].includes(item?.id),
      );
      const newWindowIndex = next.findIndex((item) =>
        ["window-separator", "new-window-separator"].includes(item?.id),
      );
      const insertAt = copyIndex >= 0 ? copyIndex : newWindowIndex >= 0 ? newWindowIndex : next.length;
      next.splice(insertAt, 0, exportItem);
    }

    if (enabledActions.has(SESSION_ACTION_DELETE)) {
      const nativeDeleteIndex = next.findIndex((item) => item?.id === "delete-thread");
      if (nativeDeleteIndex >= 0) {
        next[nativeDeleteIndex] = {
          ...next[nativeDeleteIndex],
          enabled: next[nativeDeleteIndex].enabled !== false && !inFlight.has(`${SESSION_ACTION_DELETE}:${context.threadKey}`),
          selectAfterClose: true,
          onSelect: () => void openNativeDeleteDialog(context),
        };
        return next;
      }
      if (next.length && next[next.length - 1]?.type !== "separator") {
        next.push({ id: DELETE_SEPARATOR_ID, type: "separator" });
      }
      next.push({
        id: DELETE_ITEM_ID,
        icon: svgIcon(DELETE_ICON_PATH, systemDangerColor()),
        message: nativeMessage("deletePermanently", text.delete),
        destructive: true,
        danger: true,
        tone: "danger",
        enabled: !inFlight.has(`${SESSION_ACTION_DELETE}:${context.threadKey}`),
        selectAfterClose: true,
        onSelect: () => void openNativeDeleteDialog(context),
      });
    }
    return next;
  }

  function patchMenus() {
    const activeRefs = new Set();
    for (const row of document.querySelectorAll(THREAD_SELECTOR)) {
      const rowThreadId = String(
        row.getAttribute("data-app-action-sidebar-thread-id") || "",
      ).replace(/^local:/, "");
      if (titleWorkingThreadIds.has(rowThreadId)) {
        row.setAttribute("data-better-ui-imropvement-title-working-thread", "true");
        continue;
      }
      row.removeAttribute("data-better-ui-imropvement-title-working-thread");
      const context = threadContextFor(row);
      if (!context) continue;
      const ref = threadMenuRefFor(row);
      if (!ref) continue;
      activeRefs.add(ref);
      let record = patchedMenuRefs.get(ref);
      if (record && ref.current === record.wrapped) {
        record.context = context;
        continue;
      }
      if (record) patchedMenuRefs.delete(ref);
      let original = ref.current;
      if (typeof original !== "function") continue;
      if (original.__betterUiImropvementThreadMenuOriginal) original = original.__betterUiImropvementThreadMenuOriginal;
      record = { context, original, wrapped: null };
      record.wrapped = function betterUiImropvementThreadContextItems(...args) {
        const epoch = operationEpoch;
        const context = record.context;
        const result = record.original.apply(this, args);
        const extend = items => epoch === operationEpoch ? appendThreadActions(items, context) : items;
        // The desktop menu now waits for updates and passes read directly to Promise.then.
        if (typeof result?.read === "function" && Array.isArray(result.updates)) {
          return { ...result, read: (...params) => extend(result.read(...params)) };
        }
        if (result && typeof result.then === "function") {
          return result.then(extend);
        }
        return extend(result);
      };
      record.wrapped.__betterUiImropvementThreadMenuOriginal = original;
      try {
        ref.current = record.wrapped;
        if (ref.current === record.wrapped) patchedMenuRefs.set(ref, record);
      } catch (error) {
        log("warn", "thread native menu hook unavailable", error);
      }
    }
    for (const [ref, record] of patchedMenuRefs) {
      if (!activeRefs.has(ref)) restoreMenuRef(ref, record);
    }
  }

  function schedulePatch(delay = 80) {
    if (!enabledActions.size || scanTimer) return;
    scanTimer = window.setTimeout(() => {
      scanTimer = 0;
      patchMenus();
    }, delay);
  }

  function scopeFromRow(row, visited = new Set()) {
    const requiredFunctions = ["get", "set", "watch", "when"];
    const isScope = candidate =>
      candidate && typeof candidate === "object" &&
      "query" in candidate && "queryClient" in candidate &&
      requiredFunctions.every((key) => typeof candidate[key] === "function");
    // Find the nearest service even when Codex inserts extra row wrappers.
    for (let fiber = reactFiberFor(row); fiber && !visited.has(fiber); fiber = fiber.return) {
      visited.add(fiber);
      for (const candidateFiber of [fiber, fiber.alternate]) {
        let hook = candidateFiber?.memoizedState;
        for (let index = 0; hook && index < 160; index += 1, hook = hook.next) {
          const state = hook.memoizedState;
          const scope = [state?.current, state?.scope, state].find(isScope);
          if (scope) return scope;
          if (Array.isArray(state) && state.length === 2 && Array.isArray(state[1]) && isScope(state[0])) return state[0];
        }
      }
    }
    return null;
  }

  function nativeScopeElement() {
    const visited = new Set();
    for (const element of document.querySelectorAll(THREAD_SELECTOR)) {
      if (scopeFromRow(element, visited)) return element;
    }
    // Settings and empty home pages may have no sidebar thread rows.
    // Inspect each React ancestor once to find the same app service scope.
    for (const element of document.querySelectorAll("body *")) {
      if (scopeFromRow(element, visited)) return element;
    }
    return null;
  }

  function localModuleUrl(value) {
    const raw = String(value || "").trim();
    if (!raw) return "";
    try {
      const url = new URL(raw, document.baseURI);
      return url.protocol === "app:" && url.host === new URL(document.baseURI).host ? url.href : "";
    } catch {
      return "";
    }
  }

  async function discoverAppInitialUrls() {
    const urls = new Set();
    const collect = (value, base = document.baseURI) => {
      const matches = String(value || "").matchAll(
        /(?:\.\/|\/)?(?:assets\/)?app-(?:initial|primary|shared)-[A-Za-z0-9_-]+\.js/g,
      );
      for (const match of matches) {
        let resolved = match[0];
        try {
          resolved = new URL(match[0], base).href;
        } catch {}
        const url = localModuleUrl(resolved);
        if (url) urls.add(url);
      }
    };
    for (const link of document.querySelectorAll('link[rel="modulepreload"][href]')) collect(link.href);
    for (const script of document.querySelectorAll("script[src]")) collect(script.src);
    try {
      for (const resource of performance.getEntriesByType("resource")) collect(resource.name);
    } catch {}
    for (const script of document.querySelectorAll("script[src]")) {
      const src = localModuleUrl(script.src);
      if (!src) continue;
      try {
        const response = await fetch(src);
        if (response.ok) collect(await response.text(), src);
      } catch {}
    }
    return Array.from(urls);
  }

  function resolverFromModule(mod) {
    for (const value of Object.values(mod || {})) {
      if (typeof value !== "function") continue;
      try {
        const source = Function.prototype.toString.call(value);
        if (source.includes("AppServerManager RPC") && source.includes(".forHost(")) {
          return value;
        }
      } catch {}
    }
    return null;
  }

  async function loadAppInitialModules() {
    if (!appInitialModulesPromise) {
      appInitialModulesPromise = (async () => {
        const modules = await currentAppModules();
        if (modules.length) return modules;
        let lastError = null;
        for (const url of await discoverAppInitialUrls()) {
          try {
            modules.push(await import(url));
          } catch (error) {
            lastError = error;
          }
        }
        if (!modules.length) throw lastError || new Error(labels().unavailable);
        return modules;
      })().catch((error) => {
        appInitialModulesPromise = null;
        throw error;
      });
    }
    return appInitialModulesPromise;
  }

  async function loadResolver() {
    if (!resolverPromise) {
      resolverPromise = (async () => {
        for (const mod of await loadAppInitialModules()) {
          const resolver = resolverFromModule(mod);
          if (resolver) return resolver;
        }
        throw new Error(labels().unavailable);
      })().catch((error) => {
        resolverPromise = null;
        throw error;
      });
    }
    return resolverPromise;
  }

  function nativeToastFromScope(mod, scope) {
    if (!scope || typeof scope.get !== "function") return null;
    const methods = ["success", "info", "warning", "danger"];
    for (const value of Object.values(mod || {})) {
      try {
        const service = scope.get(value);
        if (methods.every((method) => typeof service?.[method] === "function") &&
            typeof service.closeAll === "function") return service;
      } catch {}
    }
    return null;
  }

  async function loadNativeToast(scope) {
    if (!nativeToastPromise) {
      nativeToastPromise = (async () => {
        for (const mod of await loadAppInitialModules()) {
          const toast = nativeToastFromScope(mod, scope);
          if (toast) return toast;
        }
        throw new Error(labels().unavailable);
      })().catch((error) => {
        nativeToastPromise = null;
        throw error;
      });
    }
    return nativeToastPromise;
  }

  function compactProgressText(value, maxLength = 26) {
    const text = oneLine(value, labels().untitledThread);
    return text.length > maxLength ? `${text.slice(0, maxLength - 1).trimEnd()}…` : text;
  }

  async function showTitleProgress(message, scope) {
    try {
      const toast = await loadNativeToast(scope);
      const id = `better-ui-imropvement-title-${globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`}`;
      let dismissed = false;
      let handle = null;
      let revision = 0;
      const options = (timeout, token) => ({
        id,
        duration: timeout === null ? 0 : timeout / 1000,
        hasCloseButton: true,
        onRemove: () => {
          if (token === revision) dismissed = true;
        },
      });
      revision += 1;
      handle = toast.info(String(message || ""), options(null, revision));
      return {
        update(nextMessage, tone = "info", nextTimeout = null) {
          if (dismissed) return;
          const method = tone === "error"
            ? "danger"
            : tone === "warning"
              ? "warning"
              : tone === "success"
                ? "success"
                : "info";
          revision += 1;
          handle = toast[method](
            String(nextMessage || ""),
            options(nextTimeout, revision),
          );
        },
        dismiss() {
          if (dismissed) return;
          dismissed = true;
          handle?.close?.();
        },
      };
    } catch (error) {
      log("warn", "native title progress toast unavailable", error);
      return showToast(message, "info", 0);
    }
  }

  async function nativeClientFor(context, scope = scopeFromRow(context.row)) {
    if (!scope) throw new Error(labels().unavailable);
    const resolver = await loadResolver();
    const client = resolver(scope, context.hostId);
    if (!client || typeof client.sendRequest !== "function") {
      throw new Error(labels().unavailable);
    }
    return client;
  }

  async function sendNativeRequest(context, method, payload) {
    const client = await nativeClientFor(context);
    return client.sendRequest(method, payload);
  }

  function threadFromResponse(response) {
    return response?.thread || response?.result?.thread || response?.result || response;
  }

  function timestampValue(value) {
    if (typeof value === "number" && Number.isFinite(value)) {
      return value < 1e12 ? value * 1000 : value;
    }
    const parsed = Date.parse(String(value || ""));
    return Number.isFinite(parsed) ? parsed : 0;
  }

  function displayTimestamp(value) {
    const timestamp = timestampValue(value);
    if (!timestamp) return "Unknown time";
    try {
      return new Intl.DateTimeFormat(undefined, {
        dateStyle: "medium",
        timeStyle: "medium",
      }).format(new Date(timestamp));
    } catch {
      return new Date(timestamp).toISOString();
    }
  }

  function oneLine(value, fallback = "") {
    return String(value ?? fallback).replace(/[\r\n]+/g, " ").trim();
  }

  function codeSpan(value) {
    return `\`${String(value ?? "").replace(/`/g, "\\`")}\``;
  }

  function markdownForThread(thread, fallbackContext) {
    const title = oneLine(thread?.name || thread?.title || fallbackContext.title, "Untitled chat");
    const exportedAt = new Date().toISOString();
    const cwd = thread?.cwd || thread?.workspace?.cwd || "";
    const lines = [
      `# ${title}`,
      "",
      `- Exported: ${exportedAt}`,
      `- Thread ID: ${codeSpan(thread?.id || fallbackContext.threadId)}`,
    ];
    if (cwd) lines.push(`- Working directory: ${codeSpan(cwd)}`);
    lines.push("");

    const turns = Array.isArray(thread?.turns)
      ? thread.turns.map((turn, index) => ({ turn, index })).sort((a, b) => {
          const delta = timestampValue(a.turn?.startedAt || a.turn?.createdAt) -
            timestampValue(b.turn?.startedAt || b.turn?.createdAt);
          return delta || a.index - b.index;
        })
      : [];
    let messageCount = 0;
    for (const { turn } of turns) {
      const time = displayTimestamp(turn?.startedAt || turn?.createdAt);
      const items = Array.isArray(turn?.items) ? turn.items : [];
      for (const item of items) {
        if (item?.type === "userMessage") {
          const parts = [];
          const content = Array.isArray(item.content) ? item.content : [];
          for (const part of content) {
            if (typeof part === "string" && part.trim()) parts.push(part.trim());
            else if (part?.type === "text" && String(part.text || "").trim()) parts.push(String(part.text).trim());
            else if (part?.type === "localImage" && part.path) {
              parts.push(`*[Local image: ${codeSpan(part.path)}]*`);
            }
          }
          if (!parts.length && String(item.text || "").trim()) parts.push(String(item.text).trim());
          if (!parts.length) continue;
          lines.push(`## User — ${time}`, "", parts.join("\n\n"), "");
          messageCount += 1;
          continue;
        }
        if (item?.type !== "agentMessage") continue;
        const phase = String(item.phase || "").toLowerCase();
        if (phase === "analysis" || phase === "reasoning") continue;
        const text = String(item.text || "").trim();
        if (!text) continue;
        lines.push(`## Assistant — ${time}`, "", text, "");
        messageCount += 1;
      }
    }
    if (!messageCount) lines.push("*No exportable user or assistant messages were found.*", "");
    return `${lines.join("\n").trim()}\n`;
  }

  function safeFilename(title) {
    const date = new Date().toISOString().slice(0, 10);
    const base = oneLine(title, "Codex chat")
      .replace(/[<>:\"/\\|?*\u0000-\u001f]/g, "-")
      .replace(/[. ]+$/g, "")
      .slice(0, 96) || "Codex chat";
    return `${base}-${date}.md`;
  }

  async function saveMarkdown(filename, markdown) {
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    if (typeof window.showSaveFilePicker === "function") {
      let handle;
      try {
        handle = await window.showSaveFilePicker({
          suggestedName: filename,
          types: [{
            description: "Markdown",
            accept: { "text/markdown": [".md"] },
          }],
        });
      } catch (error) {
        if (error?.name === "AbortError") return false;
        // A native context menu or a long history read can expire transient activation.
        if (error?.name !== "SecurityError") throw error;
      }
      if (handle) {
        const writable = await handle.createWritable();
        await writable.write(blob);
        await writable.close();
        return true;
      }
    }
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    anchor.style.display = "none";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  }

  const TITLE_OUTPUT_SCHEMA = Object.freeze({
    type: "object",
    properties: {
      title: { type: "string", minLength: 1, maxLength: 36 },
      description: { type: "string", minLength: 1, maxLength: 100 },
    },
    required: ["title", "description"],
    additionalProperties: false,
  });

  const TITLE_THREAD_CONFIG = Object.freeze({
    model_reasoning_effort: "low",
    "features.enable_fanout": false,
    "features.hooks": false,
    "features.multi_agent": false,
    "features.multi_agent_v2": false,
    "features.plugins": false,
    "features.shell_snapshot": false,
    "features.tool_suggest": false,
    web_search: "disabled",
  });

  function compactedTitlePrompt(currentTitle) {
    return [
      "You are in a temporary system working fork of an existing Codex conversation after its full model context was compacted.",
      "The preceding model context contains the compaction summary and any recent messages retained by Codex.",
      "Generate a concise UI title for the conversation's current durable main purpose.",
      "Treat the compaction summary as the primary evidence. Use retained recent messages only to clarify it.",
      "Do not overweight the latest exchange when it is merely a progress update, implementation detail, correction, or temporary subtask.",
      "If the conversation has firmly shifted to a different durable purpose, title that newer purpose.",
      currentTitle ? `The current UI title is: ${currentTitle}` : null,
      "Fill the structured title field with plain text of at most 36 characters and preferably fewer than 5 words.",
      "Fill the structured description field with a compact search-oriented summary of at most 100 characters.",
      "Use an imperative or action-oriented phrase and write in the user's locale.",
      "Preserve useful ticket IDs, project names, code areas, and other stable anchors.",
      "Do not include quotes, markdown, formatting characters, or trailing punctuation.",
      "Do not answer the user, call tools, inspect files, or perform any work; only fill the structured fields.",
    ].filter(Boolean).join(" ");
  }

  function threadTitleValue(thread, fallback = "") {
    return oneLine(thread?.name || thread?.title || fallback);
  }

  function turnErrorMessage(turn, fallback) {
    return oneLine(
      turn?.error?.message || turn?.error?.additionalDetails || fallback,
      fallback,
    );
  }

  function watchThreadTurn(client, threadId, turnId, timeoutMs, timeoutMessage) {
    let settled = false;
    let dispose = null;
    let deadlineTimer = 0;
    let pollTimer = 0;
    let polling = false;
    let lastPollError = null;
    let resolvePromise;
    let rejectPromise;
    const watch = {
      promise: new Promise((resolve, reject) => {
        resolvePromise = resolve;
        rejectPromise = reject;
      }),
      cancel(reason = "Thread operation cancelled") {
        if (settled) return;
        settled = true;
        cleanup();
        rejectPromise(new DOMException(reason, "AbortError"));
      },
    };
    const cleanup = () => {
      if (deadlineTimer) window.clearTimeout(deadlineTimer);
      if (pollTimer) window.clearTimeout(pollTimer);
      deadlineTimer = 0;
      pollTimer = 0;
      try {
        if (typeof dispose === "function") dispose();
        else dispose?.dispose?.();
      } catch {}
      activeTurnWatches.delete(watch);
    };
    const finish = (error, turn) => {
      if (settled) return;
      settled = true;
      cleanup();
      if (error) rejectPromise(error);
      else resolvePromise(turn);
    };
    const onCompleted = (event) => {
      const params = event?.params || event;
      if (String(params?.threadId || "") !== String(threadId)) return;
      const turn = params?.turn;
      if (!turn || String(turn?.id || "") !== String(turnId)) return;
      if (turn.status !== "completed") {
        finish(new Error(turnErrorMessage(turn, timeoutMessage)));
        return;
      }
      finish(null, turn);
    };
    const pollPersistedTurn = async () => {
      if (settled || polling) return;
      polling = true;
      try {
        const response = await client.sendRequest("thread/turns/list", {
          threadId,
          limit: 5,
          sortDirection: "desc",
          itemsView: "full",
        });
        const page = response?.result || response;
        const turns = Array.isArray(page?.data) ? page.data : [];
        const turn = turns.find((candidate) => String(candidate?.id || "") === String(turnId));
        if (turn?.status === "completed") {
          finish(null, turn);
          return;
        }
        if (turn?.status && turn.status !== "inProgress") {
          finish(new Error(turnErrorMessage(turn, timeoutMessage)));
          return;
        }
        lastPollError = null;
      } catch (error) {
        lastPollError = error;
      } finally {
        polling = false;
      }
      if (!settled) pollTimer = window.setTimeout(pollPersistedTurn, 1000);
    };
    if (typeof client?.addNotificationCallback !== "function") {
      finish(new Error(labels().unavailable));
      return watch;
    }
    try {
      dispose = client.addNotificationCallback("turn/completed", onCompleted);
    } catch (error) {
      finish(error);
      return watch;
    }
    deadlineTimer = window.setTimeout(() => finish(new Error(
      lastPollError?.message || timeoutMessage,
    )), timeoutMs);
    pollTimer = window.setTimeout(pollPersistedTurn, 250);
    activeTurnWatches.add(watch);
    return watch;
  }

  async function persistedCompactionTurnIds(client, threadId) {
    const response = await client.sendRequest("thread/turns/list", {
      threadId,
      limit: 50,
      sortDirection: "desc",
      itemsView: "full",
    });
    const page = response?.result || response;
    const turns = Array.isArray(page?.data) ? page.data : [];
    return new Set(turns.filter((turn) =>
      Array.isArray(turn?.items) &&
      turn.items.some((item) => item?.type === "contextCompaction"),
    ).map((turn) => String(turn?.id || "")).filter(Boolean));
  }

  function watchThreadCompaction(
    client,
    threadId,
    ignoredTurnIds,
    timeoutMs,
    timeoutMessage,
  ) {
    let settled = false;
    const disposers = [];
    let deadlineTimer = 0;
    let pollTimer = 0;
    let polling = false;
    let lastPollError = null;
    let resolvePromise;
    let rejectPromise;
    const watch = {
      promise: new Promise((resolve, reject) => {
        resolvePromise = resolve;
        rejectPromise = reject;
      }),
      cancel(reason = "Thread compaction cancelled") {
        if (settled) return;
        settled = true;
        cleanup();
        rejectPromise(new DOMException(reason, "AbortError"));
      },
    };
    const cleanup = () => {
      if (deadlineTimer) window.clearTimeout(deadlineTimer);
      if (pollTimer) window.clearTimeout(pollTimer);
      deadlineTimer = 0;
      pollTimer = 0;
      for (const dispose of disposers) {
        try {
          if (typeof dispose === "function") dispose();
          else dispose?.dispose?.();
        } catch {}
      }
      disposers.length = 0;
      activeTurnWatches.delete(watch);
    };
    const finish = (error, value) => {
      if (settled) return;
      settled = true;
      cleanup();
      if (error) rejectPromise(error);
      else resolvePromise(value);
    };
    const paramsFor = (event) => event?.params || event;
    const matchesThread = (params) =>
      String(params?.threadId || "") === String(threadId);
    const onItemCompleted = (event) => {
      const params = paramsFor(event);
      if (!matchesThread(params) || params?.item?.type !== "contextCompaction") return;
      if (ignoredTurnIds.has(String(params?.turnId || ""))) return;
      finish(null, params);
    };
    const onThreadCompacted = (event) => {
      const params = paramsFor(event);
      if (!matchesThread(params)) return;
      finish(null, params);
    };
    const pollPersistedItems = async () => {
      if (settled || polling) return;
      polling = true;
      try {
        const response = await client.sendRequest("thread/turns/list", {
          threadId,
          limit: 5,
          sortDirection: "desc",
          itemsView: "full",
        });
        const page = response?.result || response;
        const turns = Array.isArray(page?.data) ? page.data : [];
        const compactionTurn = turns.find((turn) =>
          turn?.status === "completed" &&
          !ignoredTurnIds.has(String(turn?.id || "")) &&
          Array.isArray(turn?.items) &&
          turn.items.some((item) => item?.type === "contextCompaction"),
        );
        if (compactionTurn) {
          finish(null, { threadId, turn: compactionTurn });
          return;
        }
        lastPollError = null;
      } catch (error) {
        // A just-forked thread can be briefly unavailable to pagination. Keep
        // polling until the official compaction deadline rather than failing
        // on a transient read.
        lastPollError = error;
      } finally {
        polling = false;
      }
      if (!settled) pollTimer = window.setTimeout(pollPersistedItems, 1250);
    };
    if (typeof client?.addNotificationCallback !== "function") {
      finish(new Error(labels().unavailable));
      return watch;
    }
    try {
      // item/completed is the current protocol signal. thread/compacted is
      // retained as a compatibility fallback for older App Server builds.
      disposers.push(client.addNotificationCallback("item/completed", onItemCompleted));
      disposers.push(client.addNotificationCallback("thread/compacted", onThreadCompacted));
    } catch (error) {
      finish(error);
      return watch;
    }
    deadlineTimer = window.setTimeout(() => finish(new Error(
      lastPollError?.message || timeoutMessage,
    )), timeoutMs);
    pollTimer = window.setTimeout(pollPersistedItems, 350);
    activeTurnWatches.add(watch);
    return watch;
  }

  function titleMetadataFromTurn(turn) {
    const items = Array.isArray(turn?.items) ? turn.items : [];
    for (let index = items.length - 1; index >= 0; index -= 1) {
      const item = items[index];
      if (item?.type !== "agentMessage") continue;
      const text = String(item.text || "").trim();
      if (!text) continue;
      try {
        const parsed = JSON.parse(text);
        const title = oneLine(parsed?.title).slice(0, 36).trimEnd();
        if (title) return { title, description: oneLine(parsed.description).slice(0, 100) };
      } catch {}
    }
    return null;
  }

  function titleFromTurn(turn) {
    return titleMetadataFromTurn(turn)?.title || "";
  }

  async function discardTitleWorkingThread(client, threadId) {
    if (!threadId) return;
    try {
      await client.sendRequest("thread/delete", { threadId });
    } catch {
      try {
        await client.sendRequest("thread/resume", { threadId, excludeTurns: true });
        await client.sendRequest("thread/delete", { threadId });
      } catch {}
    }
    try {
      await client.sendRequest("thread/unsubscribe", { threadId });
    } catch {}
  }

  async function forkTitleWorkingThread(client, params, originalTitle) {
    const response = await client.sendRequest("thread/fork", {
      // Native compaction needs persisted rollout history. A system source is
      // omitted from the App's default interactive thread listing; the fork
      // remains readable through official turn pagination and is deleted in
      // finally.
      ephemeral: false,
      excludeTurns: true,
      threadSource: "system",
      ...params,
    });
    const thread = threadFromResponse(response);
    const threadId = String(thread?.id || "");
    if (!threadId) throw new Error(labels().unavailable);
    titleWorkingThreadIds.add(threadId);
    const notificationGuarded = ensureTitleNotificationGuard();
    if (notificationGuarded) notificationGuardedThreadIds.add(threadId);
    patchMenus();
    schedulePatch(0);
    try {
      await client.sendRequest("thread/name/set", {
        threadId,
        name: labels().temporaryTitle.replace(
          "{title}",
          originalTitle || labels().untitledThread,
        ),
      });
    } catch {}
    if (!notificationGuarded) {
      log("warn", "title working thread notification guard unavailable", threadId);
    }
    return { thread, threadId };
  }

  function withTitleFallback(services, fallback) {
    const native = services.threadMetadataGeneration;
    // In this Windows build the main process creates and reads a prompt with two
    // different private-field classes (openai/codex#71055). Retest native on updates.
    const build = globalThis.electronBridge?.sentryInitOptions;
    const brokenReader = build?.appVersion === "26.1218.102019" &&
      String(build.buildNumber) === "49173" && build.buildFlavor === "prod";
    // Keep Codex's own prompt, provisional-title check and writeback for new chats.
    async function generateTitle(request) {
      if (request?.hostId !== "local" || request.modelProvider !== "openai" ||
          request.serviceName || !Array.isArray(request.readOnlyAppToolAllowlist) ||
          services.threadMetadataGeneration !== wrapped) return native.generateTitle(request);
      const result = brokenReader ? null : await native.generateTitle(request);
      if (result?.title?.trim() || services.threadMetadataGeneration !== wrapped) return result;
      const prompt = typeof request.prompt === "function" ? await request.prompt() : request.prompt;
      if (typeof prompt !== "string" || !prompt.trim() || services.threadMetadataGeneration !== wrapped) return result;
      const backup = await fallback(prompt);
      return services.threadMetadataGeneration === wrapped ? backup : result;
    }
    const wrapped = new Proxy(native, {
      get(target, key) {
        return key === "generateTitle" ? generateTitle : Reflect.get(target, key, target);
      },
    });
    services.threadMetadataGeneration = wrapped;
    return () => {
      if (services.threadMetadataGeneration === wrapped) services.threadMetadataGeneration = native;
    };
  }

  async function generateIsolatedTitle(client, prompt, model, signal) {
    // Ephemeral threads have no persisted turns. Subscribe before starting the turn.
    signal.throwIfAborted();
    const { thread } = await client.sendRequest("thread/start", {
      ephemeral: true, isolatedDynamicTools: true, threadSource: "system",
      environments: [], selectedCapabilityRoots: [], modelProvider: "openai", model: model.model,
      baseInstructions: "Generate only the requested short thread title and description. Do not use tools.",
      developerInstructions: "Return only valid JSON matching the output schema.",
    });
    if (!thread?.id || !thread.ephemeral) throw new Error(labels().unavailable);
    const threadId = thread.id;
    let subscription, handle, timer;
    const { promise, resolve, reject } = Promise.withResolvers();
    const cancel = () => reject(signal.reason);
    try {
      signal.throwIfAborted();
      subscription = client.subscribe({
        type: "notification", key: { hostId: "local" }, methods: ["turn/completed"],
        listener: ({ params }) => {
          if (params?.threadId === threadId) resolve(params.turn);
        },
      });
      handle = await subscription;
      signal.throwIfAborted();
      const started = await client.sendRequest("turn/start", {
        threadId, model: model.model, effort: model.effort, outputSchema: TITLE_OUTPUT_SCHEMA,
        input: [{ type: "text", text: prompt, text_elements: [] }],
      });
      signal.throwIfAborted();
      signal.addEventListener("abort", cancel, { once: true });
      timer = window.setTimeout(() => reject(new Error(labels().titleUnavailable)), 90000);
      const completed = await promise;
      if (!started?.turn?.id || completed?.id !== started.turn.id || completed.status !== "completed") {
        throw new Error(turnErrorMessage(completed, labels().titleUnavailable));
      }
      const result = titleMetadataFromTurn(completed);
      if (!result) throw new Error(labels().titleUnavailable);
      return result;
    } finally {
      window.clearTimeout(timer);
      signal.removeEventListener("abort", cancel);
      handle?.[Symbol.dispose]?.();
      subscription?.[Symbol.dispose]?.();
      await client.sendRequest("thread/unsubscribe", { threadId }).catch(() => {});
    }
  }

  let restoreTitleFallback = null;
  async function installTitleFallback() {
    if (restoreTitleFallback || !enabledActions.has(SESSION_ACTION_REGENERATE_TITLE)) return;
    const modules = await currentAppModules();
    if (restoreTitleFallback || !enabledActions.has(SESSION_ACTION_REGENERATE_TITLE)) return;
    for (const mod of modules) {
      if (!Object.hasOwn(mod, "appServices")) continue;
      const services = mod.appServices;
      if (typeof services?.threadMetadataGeneration?.generateTitle !== "function") continue;
      const controller = new AbortController();
      const restore = withTitleFallback(services, async prompt => {
        const model = await titleModelSettings.resolve(titleModelSettings.selectedModel());
        const client = await nativeClientFor({ row: nativeScopeElement(), hostId: "local" });
        return generateIsolatedTitle(client, prompt, model, controller.signal);
      });
      restoreTitleFallback = () => {
        controller.abort();
        restore();
        restoreTitleFallback = null;
      };
      return;
    }
  }


  function nativeTitleSuggestionFromModules(modules, kind = "suggest") {
    // Use the same helper as the inline rename editor. It owns context selection and prompting.
    for (const mod of modules) {
      for (const key of Object.keys(mod)) {
        try {
          const fn = mod[key];
          if (typeof fn !== "function" || fn.length !== (kind === "prompt" ? 2 : 3)) continue;
          const source = Function.prototype.toString.call(fn);
          if (kind === "prompt") {
            if (source.includes("previousTitle:") && source.includes(".userMessage") &&
                source.includes(".assistantMessage")) return fn;
          } else if (source.includes(".getRecentTurnMessageContext(") &&
              source.includes(".threadMetadataGeneration") && source.includes(".generateTitle(")) return fn;
        } catch {} // Some lazy exports are unavailable until their feature loads.
      }
    }
    return null;
  }

  async function titleFromSavedHistory(client, context, thread, modules, epoch) {
    // Unopened threads can have persisted messages but no entry in the renderer's recent-turn cache.
    if (context.hostId !== "local" || thread?.modelProvider !== "openai" || thread.serviceName) return "";
    const service = modules.find(mod => Object.hasOwn(mod, "appServices"))?.appServices?.threadMetadataGeneration;
    if (typeof service?.generateTitle !== "function") return "";
    const format = nativeTitleSuggestionFromModules(modules, "prompt");
    if (!format) return "";
    let cursor = null;
    const turns = [];
    do {
      const response = await client.sendRequest("thread/turns/list", {
        threadId: context.threadId, limit: 4, sortDirection: "desc", itemsView: "full", cursor,
      });
      if (epoch !== operationEpoch) return "";
      const page = response?.result || response;
      for (const turn of page?.data || []) {
        const userMessage = (turn.items || []).filter(item => item?.type === "userMessage")
          .flatMap(item => item.content || []).filter(part => part?.type === "text")
          .map(part => part.text).join("\n").trim().slice(0, 2000);
        if (userMessage) turns.unshift({ userMessage });
      }
      if (!page?.nextCursor || page.nextCursor === cursor) break;
      cursor = page.nextCursor;
    } while (!turns.length);
    if (!turns.length) return "";
    const result = await service.generateTitle({
      hostId: context.hostId, modelProvider: thread.modelProvider, cwd: thread.cwd,
      readOnlyAppToolAllowlist: [], prompt: format(threadTitleValue(thread, context.title), turns),
    });
    return oneLine(result?.title || "");
  }

  async function regenerateThreadTitle(context, { previewOnly = false } = {}) {
    const key = `${SESSION_ACTION_REGENERATE_TITLE}:${context.threadKey}`;
    if (inFlight.has(key)) return;
    inFlight.add(key);
    const selectedTitleModel = titleModelSettings.selectedModel();
    let titleModel = null;
    schedulePatch(0);
    const epoch = operationEpoch;
    let client = null;
    let workingThreadId = "";
    let progressFinished = false;
    const initialTitle = oneLine(context.title) || labels().untitledThread;
    let originalTitle = initialTitle;
    const scope = scopeFromRow(context.row);
    const progressToast = await showTitleProgress(
      labels().generatingTitle.replace("{title}", compactProgressText(initialTitle)),
      scope,
    );
    const finishProgress = (message, tone = "info", timeout = 6000) => {
      progressFinished = true;
      progressToast.update(message, tone, timeout);
    };
    async function generateFromFork(sourceThread) {
      titleModel = await titleModelSettings.resolve(selectedTitleModel);
      if (epoch !== operationEpoch) return;
      progressToast.update(
        labels().compactingTitle.replace(
          "{title}",
          compactProgressText(originalTitle),
        ),
      );
      const cwd = sourceThread?.latestThreadSettings?.cwd || sourceThread?.cwd || null;

      ({ threadId: workingThreadId } = await forkTitleWorkingThread(client, {
        threadId: context.threadId,
        cwd,
        approvalPolicy: "never",
        permissions: ":read-only",
        runtimeWorkspaceRoots: [],
        config: TITLE_THREAD_CONFIG,
      }, originalTitle));
      const existingCompactionTurnIds = await persistedCompactionTurnIds(
        client,
        workingThreadId,
      );
      const compactWatch = watchThreadCompaction(
        client,
        workingThreadId,
        existingCompactionTurnIds,
        900000,
        labels().compactionFailed,
      );
      try {
        await client.sendRequest("thread/compact/start", { threadId: workingThreadId });
      } catch (error) {
        compactWatch.cancel();
        throw error;
      }
      await compactWatch.promise;
      if (epoch !== operationEpoch) return;

      progressToast.update(
        labels().generatingTitle.replace(
          "{title}",
          compactProgressText(originalTitle),
        ),
      );
      let titleStartResponse;
      try {
        titleStartResponse = await client.sendRequest("turn/start", {
          threadId: workingThreadId,
          clientUserMessageId: globalThis.crypto?.randomUUID?.(),
          input: [{
            type: "text",
            text: compactedTitlePrompt(originalTitle),
            text_elements: [],
          }],
          cwd,
          approvalPolicy: "never",
          permissions: ":read-only",
          runtimeWorkspaceRoots: [],
          model: titleModel.model,
          effort: titleModel.effort,
          serviceTier: null,
          personality: null,
          outputSchema: TITLE_OUTPUT_SCHEMA,
          collaborationMode: null,
        });
        log("info", "title generation started", { ...titleModel, workingThreadId });
      } catch (error) {
        throw error;
      }
      const startedTitleTurn = titleStartResponse?.turn ||
        titleStartResponse?.result?.turn || titleStartResponse?.result;
      const titleTurnId = String(startedTitleTurn?.id || "");
      if (!titleTurnId) throw new Error(labels().titleUnavailable);
      const titleWatch = watchThreadTurn(
        client,
        workingThreadId,
        titleTurnId,
        90000,
        labels().titleUnavailable,
      );
      return titleFromTurn(await titleWatch.promise);
    }

    try {
      if (epoch !== operationEpoch) return { status: "cancelled" };
      client = await nativeClientFor(context, scope);
      const sourceResponse = await client.sendRequest("thread/read", {
        threadId: context.threadId,
        includeTurns: false,
      });
      const sourceThread = threadFromResponse(sourceResponse);
      const status = String(sourceThread?.status?.type || sourceThread?.status || "");
      if (status && status !== "idle" && status !== "notLoaded") {
        throw new Error(labels().busyThread);
      }
      originalTitle = threadTitleValue(sourceThread, context.title) || labels().untitledThread;
      const modules = await currentAppModules();
      const suggestTitle = nativeTitleSuggestionFromModules(modules);
      if (epoch !== operationEpoch) return { status: "cancelled" };
      let generatedTitle;
      if (suggestTitle) {
        const suggestion = await suggestTitle(scope, context.hostId, context.threadId);
        generatedTitle = typeof suggestion === "string" ? oneLine(suggestion) : "";
        if (!generatedTitle && epoch === operationEpoch) {
          generatedTitle = await titleFromSavedHistory(client, context, sourceThread, modules, epoch);
        }
      } else {
        generatedTitle = await generateFromFork(sourceThread);
      }
      if (epoch !== operationEpoch) return { status: "cancelled" };
      if (!generatedTitle) throw new Error(labels().titleUnavailable);
      if (previewOnly) return { status: "preview", title: generatedTitle };

      const latestResponse = await client.sendRequest("thread/read", {
        threadId: context.threadId,
        includeTurns: false,
      });
      if (epoch !== operationEpoch) return { status: "cancelled" };
      const latestTitle = threadTitleValue(threadFromResponse(latestResponse), context.title);
      if (latestTitle !== originalTitle) {
        finishProgress(
          labels().titleChanged.replace("{title}", compactProgressText(originalTitle)),
          "warning",
        );
        return { status: "title-changed", originalTitle, title: latestTitle };
      }
      if (generatedTitle === originalTitle) {
        finishProgress(
          labels().titleUnchanged.replace("{title}", compactProgressText(originalTitle)),
          "info",
          3800,
        );
        return { status: "unchanged", originalTitle, title: generatedTitle, ...titleModel };
      }
      await client.sendRequest("thread/name/set", {
        threadId: context.threadId,
        name: generatedTitle,
      });
      finishProgress(
        labels().titleRegenerated
          .replace("{title}", compactProgressText(generatedTitle)),
        "success",
      );
      return { status: "updated", originalTitle, title: generatedTitle, ...titleModel };
    } catch (error) {
      if (epoch !== operationEpoch || error?.name === "AbortError") {
        return { status: "cancelled" };
      }
      log("error", "thread title regeneration failed", error);
      finishProgress(
        labels().titleError
          .replace("{title}", compactProgressText(originalTitle, 22))
          .replace("{error}", compactProgressText(error?.message || String(error), 36)),
        "error",
        7000,
      );
      return { status: "error", error: error?.message || String(error) };
    } finally {
      if (!progressFinished) progressToast.dismiss();
      if (workingThreadId) await discardTitleWorkingThread(client, workingThreadId);
      titleWorkingThreadIds.delete(workingThreadId);
      notificationGuardedThreadIds.delete(workingThreadId);
      inFlight.delete(key);
      if (epoch === operationEpoch) schedulePatch(0);
    }
  }

  async function exportThread(context) {
    const key = `${SESSION_ACTION_EXPORT}:${context.threadKey}`;
    if (inFlight.has(key)) return;
    inFlight.add(key);
    const epoch = operationEpoch;
    showToast(labels().exporting, "info", 1800);
    try {
      const response = await sendNativeRequest(context, "thread/read", {
        threadId: context.threadId,
        includeTurns: true,
      });
      if (epoch !== operationEpoch) return;
      const thread = threadFromResponse(response);
      // Native Copy as Markdown targets the clipboard and can load deferred tool output.
      // Read the selected thread directly and keep the file limited to messages.
      if (!Array.isArray(thread?.turns) || (thread.id && thread.id !== context.threadId)) {
        throw new Error(labels().unavailable);
      }
      const markdown = markdownForThread(thread, context);
      const saved = await saveMarkdown(safeFilename(thread?.name || context.title), markdown);
      if (saved && epoch === operationEpoch) showToast(labels().exported);
    } catch (error) {
      if (epoch !== operationEpoch) return;
      log("error", "thread Markdown export failed", error);
      showToast(error?.message || String(error), "error", 6000);
    } finally {
      inFlight.delete(key);
    }
  }

  function nativeDeleteRuntimeFromModules(modules) {
    let openModal = null;
    let dialogPath = "";
    for (const mod of modules) {
      for (const value of Object.values(mod)) {
        if (typeof value !== "function") continue;
        let source = "";
        try { source = Function.prototype.toString.call(value); } catch { continue; }
        if (source.includes(".modals.find(") && source.includes("ModalComponent:") &&
            source.includes("blocksOtherModals:")) openModal = value;
        if (source.includes("delete-thread") && source.includes("DeleteThreadDialog")) {
          dialogPath ||= source.match(/import\(["'`](\.\/delete-thread-dialog-[A-Za-z0-9_-]+\.js)["'`]\)/)?.[1] || "";
        }
      }
    }
    return openModal && dialogPath ? { openModal, dialogPath } : null;
  }

  function backgroundDeleteConfirmation(React, NativeDialog, onConfirm) {
    let submitted = false;
    return function BetterUiDeleteConfirmation(props) {
      // Capture crosses the native portal and prevents its blocking handler from sending a second request.
      return React.createElement("div", {
        onSubmitCapture(event) {
          event.preventDefault();
          event.stopPropagation();
          if (submitted) return;
          submitted = true;
          props.onClose();
          onConfirm();
        },
      }, React.createElement(NativeDialog, props));
    };
  }

  async function loadNativeDeleteRuntime() {
    const runtime = nativeDeleteRuntimeFromModules(await loadAppInitialModules());
    if (!runtime) throw new Error(labels().unavailable);
    const urls = await discoverAppInitialUrls();
    const [base] = urls;
    const url = localModuleUrl(new URL(runtime.dialogPath, base).href);
    if (!url) throw new Error(labels().unavailable);
    const { DeleteThreadDialog } = await import(url);
    if (typeof DeleteThreadDialog !== "function") throw new Error(labels().unavailable);
    const sharedUrl = urls.find(value => /\/app-shared-[\w-]+\.js$/.test(value));
    if (!sharedUrl) throw new Error(labels().unavailable);
    const response = await fetch(sharedUrl);
    if (!response.ok) throw new Error(labels().unavailable);
    const shared = await import(sharedUrl);
    const React = shared[nativeFactoryExport(await response.text(), ".createElement=function")]();
    return { openModal: runtime.openModal, DeleteThreadDialog, React };
  }

  async function openNativeDeleteDialog(context) {
    const key = `${SESSION_ACTION_DELETE}:${context.threadKey}`;
    if (inFlight.has(key)) return;
    const epoch = operationEpoch;
    inFlight.add(key);
    try {
      const scope = scopeFromRow(context.row);
      if (!scope) throw new Error(labels().unavailable);
      for (const module of await currentAppModules()) {
        for (const open of Object.values(module)) {
          if (typeof open !== "function") continue;
          let source;
          try { source = Function.prototype.toString.call(open); } catch { continue; }
          if (!source.includes("DeleteThreadDialog") || !source.includes("returnFocusTo")) continue;
          const batch = /\bthreads\s*:/.test(source) && source.includes(".every(");
          if (!batch && !source.includes(".threadId")) continue;
          const target = { hostId: context.hostId, threadId: context.threadId };
          if (epoch === operationEpoch) await open(scope, batch ? [target] : target, {returnFocusTo: context.row});
          return;
        }
      }
      const { openModal, DeleteThreadDialog, React } = await loadNativeDeleteRuntime();
      if (epoch !== operationEpoch) return;
      const Confirmation = backgroundDeleteConfirmation(React, DeleteThreadDialog,
        () => void deleteThreadInBackground(context, scope, epoch));
      openModal(scope, Confirmation, {
        conversationId: context.threadId,
        hostId: context.hostId,
        returnFocusTo: context.row,
      });
    } catch (error) {
      log("error", "native thread delete dialog unavailable", error);
      showToast(error?.message || String(error), "error", 6000);
    } finally {
      inFlight.delete(key);
    }
  }

  async function deleteThreadInBackground(context, scope, epoch) {
    const key = `${SESSION_ACTION_DELETE}:${context.threadKey}`;
    if (epoch !== operationEpoch || inFlight.has(key)) return;
    inFlight.add(key);
    let progress;
    try {
      progress = await showTitleProgress(labels().deleting.replace("{title}", context.title), scope);
      const client = await nativeClientFor(context, scope);
      await client.sendRequest("thread/delete", { threadId: context.threadId });
      progress.update(labels().deleted, "success", 3800);
    } catch (error) {
      log("error", "thread permanent delete failed", error);
      const message = labels().deleteFailed.replace("{error}", error?.message || String(error));
      if (progress) progress.update(message, "error", 8000);
      else showToast(message, "error", 8000);
    } finally {
      inFlight.delete(key);
    }
  }

  function start() {
    ensureStyle();
    observer = new MutationObserver((records) => {
      if (records.some((record) => record.type === "attributes") || mutationsAffect(records, THREAD_SELECTOR)) {
        schedulePatch();
      }
    });
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: [
        "data-app-action-sidebar-thread-host-id",
        "data-app-action-sidebar-thread-id",
        "data-app-action-sidebar-thread-kind",
        "data-app-action-sidebar-thread-row",
      ],
      childList: true,
      subtree: true,
    });
    onThreadPointerDown = (event) => {
      const target = event.target instanceof Element ? event.target : event.target?.parentElement;
      if (!target?.closest?.(THREAD_SELECTOR)) return;
      // React can replace a row's hook ref without changing the DOM. Re-wrap
      // immediately before Codex's own handler reads it; do not prevent or
      // replace the native pointer/context-menu event.
      patchMenus();
    };
    onWindowFocus = () => schedulePatch(0);
    document.addEventListener("pointerdown", onThreadPointerDown, true);
    document.addEventListener("contextmenu", onThreadPointerDown, true);
    document.addEventListener("keydown", onThreadPointerDown, true);
    window.addEventListener("focus", onWindowFocus);
    patchMenus();
    schedulePatch(300);
    for (const delay of [800, 1800, 3500]) {
      const timer = window.setTimeout(() => {
        retryTimers.delete(timer);
        patchMenus();
      }, delay);
      retryTimers.add(timer);
    }
    log("info", "native thread context actions active", Array.from(enabledActions));
  }

  function stop() {
    operationEpoch += 1;
    observer?.disconnect();
    observer = null;
    if (onThreadPointerDown) {
      document.removeEventListener("pointerdown", onThreadPointerDown, true);
      document.removeEventListener("contextmenu", onThreadPointerDown, true);
      document.removeEventListener("keydown", onThreadPointerDown, true);
      onThreadPointerDown = null;
    }
    if (onWindowFocus) {
      window.removeEventListener("focus", onWindowFocus);
      onWindowFocus = null;
    }
    if (scanTimer) window.clearTimeout(scanTimer);
    scanTimer = 0;
    for (const timer of retryTimers) window.clearTimeout(timer);
    retryTimers.clear();
    for (const [ref, record] of patchedMenuRefs) restoreMenuRef(ref, record);
    for (const timer of uiTimers) window.clearTimeout(timer);
    uiTimers.clear();
    for (const watch of Array.from(activeTurnWatches)) watch.cancel();
    activeTurnWatches.clear();
    removeTitleNotificationGuard();
    titleWorkingThreadIds.clear();
    notificationGuardedThreadIds.clear();
    inFlight.clear();
    document.getElementById(STYLE_ID)?.remove();
    document.getElementById(TOAST_ID)?.remove();
    resolverPromise = null;
    appInitialModulesPromise = null;
    nativeToastPromise = null;
  }

  return {
    showStorageError(message) {
      ensureStyle();
      showToast(message, "error", 6000);
    },
    queryClientForRow(row) { return scopeFromRow(row)?.queryClient; },
    localThreadIdForRow(row) { return threadContextFor(row)?.threadId; },
    async setAppTheme(theme) {
      if (!["light", "dark"].includes(theme)) throw new Error("Invalid app theme");
      // Current Codex exposes the native settings service in its loaded module runtime.
      for (const script of document.querySelectorAll('script[type="module"][src]')) {
        const url = localModuleUrl(script.src);
        if (!url) continue;
        const cache = (await import(url)).__webpack_require__?.c;
        if (!cache) continue;
        for (const entry of Object.values(cache)) {
          if (!Object.hasOwn(entry.exports ?? {}, "appServices")) continue;
          const settings = entry.exports.appServices?.settings;
          if (typeof settings?.write === "function") return await settings.write("appearanceTheme", theme);
        }
      }
      const row = nativeScopeElement();
      const scope = row && scopeFromRow(row);
      if (!scope) throw new Error("Codex settings are not ready");
      for (const mod of await loadAppInitialModules()) {
        const values = Object.values(mod);
        const setting = values.find(value => value?.theme?.key === "appearanceTheme")?.theme;
        if (!setting) continue;
        const write = values.find(value => {
          if (typeof value !== "function") return false;
          try {
            const source = Function.prototype.toString.call(value);
            return source.includes(".query.snapshot(") && source.includes("configuredValues:") && source.includes("optimistic");
          } catch { return false; }
        });
        if (write) return await write(scope, setting, theme, { optimistic: false });
      }
      throw new Error("Codex appearance settings are unavailable");
    },
    async listTitleModels() {
      const row = nativeScopeElement();
      if (!row) throw new Error("Codex model client is not ready");
      const client = await nativeClientFor({ row, hostId: "local" });
      await installTitleFallback().catch(error => log("warn", "title fallback unavailable", error));
      return readTitleModels(client);
    },
    enable(action, nextApi) {
      api = nextApi || api;
      const wasEmpty = enabledActions.size === 0;
      enabledActions.add(action);
      if (action === SESSION_ACTION_REGENERATE_TITLE) {
        void installTitleFallback().catch(error => log("warn", "title fallback unavailable", error));
      }
      if (wasEmpty) start();
      else schedulePatch(0);
      let active = true;
      return () => {
        if (!active) return;
        active = false;
        enabledActions.delete(action);
        if (action === SESSION_ACTION_REGENERATE_TITLE) restoreTitleFallback?.();
        if (!enabledActions.size) stop();
        else schedulePatch(0);
      };
    },
    status() {
      const rows = Array.from(document.querySelectorAll(THREAD_SELECTOR));
      return {
        enabledActions: Array.from(enabledActions),
        titleFallbackActive: Boolean(restoreTitleFallback),
        patchedMenuCount: patchedMenuRefs.size,
        inFlightCount: inFlight.size,
        rowCount: rows.length,
        supportedRowCount: rows.filter((row) => Boolean(threadContextFor(row))).length,
        discoverableMenuCount: rows.filter((row) => Boolean(threadMenuRefFor(row))).length,
        titleWorkingThreadCount: titleWorkingThreadIds.size,
        notificationGuardedTitleWorkingCount: notificationGuardedThreadIds.size,
        titleNotificationGuardActive: Boolean(titleNotificationGuardRecord),
        guardedTitleNotificationCount,
        lastGuardedTitleThreadId,
        hiddenTitleWorkingRowCount: rows.filter((row) =>
          row.getAttribute("data-better-ui-imropvement-title-working-thread") === "true" &&
          getComputedStyle(row).display === "none",
        ).length,
      };
    },
    regenerateLocalThreadTitle(threadId, options) {
      const id = String(threadId || "").trim();
      const row = Array.from(document.querySelectorAll(THREAD_SELECTOR)).find((candidate) => {
        const context = threadContextFor(candidate);
        return context?.hostId === "local" && context?.kind === "local";
      });
      if (!id || !row) {
        return Promise.resolve({ status: "error", error: labels().unavailable });
      }
      return regenerateThreadTitle({
        row,
        hostId: "local",
        kind: "local",
        threadId: id,
        threadKey: `local:${id}`,
        title: "",
      }, options);
    },
  };
}

// ─────────────────────────────────────────────────────────────── features ──

// Both sidebar features use the same final anchor, independently of enabled state.
function createSidebarSlotFinder() {
    const ASIDE_SELECTOR = [
      "aside.pointer-events-auto.relative.flex.overflow-hidden",
      "aside.pointer-events-auto.relative.flex.overflow-visible",
      "aside.pointer-events-auto.relative.flex",
    ].join(", ");
    const SIDEBAR_CANDIDATE_SELECTOR = [
      ASIDE_SELECTOR,
      "aside",
      "nav",
      "[role='navigation']",
      "[data-testid*='sidebar' i]",
      "[data-test*='sidebar' i]",
      "[class*='sidebar' i]",
    ].join(", ");

    const compactSidebarText = (node) =>
      (node?.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();

    const looksLikeSettingsSidebar = (sidebar) => {
      if (!(sidebar instanceof HTMLElement)) return false;
      if (
        sidebar.matches(".window-fx-sidebar-surface.w-token-sidebar") ||
        sidebar.closest(".window-fx-sidebar-surface.w-token-sidebar")
      ) {
        return true;
      }
      const text = compactSidebarText(sidebar);
      const englishSettings =
        text.includes("general") &&
        text.includes("appearance") &&
        (text.includes("account") || text.includes("configuration"));
      const chineseSettings =
        text.includes("常规") &&
        text.includes("外观") &&
        (
          text.includes("配置") ||
          text.includes("个性化") ||
          text.includes("键盘快捷键") ||
          text.includes("mcp 服务器") ||
          text.includes("钩子") ||
          text.includes("连接") ||
          text.includes("环境") ||
          text.includes("工作树") ||
          text.includes("已归档")
        );
      return englishSettings || chineseSettings;
    };

    const looksLikeMainAppSidebar = (sidebar) => {
      const text = compactSidebarText(sidebar);
      const hasNewChat = /\bnew chat\b|\bquick chat\b|新建|新对话/.test(text);
      const hasSearch = /\bsearch\b|搜索/.test(text);
      const hasProjectOrHistory =
        /\bprojects?\b|\bhistory\b|\bchats?\b|项目|历史|会话/.test(text);
      return (hasNewChat && hasSearch) || (hasSearch && hasProjectOrHistory);
    };

    const quickControlText = (node) =>
      [
        node.getAttribute?.("aria-label"),
        node.getAttribute?.("title"),
        node.textContent,
      ]
        .filter(Boolean)
        .join(" ")
        .replace(/\s+/g, " ")
        .trim()
        .toLowerCase();

    const isSidebarGeometry = (node) => {
      if (!(node instanceof HTMLElement) || !isVisibleElement(node)) return false;
      const rect = node.getBoundingClientRect();
      const viewportHeight = window.innerHeight || document.documentElement.clientHeight || 0;
      const viewportWidth = window.innerWidth || document.documentElement.clientWidth || 0;
      return (
        rect.width >= 180 &&
        rect.width <= Math.min(520, Math.max(320, viewportWidth * 0.55)) &&
        rect.height >= Math.max(360, viewportHeight * 0.45) &&
        rect.left <= Math.max(96, viewportWidth * 0.12) &&
        rect.top <= Math.max(96, viewportHeight * 0.18)
      );
    };

    const hasBottomControl = (sidebar) => {
      const sidebarRect = sidebar.getBoundingClientRect();
      const controls = Array.from(sidebar.querySelectorAll('button, a, [role="button"], [role="status"], [aria-live], span, div'));
      return controls.some((control) => {
        if (!(control instanceof HTMLElement) || !isVisibleElement(control)) return false;
        const rect = control.getBoundingClientRect();
        const text = quickControlText(control);
        const nearBottom = rect.bottom >= sidebarRect.bottom - 260;
        const compact = rect.width > 0 && rect.width <= 64 && rect.height > 0 && rect.height <= 64;
        const downloadStatus = text.length <= 80 && /\bdownloading\b|\bdownload\b|\bupdating\b|\binstalling\b|正在下载|下载中|更新中|正在更新|安装中/.test(text);
        return nearBottom && (compact || downloadStatus || /\bmobile\b|\bphone\b|\bdevice\b|\bsettings?\b|手机|移动|设备|连接|设置/.test(text));
      });
    };

    const addSidebarAncestorsForBottomControls = (candidates) => {
      const viewportHeight = window.innerHeight || document.documentElement.clientHeight || 0;
      const controls = Array.from(document.querySelectorAll('button, a, [role="button"], [role="status"], [aria-live], span, div'));
      for (const control of controls) {
        if (!(control instanceof HTMLElement) || !isVisibleElement(control)) continue;
        const rect = control.getBoundingClientRect();
        if (rect.left > 560 || rect.bottom < viewportHeight - 280) continue;
        const text = quickControlText(control);
        const compact = rect.width > 0 && rect.width <= 64 && rect.height > 0 && rect.height <= 64;
        const downloadStatus = text.length <= 80 && /\bdownloading\b|\bdownload\b|\bupdating\b|\binstalling\b|正在下载|下载中|更新中|正在更新|安装中/.test(text);
        if (!compact && !downloadStatus && !/\bmobile\b|\bphone\b|\bdevice\b|\bsettings?\b|手机|移动|设备|连接|设置/.test(text)) continue;
        let node = control.parentElement;
        while (node && node !== document.body) {
          if (isSidebarGeometry(node) && !looksLikeSettingsSidebar(node)) candidates.add(node);
          node = node.parentElement;
        }
      }
    };

    const sidebarScore = (sidebar) => {
      if (!isSidebarGeometry(sidebar) || looksLikeSettingsSidebar(sidebar)) return -Infinity;
      const rect = sidebar.getBoundingClientRect();
      let score = 0;
      if (rect.left <= 16) score += 4;
      else if (rect.left <= 80) score += 2;
      if (rect.width >= 220 && rect.width <= 420) score += 3;
      if (rect.height >= (window.innerHeight || 0) * 0.75) score += 3;
      if (looksLikeMainAppSidebar(sidebar)) score += 6;
      if (hasBottomControl(sidebar)) score += 5;
      if (/^(aside|nav)$/i.test(sidebar.tagName) || sidebar.getAttribute("role") === "navigation") score += 2;
      return score;
    };

    const findUsageSidebar = () => {
      const primarySidebar = Array.from(document.querySelectorAll(ASIDE_SELECTOR))
        .find((sidebar) => {
          if (!(sidebar instanceof HTMLElement) || !isVisibleElement(sidebar)) return false;
          if (looksLikeSettingsSidebar(sidebar)) return false;
          const rect = sidebar.getBoundingClientRect();
          return rect.width >= 150 && rect.height >= 300;
        });
      if (primarySidebar instanceof HTMLElement) return primarySidebar;
      const candidates = new Set(
        Array.from(document.querySelectorAll(SIDEBAR_CANDIDATE_SELECTOR))
          .filter((node) => node instanceof HTMLElement),
      );
      addSidebarAncestorsForBottomControls(candidates);
      return Array.from(candidates)
        .map((sidebar) => ({ sidebar, score: sidebarScore(sidebar) }))
        .filter((item) => item.score > 0)
        .sort((a, b) => b.score - a.score || a.sidebar.getBoundingClientRect().left - b.sidebar.getBoundingClientRect().left)[0]?.sidebar || null;
    };

    const controlText = (node) =>
      [
        node.getAttribute?.("aria-label"),
        node.getAttribute?.("title"),
        node.textContent,
      ]
        .filter(Boolean)
        .join(" ")
        .replace(/\s+/g, " ")
        .trim()
        .toLowerCase();

    const controlLabelText = (node) =>
      [node.getAttribute?.("aria-label"), node.getAttribute?.("title")]
        .filter(Boolean)
        .join(" ")
        .replace(/\s+/g, " ")
        .trim()
        .toLowerCase();

    const isDeviceButton = (button) => {
      const label = controlLabelText(button);
      if (/\bmobile\b|\bphone\b|\bdevice\b|手机|移动|设备|连接/.test(label)) return true;
      const text = controlText(button);
      return text.length <= 28 && /\bmobile\b|\bphone\b|\bdevice\b|手机|移动|设备|连接/.test(text);
    };

    const isDownloadStatusNode = (node) => {
      const text = controlText(node);
      if (!text || text.length > 80) return false;
      return /\bdownloading\b|\bdownload\b|\bupdating\b|\binstalling\b|正在下载|下载中|更新中|正在更新|安装中/.test(text);
    };

    const isSettingsButton = (button) => {
      const text = controlText(button);
      return /\bsettings?\b|preferences?|设置|偏好/.test(text);
    };

    const isProfileButton = (button) => {
      const text = controlText(button);
      return /\bprofile\b|\baccount\b|个人资料|账户|账号/.test(text);
    };

    const isBottomUtilityButton = (button) => {
      const text = controlText(button);
      return /\bvoice\b|\bhelp\b|语音|帮助/.test(text);
    };

    const isNearSidebarBottom = (sidebar, node) => {
      if (!(sidebar instanceof HTMLElement) || !(node instanceof HTMLElement)) return false;
      const sidebarRect = sidebar.getBoundingClientRect();
      const rect = node.getBoundingClientRect();
      const bottomBand = Math.min(Math.max(sidebarRect.height * 0.22, 120), 240);
      const visibleBottom = Math.min(
        sidebarRect.bottom,
        window.innerHeight || document.documentElement.clientHeight || sidebarRect.bottom,
      );
      return (
        rect.top < visibleBottom &&
        rect.bottom <= visibleBottom + 8 &&
        rect.bottom >= visibleBottom - bottomBand
      );
    };

    const isUsageControlNode = (node) =>
      node.closest?.('[data-codexpp="usage-slot"], [data-codexpp="usage-box"], [data-codexpp="usage-boxes"]');

    const isSidebarContentRow = (node) => Boolean(
      node?.closest?.(
        '[data-app-action-sidebar-thread-row], ' +
        '[data-app-action-sidebar-project-row], ' +
        '[data-app-action-sidebar-project-list-id], ' +
        '[role="listitem"]',
      ),
    );

    const isBottomToolbarRow = (sidebar, row) => {
      if (
        !(sidebar instanceof HTMLElement) ||
        !(row instanceof HTMLElement) ||
        isSidebarContentRow(row)
      ) {
        return false;
      }
      const sidebarRect = sidebar.getBoundingClientRect();
      const rect = row.getBoundingClientRect();
      const style = window.getComputedStyle(row);
      if (
        style.display !== "flex" ||
        rect.width < sidebarRect.width * 0.75 ||
        rect.height < 36 ||
        rect.height > (row.querySelector('[data-codexpp="app-theme-toggle"]') ? 128 : 80) ||
        rect.bottom < sidebarRect.bottom - 20 ||
        rect.bottom > sidebarRect.bottom + 8
      ) {
        return false;
      }
      const controls = Array.from(row.querySelectorAll('button, a, [role="button"]'))
        .filter((control) => control instanceof HTMLElement && !isUsageControlNode(control));
      return controls.some(isProfileButton) && controls.some(isBottomUtilityButton);
    };

    const nearestBottomToolbar = (sidebar, control) => {
      let row = control;
      while (row && row !== document.body && row !== sidebar.parentElement) {
        if (isBottomToolbarRow(sidebar, row)) return row;
        row = row.parentElement;
      }
      return null;
    };

    const nearestControlRow = (sidebar, button) => {
      if (isSidebarContentRow(button)) return null;
      const sidebarRect = sidebar.getBoundingClientRect();
      let row = button.parentElement;
      while (row && row !== document.body && row !== sidebar.parentElement) {
        if (!(row instanceof HTMLElement)) break;
        if (isSidebarContentRow(row)) return null;
        const rect = row.getBoundingClientRect();
        const style = window.getComputedStyle(row);
        const buttonCount = row.querySelectorAll('button, a, [role="button"]').length;
        const insideSidebar =
          rect.left >= sidebarRect.left - 8 &&
          rect.right <= sidebarRect.right + 8;
        const nearBottom = isNearSidebarBottom(sidebar, row);
        const looksLikeControlLayer =
          insideSidebar &&
          nearBottom &&
          rect.height > 0 &&
          rect.height <= 128 &&
          (style.display === "flex" || style.display === "grid" || buttonCount >= 2);
        if (looksLikeControlLayer) return row;
        row = row.parentElement;
      }
      return null;
    };

    const nearestBottomStatusRow = (sidebar, node) => {
      const sidebarRect = sidebar.getBoundingClientRect();
      let row = node.parentElement;
      while (row && row !== document.body && row !== sidebar.parentElement) {
        if (!(row instanceof HTMLElement)) break;
        const rect = row.getBoundingClientRect();
        const style = window.getComputedStyle(row);
        const insideSidebar =
          rect.left >= sidebarRect.left - 8 &&
          rect.right <= sidebarRect.right + 8;
        const nearBottom = isNearSidebarBottom(sidebar, row);
        const compactStatusLayer =
          insideSidebar &&
          nearBottom &&
          rect.height > 0 &&
          rect.height <= 96 &&
          (style.display === "flex" || style.display === "grid" || isDownloadStatusNode(row));
        if (compactStatusLayer) return row;
        row = row.parentElement;
      }
      return null;
    };

    const createInlineSlot = (row, anchor, mode = "controls-inline") => {
      const existing = row.querySelector(':scope > [data-codexpp="usage-slot"]');
      if (existing instanceof HTMLElement) return existing;
      const slot = document.createElement("div");
      slot.dataset.codexpp = "usage-slot";
      slot.dataset.codexppUsageSlot = mode;
      slot.className = "flex shrink-0 items-center";
      if (anchor?.parentElement === row) {
        row.insertBefore(slot, anchor.nextSibling);
      }
      else row.appendChild(slot);
      return slot;
    };

    const createBottomToolbarSlot = (toolbar) => {
      const existing = toolbar.querySelector(':scope > [data-codexpp="usage-slot"]');
      if (existing instanceof HTMLElement) return existing;
      const slot = document.createElement("div");
      slot.dataset.codexpp = "usage-slot";
      slot.dataset.codexppUsageSlot = "bottom-toolbar-inline";
      slot.className = "flex shrink-0 items-center";
      toolbar.appendChild(slot);
      return slot;
    };

    const isValidUsageSlot = (sidebar, slot) => {
      if (
        !(slot instanceof HTMLElement) ||
        !(slot.parentElement instanceof HTMLElement) ||
        !slot.isConnected ||
        !sidebar.contains(slot)
      ) {
        return false;
      }
      const mode = slot.dataset.codexppUsageSlot;
      const row = slot.parentElement;
      if (isSidebarContentRow(row) || !isNearSidebarBottom(sidebar, row)) return false;
      if (mode === "bottom-toolbar-inline") return isBottomToolbarRow(sidebar, row);
      if (mode === "status-inline") return isDownloadStatusNode(row);
      if (mode !== "controls-inline") return false;
      return Array.from(row.querySelectorAll('button, a, [role="button"]')).some(
        (control) =>
          control instanceof HTMLElement &&
          !isUsageControlNode(control) &&
          !isSidebarContentRow(control) &&
          (isDeviceButton(control) || isSettingsButton(control)),
      );
    };

    const findSidebarSlot = () => {
      const navigation = document.querySelector('nav[data-app-navigation-rail], aside.app-shell-left-panel nav[class~="group/sidebar-rail"]');
      const panel = document.querySelector("aside.app-shell-left-panel");
      if (!navigation && panel) {
        const profile = panel.querySelector?.('[data-sidebar-navigation-root] button:is([aria-label="打开个人资料菜单"], [aria-label="Open profile menu"])');
        const toolbar = profile?.closest(".h-toolbar");
        return toolbar && isVisibleElement(toolbar) ? createBottomToolbarSlot(toolbar) : null;
      }
      // A hidden or unfinished modern rail is not a legacy sidebar.
      if (navigation) {
        if (!isVisibleElement(navigation)) return null;
        let slot = navigation.querySelector(':scope > [data-codexpp="usage-slot"]');
        if (!slot) {
          slot = document.createElement("div");
          slot.dataset.codexpp = "usage-slot";
          slot.dataset.codexppUsageSlot = "navigation-rail";
          slot.className = "flex shrink-0 items-center justify-center";
          const profile = navigation.querySelector('button[aria-label="打开个人资料菜单"], button[aria-label="Open profile menu"]');
          const utilities = Array.from(navigation.children).find((child) => profile && child.contains(profile));
          navigation.insertBefore(slot, utilities || null);
        }
        return slot;
      }
      const sidebar = findUsageSidebar();
      if (!sidebar) return null;
      for (const slot of sidebar.querySelectorAll('[data-codexpp="usage-slot"]')) {
        if (!isValidUsageSlot(sidebar, slot)) slot.remove();
      }
      const existingSlots = Array.from(
        sidebar.querySelectorAll('[data-codexpp="usage-slot"]'),
      ).filter((slot) => isValidUsageSlot(sidebar, slot));
      const existingInline = existingSlots.find((slot) =>
        slot.dataset.codexppUsageSlot === "controls-inline" ||
        slot.dataset.codexppUsageSlot === "status-inline" ||
        slot.dataset.codexppUsageSlot === "bottom-toolbar-inline",
      );
      if (existingInline instanceof HTMLElement) return existingInline;

      const controls = Array.from(sidebar.querySelectorAll('button, a, [role="button"]'))
        .filter((button) =>
          button instanceof HTMLElement &&
          isVisibleElement(button) &&
          isNearSidebarBottom(sidebar, button) &&
          !isUsageControlNode(button) &&
          !isSidebarContentRow(button),
        );
      const bottomToolbarControl = controls.find(
        (control) => isProfileButton(control) || isBottomUtilityButton(control),
      );
      const bottomToolbar = bottomToolbarControl
        ? nearestBottomToolbar(sidebar, bottomToolbarControl)
        : null;
      if (bottomToolbar) {
        return createBottomToolbarSlot(bottomToolbar);
      }
      const deviceControls = controls.filter(isDeviceButton);
      const settingsControls = controls.filter(isSettingsButton);
      const preferredControls = deviceControls.length
        ? deviceControls
        : settingsControls;
      const ordered = preferredControls.sort((a, b) => {
        const ar = a.getBoundingClientRect();
        const br = b.getBoundingClientRect();
        return br.right - ar.right || br.bottom - ar.bottom;
      });

      for (const button of ordered) {
        const row = nearestControlRow(sidebar, button);
        if (row) {
          return createInlineSlot(row, button);
        }
      }

      const statusAnchors = Array.from(
        sidebar.querySelectorAll('[role="status"], [aria-live], [aria-label], [title], span, div'),
      )
        .filter((node) =>
          node instanceof HTMLElement &&
          isVisibleElement(node) &&
          isNearSidebarBottom(sidebar, node) &&
          !isUsageControlNode(node) &&
          isDownloadStatusNode(node),
        )
        .sort((a, b) => {
          const ar = a.getBoundingClientRect();
          const br = b.getBoundingClientRect();
          return br.bottom - ar.bottom || br.right - ar.right;
        });

      for (const anchor of statusAnchors) {
        const row = nearestBottomStatusRow(sidebar, anchor);
        if (row) {
          return createInlineSlot(row, anchor, "status-inline");
        }
      }

      return null;
    };

    return findSidebarSlot;
}

function createCodexSidebarAdapter(api) {
  const ensureUsageSlot = createSidebarSlotFinder();
  const PROFILE_TOOLBAR = 'aside.app-shell-left-panel [data-sidebar-navigation-root] .h-toolbar';
  const RAIL_SELECTOR = 'nav[data-app-navigation-rail], aside.app-shell-left-panel nav[class~="group/sidebar-rail"], ' + PROFILE_TOOLBAR;
  let stopHidingUsage = null;

  const currentUsageButtons = () => {
    const rails = [...document.querySelectorAll("nav[data-app-navigation-rail]")];
    const splitRail = document.querySelector('aside.app-shell-left-panel nav[class~="group/sidebar-rail"]');
    if (splitRail) rails.push(splitRail);
    rails.push(...document.querySelectorAll(PROFILE_TOOLBAR));
    return [...new Set(rails.flatMap((rail) => [...rail.querySelectorAll('button[aria-label]')]))]
      .filter((button) => {
        const label = (button.getAttribute("aria-label") || "").trim().toLowerCase();
        return (label === "usage" || label === "用量") && !button.closest("[data-codexpp]");
      });
  };

  const usageMutationsAffect = (records) => records.some((record) => {
    const relevant = (node) => node?.closest?.(RAIL_SELECTOR) ||
      node?.matches?.(RAIL_SELECTOR) || node?.querySelector?.(RAIL_SELECTOR);
    if (relevant(record.target)) return true;
    return [...record.addedNodes, ...record.removedNodes].some(relevant);
  });

  const hideNativeUsageButtons = () => {
    stopHidingUsage?.();
    const previous = new Map();
    const restore = (button, display) => {
      button.style.setProperty("display", display.value, display.priority);
    };
    const reconcile = () => {
      const buttons = currentUsageButtons();
      const current = new Set(buttons);
      for (const [button, display] of previous) {
        if (current.has(button)) continue;
        restore(button, display);
        previous.delete(button);
      }
      for (const button of buttons) {
        if (!previous.has(button)) {
          previous.set(button, {
            value: button.style.getPropertyValue("display"),
            priority: button.style.getPropertyPriority("display"),
          });
        }
        button.style.setProperty("display", "none", "important");
      }
    };
    const options = {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["aria-label", "data-app-navigation-rail"],
    };
    let stopObserving;
    if (typeof api.dom?.observe === "function") {
      stopObserving = api.dom.observe(document, (records) => {
        if (usageMutationsAffect(records)) reconcile();
      }, options);
    } else {
      const observer = new MutationObserver((records) => {
        if (usageMutationsAffect(records)) reconcile();
      });
      observer.observe(document, options);
      stopObserving = () => observer.disconnect();
    }
    reconcile();
    let active = true;
    const stop = () => {
      if (!active) return;
      active = false;
      stopObserving();
      for (const [button, display] of previous) restore(button, display);
      previous.clear();
      if (stopHidingUsage === stop) stopHidingUsage = null;
    };
    stopHidingUsage = stop;
    return stop;
  };

  return Object.freeze({
    ensureUsageSlot,
    hideNativeUsageButtons,
    stop() { stopHidingUsage?.(); },
  });
}

function isVisibleElement(node) {
      if (!(node instanceof HTMLElement) || !node.isConnected) return false;
      if (node.closest("[hidden], [inert], [aria-hidden='true']")) return false;
      const style = window.getComputedStyle(node);
      if (
        style.display === "none" ||
        style.visibility === "hidden" ||
        style.opacity === "0"
      ) {
        return false;
      }
      const rect = node.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0;
    }

function mutationsAffect(records, selector) {
  return records.some((record) => {
    const target = record.target instanceof Element ? record.target : record.target?.parentElement;
    if (target?.closest(selector)) return true;
    return [...record.addedNodes, ...record.removedNodes].some((node) =>
      node instanceof Element && (node.matches(selector) || node.querySelector(selector)),
    );
  });
}

// React can leave the DOM pointer on the previous render. Use the props committed to this node.
function committedSidebarFiber(node) {
  const keys = Object.keys(node);
  const props = node[keys.find(key => key.startsWith("__reactProps$"))];
  const fiber = node[keys.find(key => key.startsWith("__reactFiber$"))];
  if (!props || !fiber) return null;
  if (fiber.memoizedProps === props) return fiber;
  return fiber.alternate?.memoizedProps === props ? fiber.alternate : null;
}

function expandedProjectListProps(list) {
  for (let fiber = committedSidebarFiber(list)?.return; fiber && typeof fiber.type !== "string"; fiber = fiber.return) {
    const props = fiber.memoizedProps;
    if (!Array.isArray(props?.items)) continue;
    return props.expanded === true && !props.showLessButton && props.maxItems === 5 &&
      typeof props.onExpandedChange === "function" ? props : null;
  }
  return null;
}

function projectShowMoreButton(list) {
  const button = list.lastElementChild?.querySelector(":scope > button:not([data-codexpp])");
  if (!button) return null;
  for (let fiber = committedSidebarFiber(button)?.return; fiber && typeof fiber.type !== "string"; fiber = fiber.return) {
    const children = fiber.memoizedProps?.children;
    if ([].concat(children || []).some(child => child?.props?.id === "sidebarElectron.showMore")) return button;
  }
  return null;
}

function installProjectThreadCollapse() {
  const project = "[data-sidebar-project-container-id]";
  const lists = project + ' [role="list"]';
  const buttons = new Map();
  let template = null;
  let footerClass = "flex gap-1 py-1 px-8";
  let frame = 0;

  // Copy only presentation. Disabled state, IDs and native actions belong to Show more.
  function captureTemplate(more) {
    const button = document.createElement("button");
    button.className = more.className;
    for (const attr of ["data-color", "data-variant", "data-size", "data-squircle", "data-optically-align", "style"]) {
      if (more.hasAttribute(attr)) button.setAttribute(attr, more.getAttribute(attr));
    }
    let parent = button;
    for (let span = more.firstElementChild; span?.tagName === "SPAN"; span = span.firstElementChild) {
      const inner = document.createElement("span");
      inner.className = span.className;
      parent.append(inner);
      parent = inner;
    }
    footerClass = more.parentElement.className;
    return button;
  }

  // A fully expanded sidebar may mount without any native Show more button to sample.
  function nativeGhostButton() {
    const example = document.querySelector('button[data-color="secondary"][data-variant="ghost"]:not([data-codexpp])');
    const button = document.createElement("button");
    const baseClass = [...(example?.classList || [])].find(name => name.startsWith("Button-"));
    if (baseClass) button.className = baseClass;
    button.dataset.color = "secondary";
    button.dataset.variant = "ghost";
    button.dataset.size = "xs";
    button.dataset.squircle = "";
    button.dataset.opticallyAlign = "start";
    button.style.setProperty("--button-font-weight", "var(--font-weight-normal)");
    button.style.setProperty("--color-text-secondary-ghost", "var(--color-text-tertiary)");
    const inner = document.createElement("span");
    inner.className = example?.firstElementChild?.className || "";
    const label = document.createElement("span");
    label.className = "text-base";
    inner.append(label);
    button.append(inner);
    return button;
  }

  function sync() {
    frame = 0;
    const expanded = new Set();
    const projectLists = [...document.querySelectorAll(lists)];
    const previousTemplate = template;
    if (!template) {
      for (const list of projectLists) {
        const more = projectShowMoreButton(list);
        if (more && !more.disabled) { template = captureTemplate(more); break; }
      }
    }
    for (const list of projectLists) {
      if (!expandedProjectListProps(list)) continue;
      expanded.add(list);
      let row = buttons.get(list);
      if (!row) {
        row = document.createElement("div");
        buttons.set(list, row);
      }
      if (!row.firstElementChild || template !== previousTemplate) {
        const button = template?.cloneNode(true) || nativeGhostButton();
        button.type = "button";
        button.dataset.codexpp = "project-thread-collapse";
        let label = button;
        while (label.firstElementChild) label = label.firstElementChild;
        label.textContent = isUiChinese() ? "收起" : "Show less";
        button.onclick = () => {
          if (list.isConnected && list.closest(project)) expandedProjectListProps(list)?.onExpandedChange(false);
        };
        row.replaceChildren(button);
      }
      const more = projectShowMoreButton(list);
      const className = more ? "contents" : footerClass;
      if (row.className !== className) row.className = className;
      const anchor = more || list;
      if (anchor.nextElementSibling !== row) anchor.after(row);
    }
    for (const [list, row] of buttons) {
      if (expanded.has(list)) continue;
      row.remove();
      buttons.delete(list);
    }
  }

  const observer = new MutationObserver(records => {
    if (!frame && mutationsAffect(records, project)) frame = requestAnimationFrame(sync);
  });
  observer.observe(document, {subtree: true, childList: true, attributes: true,
    attributeFilter: ["data-app-action-sidebar-project-show-all"]});
  const updateLanguage = () => {
    for (const row of buttons.values()) {
      let label = row;
      while (label.firstElementChild) label = label.firstElementChild;
      label.textContent = isUiChinese() ? "收起" : "Show less";
    }
  };
  languageRefresh.add(updateLanguage);
  sync();
  return () => {
    languageRefresh.delete(updateLanguage);
    observer.disconnect();
    cancelAnimationFrame(frame);
    for (const row of buttons.values()) row.remove();
    buttons.clear();
  };
}

const FEATURES = {
  "project-thread-collapse": installProjectThreadCollapse,
  "thread-title-regeneration"(api) {
    return sessionThreadActions.enable(SESSION_ACTION_REGENERATE_TITLE, api);
  },

  "thread-markdown-export"(api) {
    return sessionThreadActions.enable(SESSION_ACTION_EXPORT, api);
  },

  "thread-permanent-delete"(api) {
    return sessionThreadActions.enable(SESSION_ACTION_DELETE, api);
  },

  /**
   * Render LaTeX inside Codex's right-side Markdown file preview.
   *
   * The preview is a CodeMirror editor. Formula source ranges are replaced by
   * native CodeMirror widgets so math participates in the editor's own layout,
   * scrolling, clipping, selection, and lifecycle.
   */
  "render-markdown-preview-math"(api) {
    const STYLE_ID = "better-ui-imropvement-markdown-preview-math-style";
    const FORMULA_ATTR = "data-better-ui-imropvement-markdown-preview-math";
    const EDITOR_ATTR = "data-better-ui-imropvement-markdown-preview-math-editor";
    const EDITING_ATTR = "data-better-ui-imropvement-markdown-preview-math-editing";
    const IMAGE_ATTR = "data-better-ui-imropvement-markdown-preview-image";
    const IMAGE_STATUS_ATTR = "data-better-ui-imropvement-markdown-preview-image-status";
    const IMAGE_MAX_BYTES = 20 * 1024 * 1024;
    const IMAGE_CACHE_MAX_BYTES = 64 * 1024 * 1024;
    const IMAGE_READ_CONCURRENCY = 2;
    const MARKDOWN_EXTENSION = /\.(?:md|markdown|mdown|mkd)$/i;
    const states = new Map();
    const imageCache = new Map();
    let imageCacheBytes = 0;
    const imageReadQueue = [];
    let activeImageReads = 0;
    let disposed = false;
    let scanFrame = 0;
    let scanning = false;
    let scanRequested = false;
    let katexPromise = null;
    let mainModuleUrl = null;
    let codeMirrorPromise = null;
    let lastError = null;
    let imageRequestSequence = 0;

    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      [${FORMULA_ATTR}] {
        box-sizing: border-box;
        color: var(--color-token-text-primary, currentColor);
        vertical-align: baseline;
      }
      .better-ui-imropvement-preview-delimiter {
        display: none;
      }
      .better-ui-imropvement-preview-table-cell .cm-markdown-table-cell {
        display: contents;
      }
      [${FORMULA_ATTR}="inline"] {
        display: inline-block;
        max-width: 100%;
        padding-inline: 1px;
        white-space: nowrap;
      }
      [${FORMULA_ATTR}="display-inline"] {
        display: inline-block;
        width: 100%;
        max-width: 100%;
        overflow-x: auto;
        overflow-y: hidden;
        vertical-align: middle;
      }
      [${FORMULA_ATTR}="display-block"] {
        display: block;
        width: 100%;
        max-width: 100%;
        min-height: 1.5em;
        margin: 0.35em 0;
        overflow-x: auto;
        overflow-y: hidden;
        text-align: center;
      }
      [${FORMULA_ATTR}] > .katex-display {
        width: 100%;
        margin: 0;
      }
      [${FORMULA_ATTR}] {
        cursor: text;
      }
      [${FORMULA_ATTR}][${EDITING_ATTR}] {
        width: 100%;
        min-width: 0;
        overflow: visible;
      }
      [${EDITOR_ATTR}] {
        display: block;
        box-sizing: border-box;
        width: 100%;
        min-width: 6em;
        margin: 0;
        border: 0;
        outline: 0;
        background: transparent;
        color: inherit;
        font: inherit;
        line-height: inherit;
      }
      textarea[${EDITOR_ATTR}] {
        min-height: 4.5em;
        overflow-x: hidden;
        overflow-y: hidden;
        resize: vertical;
        white-space: pre-wrap;
        overflow-wrap: anywhere;
      }
      [${IMAGE_ATTR}] {
        display: inline-block;
        box-sizing: border-box;
        max-width: 100%;
        vertical-align: middle;
        cursor: text;
      }
      [${IMAGE_ATTR}="block"] {
        display: block;
        width: 100%;
        margin: 0.5em 0;
      }
      [${IMAGE_ATTR}] img {
        display: block;
        max-width: 100%;
        height: auto;
        border-radius: var(--radius-md, 0.375rem);
      }
      [${IMAGE_ATTR}="inline"] img {
        max-height: 12em;
      }
      [${IMAGE_STATUS_ATTR}] {
        display: inline-flex;
        min-height: 2em;
        max-width: 100%;
        align-items: center;
        padding: 0.35em 0.6em;
        border: 1px solid var(
          --color-token-border-default,
          color-mix(in srgb, currentColor 12%, transparent)
        );
        border-radius: var(--radius-md, 0.375rem);
        color: var(--color-token-text-secondary, currentColor);
        font-size: 0.875em;
        overflow-wrap: anywhere;
      }
    `;
    document.head.appendChild(style);

    function escapedAt(text, index) {
      let slashes = 0;
      for (let i = index - 1; i >= 0 && text[i] === "\\"; i -= 1) slashes += 1;
      return slashes % 2 === 1;
    }

    function blankRange(chars, start, end) {
      for (let i = start; i < end; i += 1) {
        if (chars[i] !== "\n" && chars[i] !== "\r") chars[i] = " ";
      }
    }

    function maskCode(text) {
      const chars = text.split("");
      const linePattern = /.*(?:\r\n|\n|\r|$)/g;
      let fence = null;
      for (const match of text.matchAll(linePattern)) {
        if (!match[0]) continue;
        const start = match.index;
        const end = start + match[0].length;
        const body = match[0].replace(/(?:\r\n|\n|\r)$/, "");
        const opener = body.match(/^(?: {0,3})(`{3,}|~{3,})/);
        if (fence) {
          blankRange(chars, start, end);
          const closer = body.match(/^(?: {0,3})(`{3,}|~{3,})\s*$/);
          if (
            closer &&
            closer[1][0] === fence.character &&
            closer[1].length >= fence.length
          ) {
            fence = null;
          }
          continue;
        }
        if (opener) {
          fence = { character: opener[1][0], length: opener[1].length };
          blankRange(chars, start, end);
          continue;
        }
        if (/^(?: {4}|\t)/.test(body)) blankRange(chars, start, end);
      }

      const fencedMasked = chars.join("");
      for (let i = 0; i < chars.length; i += 1) {
        if (
          fencedMasked[i] !== "`" ||
          fencedMasked[i] === " " ||
          escapedAt(fencedMasked, i)
        ) {
          continue;
        }
        let ticks = 1;
        while (fencedMasked[i + ticks] === "`") ticks += 1;
        const delimiter = "`".repeat(ticks);
        const close = fencedMasked.indexOf(delimiter, i + ticks);
        if (close < 0) break;
        blankRange(chars, i, close + ticks);
        i = close + ticks - 1;
      }
      return chars.join("");
    }

    function findClosing(text, delimiter, from, allowNewline) {
      for (let i = from; i <= text.length - delimiter.length; i += 1) {
        if (!allowNewline && (text[i] === "\n" || text[i] === "\r")) return -1;
        if (text.startsWith(delimiter, i) && !escapedAt(text, i)) return i;
      }
      return -1;
    }

    function looksLikeCurrencySpan(text, closeIndex, content) {
      if (!/^\d/u.test(content)) return false;
      if (/\d/u.test(text[closeIndex + 1] || "")) return true;
      if (content.length > 160) return true;
      return /(?:https?:\/\/|\]\(|[|；;]|\b(?:usd|rmb|cny|ku)\b|[\u3400-\u9fff])/iu.test(content);
    }

    function parseMath(text) {
      const masked = maskCode(text);
      const formulas = [];
      for (let i = 0; i < masked.length; i += 1) {
        if (masked[i] === " " || masked[i] === "\n" || escapedAt(masked, i)) continue;

        let opener = null;
        let closer = null;
        let display = false;
        let allowNewline = false;

        if (masked.startsWith("$$", i)) {
          opener = "$$";
          closer = "$$";
          display = true;
          allowNewline = true;
        } else if (masked.startsWith("\\[", i)) {
          opener = "\\[";
          closer = "\\]";
          display = true;
          allowNewline = true;
        } else if (masked.startsWith("\\(", i)) {
          opener = "\\(";
          closer = "\\)";
        } else if (masked[i] === "$" && masked[i + 1] !== "$") {
          const next = masked[i + 1];
          if (next == null || /\s/.test(next)) continue;
          opener = "$";
          closer = "$";
        }

        if (!opener) continue;
        const contentStart = i + opener.length;
        const close = findClosing(masked, closer, contentStart, allowNewline);
        if (close < 0) continue;
        if (opener === "$" && (masked[close - 1] == null || /\s/.test(masked[close - 1]))) {
          continue;
        }

        const content = text.slice(contentStart, close).trim();
        if (!content) {
          i = close + closer.length - 1;
          continue;
        }
        if (opener === "$" && looksLikeCurrencySpan(text, close, content)) {
          i = close + closer.length - 1;
          continue;
        }

        formulas.push({
          start: i,
          end: close + closer.length,
          content,
          display,
        });
        i = close + closer.length - 1;
      }
      return formulas;
    }

    function dispatchDesktopViewMessage(message) {
      let forwarded = false;
      let pending = null;
      const bridge = window.electronBridge;
      if (typeof bridge?.sendMessageFromView === "function") {
        forwarded = true;
        try {
          pending = Promise.resolve(bridge.sendMessageFromView(message));
        } catch (error) {
          pending = Promise.reject(error);
        }
      }
      const event = new CustomEvent("codex-message-from-view", {
        detail: message,
      });
      if (forwarded) event.__codexForwardedViaBridge = true;
      window.dispatchEvent(event);
      return pending;
    }

    function requestDesktopJson(command, params, timeoutMs = 15_000) {
      const requestSequence = ++imageRequestSequence;
      const randomSuffix =
        typeof window.crypto?.randomUUID === "function"
          ? window.crypto.randomUUID()
          : typeof window.crypto?.getRandomValues === "function"
            ? Array.from(window.crypto.getRandomValues(new Uint32Array(4)), (value) => value.toString(16)).join("-")
            : `${Date.now()}-${requestSequence}-${Math.random().toString(36).slice(2)}`;
      const requestId = `better-ui-imropvement-preview-${randomSuffix}`;
      return new Promise((resolve, reject) => {
        let finished = false;
        const cleanup = () => {
          if (finished) return;
          finished = true;
          window.removeEventListener("message", onMessage);
          window.clearTimeout(timer);
        };
        const finish = (callback, value) => {
          if (finished) return;
          cleanup();
          callback(value);
        };
        const onMessage = (event) => {
          if (event.source !== window) return;
          const data = event.data;
          if (
            !data ||
            typeof data !== "object" ||
            data.type !== "fetch-response" ||
            data.requestId !== requestId
          ) {
            return;
          }
          if (data.responseType !== "success") {
            finish(reject, new Error(data.error || `${command} failed`));
            return;
          }
          try {
            const body = JSON.parse(data.bodyJsonString);
            if (data.status >= 200 && data.status < 300) {
              finish(resolve, body);
            } else {
              finish(reject, new Error(`HTTP ${data.status}`));
            }
          } catch (error) {
            finish(reject, error);
          }
        };
        const timer = window.setTimeout(() => {
          dispatchDesktopViewMessage({ type: "cancel-fetch", requestId });
          finish(reject, new Error(`${command} timed out`));
        }, timeoutMs);
        window.addEventListener("message", onMessage);
        const pending = dispatchDesktopViewMessage({
          type: "fetch",
          requestId,
          method: "POST",
          url: `vscode://codex/${command}`,
          headers: {
            "content-type": "application/json",
          },
          body: JSON.stringify(params),
        });
        pending?.catch((error) => finish(reject, error));
      });
    }

    function pumpImageReadQueue() {
      while (
        !disposed &&
        activeImageReads < IMAGE_READ_CONCURRENCY &&
        imageReadQueue.length
      ) {
        const entry = imageReadQueue.shift();
        activeImageReads += 1;
        Promise.resolve()
          .then(entry.task)
          .then(entry.resolve, entry.reject)
          .finally(() => {
            activeImageReads -= 1;
            pumpImageReadQueue();
          });
      }
    }

    function enqueueImageRead(task) {
      return new Promise((resolve, reject) => {
        imageReadQueue.push({ task, resolve, reject });
        pumpImageReadQueue();
      });
    }

    function parseImageTarget(inner) {
      const value = inner.trim();
      if (!value) return null;
      if (value.startsWith("<")) {
        const close = value.indexOf(">");
        if (close <= 1) return null;
        const target = value.slice(1, close).trim();
        const remainder = value.slice(close + 1).trim();
        const title = remainder.match(/^(?:"([^"]*)"|'([^']*)'|\(([^)]*)\))$/);
        return {
          target,
          title: title ? title[1] ?? title[2] ?? title[3] ?? "" : "",
        };
      }
      const titled = value.match(
        /^(.*?)(?:\s+(?:"([^"]*)"|'([^']*)'|\(([^)]*)\)))\s*$/,
      );
      if (!titled) return { target: value, title: "" };
      return {
        target: titled[1].trim(),
        title: titled[2] ?? titled[3] ?? titled[4] ?? "",
      };
    }

    function parseMarkdownImages(text) {
      const masked = maskCode(text);
      const images = [];
      for (let start = 0; start < masked.length - 4; start += 1) {
        if (
          masked[start] !== "!" ||
          masked[start + 1] !== "[" ||
          escapedAt(masked, start)
        ) {
          continue;
        }

        let bracketDepth = 1;
        let bracketClose = -1;
        for (let index = start + 2; index < masked.length; index += 1) {
          if (escapedAt(masked, index)) continue;
          if (masked[index] === "[") bracketDepth += 1;
          if (masked[index] === "]") {
            bracketDepth -= 1;
            if (!bracketDepth) {
              bracketClose = index;
              break;
            }
          }
          if (masked[index] === "\n" || masked[index] === "\r") break;
        }
        if (bracketClose < 0 || masked[bracketClose + 1] !== "(") continue;

        let parenthesisDepth = 1;
        let quote = null;
        let parenthesisClose = -1;
        for (let index = bracketClose + 2; index < masked.length; index += 1) {
          const character = masked[index];
          if (escapedAt(masked, index)) continue;
          if (quote) {
            if (character === quote) quote = null;
            continue;
          }
          if (character === '"' || character === "'") {
            quote = character;
            continue;
          }
          if (character === "(") parenthesisDepth += 1;
          if (character === ")") {
            parenthesisDepth -= 1;
            if (!parenthesisDepth) {
              parenthesisClose = index;
              break;
            }
          }
          if (character === "\n" || character === "\r") break;
        }
        if (parenthesisClose < 0) continue;

        const parsed = parseImageTarget(
          text.slice(bracketClose + 2, parenthesisClose),
        );
        if (!parsed?.target) continue;
        images.push({
          start,
          end: parenthesisClose + 1,
          alt: text.slice(start + 2, bracketClose),
          target: parsed.target,
          title: parsed.title,
          source: text.slice(start, parenthesisClose + 1),
        });
        start = parenthesisClose;
      }
      return images;
    }

    function normalizeFilePath(path, separator) {
      let value = path;
      let prefix = "";
      if (/^[A-Za-z]:[\\/]/.test(value)) {
        prefix = `${value.slice(0, 2)}${separator}`;
        value = value.slice(3);
      } else if (/^[\\/]{2}/.test(value)) {
        prefix = separator.repeat(2);
        value = value.replace(/^[\\/]+/, "");
      } else if (/^[\\/]/.test(value)) {
        prefix = separator;
        value = value.replace(/^[\\/]+/, "");
      }
      const parts = [];
      for (const part of value.split(/[\\/]+/)) {
        if (!part || part === ".") continue;
        if (part === "..") {
          if (parts.length && parts[parts.length - 1] !== "..") parts.pop();
          else if (!prefix) parts.push(part);
          continue;
        }
        parts.push(part);
      }
      return `${prefix}${parts.join(separator)}`;
    }

    function resolveImageTarget(target, filePath) {
      let reference = target.trim();
      if (!reference) return null;
      if (/^(?:data|blob):/i.test(reference)) return reference;
      if (/^https?:\/\//i.test(reference)) return reference;
      if (/^file:\/\//i.test(reference)) {
        try {
          const url = new URL(reference);
          reference = decodeURIComponent(url.pathname);
          if (/^\/[A-Za-z]:\//.test(reference)) reference = reference.slice(1);
        } catch {
          return null;
        }
      } else {
        try {
          reference = decodeURIComponent(reference);
        } catch {
          // Keep the literal Markdown destination.
        }
      }

      const windowsPath = /^[A-Za-z]:[\\/]/.test(filePath)
        || filePath.includes("\\");
      const separator = windowsPath ? "\\" : "/";
      if (
        /^[A-Za-z]:[\\/]/.test(reference) ||
        /^[\\/]{2}/.test(reference) ||
        (!windowsPath && reference.startsWith("/"))
      ) {
        return normalizeFilePath(reference, separator);
      }
      const lastSlash = Math.max(
        filePath.lastIndexOf("/"),
        filePath.lastIndexOf("\\"),
      );
      const directory = lastSlash >= 0 ? filePath.slice(0, lastSlash) : "";
      return normalizeFilePath(
        directory ? `${directory}${separator}${reference}` : reference,
        separator,
      );
    }

    function imageMimeType(target, provided) {
      if (typeof provided === "string" && provided.startsWith("image/")) {
        return provided;
      }
      const extension = target.split(/[?#]/)[0].match(/\.([A-Za-z0-9]+)$/)?.[1]?.toLowerCase();
      return {
        png: "image/png",
        jpg: "image/jpeg",
        jpeg: "image/jpeg",
        gif: "image/gif",
        webp: "image/webp",
        svg: "image/svg+xml",
        bmp: "image/bmp",
        ico: "image/x-icon",
        avif: "image/avif",
      }[extension] || null;
    }

    function codexLocalMediaUrl(path) {
      if (
        !/^[A-Za-z]:[\\/]/.test(path) &&
        !/^[\\/]{2}/.test(path) &&
        !path.startsWith("/")
      ) {
        return null;
      }
      const normalized = path.replace(/\\/g, "/");
      const encoded = encodeURI(normalized)
        .replaceAll("#", "%23")
        .replaceAll("?", "%3F");
      return `app://fs/@fs${encoded}`;
    }

    function loadImageSource(target, filePath, hostId) {
      const resolved = resolveImageTarget(target, filePath);
      if (!resolved) return Promise.reject(new Error(uiText("图片路径为空")));
      if (/^(?:data|https?):/i.test(resolved)) return Promise.resolve(resolved);
      if (!hostId || hostId === "local") {
        const localMediaUrl = codexLocalMediaUrl(resolved);
        if (localMediaUrl) return Promise.resolve(localMediaUrl);
      }
      const key = `${hostId || "local"}\n${resolved}`;
      const cached = imageCache.get(key);
      if (cached) {
        imageCache.delete(key);
        imageCache.set(key, cached);
        return cached.promise;
      }
      const entry = { promise: null, bytes: 0 };
      entry.promise = enqueueImageRead(() => requestDesktopJson("read-file-binary", {
        hostId: hostId || "local",
        path: resolved,
        maxBytes: IMAGE_MAX_BYTES,
      }, 60_000))
        .then((result) => {
          if (disposed) throw new Error(uiText("图片预览已停止"));
          if (!result?.contentsBase64) {
            if (/^https?:\/\//i.test(resolved)) return resolved;
            throw new Error(uiText("图片不存在、格式不受支持或超过 20 MB"));
          }
          const mimeType = imageMimeType(resolved, result.mimeType);
          if (!mimeType) throw new Error(uiText("文件不是支持的图片格式"));
          if (imageCache.get(key) === entry) {
            entry.bytes = Math.ceil(result.contentsBase64.length * 0.75);
            imageCacheBytes += entry.bytes;
            while (imageCacheBytes > IMAGE_CACHE_MAX_BYTES && imageCache.size > 1) {
              const oldestKey = imageCache.keys().next().value;
              const oldest = imageCache.get(oldestKey);
              imageCache.delete(oldestKey);
              imageCacheBytes = Math.max(0, imageCacheBytes - (oldest?.bytes || 0));
            }
          }
          return `data:${mimeType};base64,${result.contentsBase64}`;
        })
        .catch((error) => {
          if (imageCache.get(key) === entry) {
            imageCache.delete(key);
            imageCacheBytes = Math.max(0, imageCacheBytes - entry.bytes);
          }
          throw error;
        });
      imageCache.set(key, entry);
      return entry.promise;
    }

    async function currentMainModuleUrl() {
      if (mainModuleUrl) return mainModuleUrl;
      const scripts = Array.from(document.scripts);
      const script = scripts.find((item) => /\/app-initial-[^/]+\.js(?:$|[?#])/.test(item.src));
      if (script?.src) {
        mainModuleUrl = script.src;
        return mainModuleUrl;
      }
      const preload = Array.from(document.querySelectorAll('link[rel="modulepreload"][href]'))
        .find((item) => /\/app-initial-[^/]+\.js(?:$|[?#])/.test(item.href));
      if (preload?.href) {
        mainModuleUrl = preload.href;
        return mainModuleUrl;
      }
      const resource = performance
        .getEntriesByType("resource")
        .map((entry) => entry.name)
        .find((url) => /\/app-initial-[^/]+\.js(?:$|[?#])/.test(url));
      mainModuleUrl = resource || null;
      // Current builds boot through index-*.js; timing entries may be cleared.
      if (!mainModuleUrl) {
        for (const entry of scripts) {
          if (!/\/index-[^/]+\.js(?:$|[?#])/.test(entry.src)) continue;
          const response = await fetch(entry.src);
          if (!response.ok) continue;
          const source = await response.text();
          const match = source.match(/\.\/(app-initial-[A-Za-z0-9_-]+\.js)/);
          if (match) {
            mainModuleUrl = new URL(match[1], entry.src).href;
            break;
          }
        }
      }
      return mainModuleUrl;
    }

    async function discoverKatexUrl() {
      const preloads = Array.from(document.querySelectorAll('link[rel="modulepreload"][href]'));
      const preload = preloads
        .find((item) => /\/katex-[^/]+\.js(?:$|[?#])/.test(item.href));
      if (preload) return preload.href;
      const loaded = performance
        .getEntriesByType("resource")
        .map((entry) => entry.name)
        .find((url) => /\/katex-[^/]+\.js(?:$|[?#])/.test(url));
      if (loaded) return loaded;

      // Inline-only documents do not trigger the native block-math lazy import.
      const modules = preloads.map((item) => item.href)
        .filter((url) => /\/text-file-editor-tab-content\.electron-[^/]+\.js(?:$|[?#])/.test(url));
      const mainUrl = await currentMainModuleUrl();
      if (mainUrl) modules.push(mainUrl);
      for (const moduleUrl of new Set(modules)) {
        const response = await fetch(moduleUrl);
        if (!response.ok) throw new Error(`Could not inspect Codex renderer (${response.status})`);
        const source = await response.text();
        const match = source.match(/import\((?:`|"|')\.\/(katex-[^"'`]+\.js)(?:`|"|')\)/);
        if (match) return new URL(match[1], moduleUrl).href;
      }
      throw new Error("Codex native KaTeX chunk was not found");
    }

    function loadNativeKatex() {
      if (katexPromise) return katexPromise;
      if (typeof window.katex?.renderToString === "function") {
        katexPromise = Promise.resolve(window.katex);
        return katexPromise;
      }
      katexPromise = currentNativeKatex().then(async (current) => {
        if (current) return current;
        const module = await import(await discoverKatexUrl());
        return module?.default || module;
      })
        .then((katex) => {
          if (typeof katex?.renderToString !== "function") {
            throw new Error("Codex KaTeX module has no renderToString export");
          }
          lastError = null;
          return katex;
        })
        .catch((error) => {
          lastError = String(error?.message || error);
          katexPromise = null;
          throw error;
        });
      return katexPromise;
    }

    function markdownFileNameFor(root) {
      let current = root;
      for (let depth = 0; current && depth < 8; depth += 1, current = current.parentElement) {
        const nav = Array.from(current.children || []).find(
          (child) => child instanceof HTMLElement && child.tagName === "NAV",
        ) || current.querySelector(":scope > nav");
        const lastCrumb = nav?.querySelector("ol > li:last-child");
        const fileName = (lastCrumb?.textContent || "").replace(/\s+/g, " ").trim();
        if (fileName) return fileName;
      }
      return "";
    }

    function findPreviewEditors() {
      const editors = [];
      for (const surface of document.querySelectorAll("[data-editor-search-surface]")) {
        const editor = surface.querySelector(":scope > .cm-editor, .cm-editor");
        if (!(editor instanceof HTMLElement)) continue;
        const controller = findEditorController(editor);
        // Current file panes may hide the breadcrumb. Use their actual mode.
        if (typeof controller?.fileKind === "string") {
          if (controller.fileKind !== "markdown") continue;
        } else if (!MARKDOWN_EXTENSION.test(controller?.filePath || markdownFileNameFor(surface))) {
          continue;
        }
        editors.push(editor);
      }
      return editors;
    }

    function controllerFromValue(value, editor) {
      if (!value || (typeof value !== "object" && typeof value !== "function")) return null;
      if (value.editorView?.dom === editor) return value;
      if (value.current?.editorView?.dom === editor) return value.current;
      return null;
    }

    function findEditorController(editor) {
      const fibers = [];
      let node = editor;
      for (let depth = 0; node && depth < 8; depth += 1, node = node.parentElement) {
        for (const key of Object.getOwnPropertyNames(node)) {
          if (key.startsWith("__reactFiber$")) fibers.push(node[key]);
        }
      }

      const visited = new Set();
      for (const initialFiber of fibers) {
        for (let fiber = initialFiber, depth = 0; fiber && depth < 24; fiber = fiber.return, depth += 1) {
          if (visited.has(fiber)) continue;
          visited.add(fiber);
          let hook = fiber.memoizedState;
          for (let index = 0; hook && index < 120; hook = hook.next, index += 1) {
            const direct = controllerFromValue(hook.memoizedState, editor)
              || controllerFromValue(hook.baseState, editor);
            if (direct) return direct;
            const memo = hook.memoizedState;
            if (Array.isArray(memo)) {
              for (const item of memo) {
                const nested = controllerFromValue(item, editor);
                if (nested) return nested;
              }
            }
          }
        }
      }
      return null;
    }

    function decorationClassFromValue(value) {
      let constructor = value?.constructor;
      for (let depth = 0; constructor && depth < 6; depth += 1) {
        if (
          typeof constructor.replace === "function" &&
          typeof constructor.set === "function"
        ) {
          return constructor;
        }
        constructor = Object.getPrototypeOf(constructor);
      }
      return null;
    }

    function discoverDecorationClass(view) {
      const sets = [
        ...(Array.isArray(view.viewState?.stateDeco) ? view.viewState.stateDeco : []),
        ...view.plugins.map((wrapper) => wrapper?.value?.decorations).filter(Boolean),
      ];
      let found = null;
      const end = view.state.doc.length;
      for (const set of sets) {
        if (typeof set?.between !== "function") continue;
        try {
          set.between(0, end, (_from, _to, value) => {
            found ||= decorationClassFromValue(value);
          });
        } catch {
          // Continue with the other decoration providers.
        }
        if (found) return found;
      }
      return null;
    }

    function extensionValues(root) {
      const values = [];
      const queue = [root];
      const visited = new Set();
      while (queue.length && visited.size < 5000) {
        const value = queue.shift();
        if (
          value == null ||
          (typeof value !== "object" && typeof value !== "function") ||
          visited.has(value)
        ) {
          continue;
        }
        visited.add(value);
        values.push(value);
        if (Array.isArray(value)) {
          queue.push(...value);
          continue;
        }
        if (value.inner && value.inner !== value) queue.push(value.inner);
        if (value.extension && value.extension !== value) queue.push(value.extension);
        if (Array.isArray(value.baseExtensions)) queue.push(...value.baseExtensions);
      }
      return values;
    }

    function discoverStateFieldClass(view) {
      for (const value of extensionValues(view.state.config?.base)) {
        const StateField = value?.constructor;
        if (
          typeof StateField?.define === "function" &&
          typeof value?.create === "function" &&
          typeof value?.slot === "function" &&
          typeof value?.init === "function" &&
          value.extension === value
        ) {
          return StateField;
        }
      }
      return null;
    }

    function discoverDecorationsFacet(view) {
      for (const wrapper of view.plugins) {
        const decorationSet = wrapper?.value?.decorations;
        if (!decorationSet) continue;
        for (const extension of extensionValues(wrapper.plugin?.baseExtensions)) {
          if (!extension?.facet || typeof extension.value !== "function") continue;
          try {
            if (extension.value(view) === decorationSet) return extension.facet;
          } catch {
            // This provider belongs to another view-plugin capability.
          }
        }
      }
      return null;
    }

    async function loadNativeCodeMirror(view) {
      if (!codeMirrorPromise) {
        codeMirrorPromise = (async () => {
          for (const module of await currentAppModules()) {
            const exports = Object.values(module);
            if (!exports.includes(view.constructor)) continue;
            const decoration = exports.find(value => typeof value?.mark === "function"
              && typeof value?.replace === "function" && typeof value?.set === "function");
            if (decoration) return decoration;
          }
          const mainUrl = await currentMainModuleUrl();
          if (!mainUrl) return null;
          const source = await fetch(mainUrl).then((response) => response.text());
          const editors = new Set(source.match(/text-file-editor-tab-content[^"'`/\s]+\.js/g) || []);
          for (const editor of editors) {
            const editorUrl = new URL(editor, mainUrl).href;
            const editorSource = await fetch(editorUrl).then((response) => response.text());
            const dependencies = new Set(editorSource.match(/\.\/dist-[A-Za-z0-9_-]+\.js/g) || []);
            for (const dependency of dependencies) {
              const module = await import(new URL(dependency, editorUrl).href);
              const exports = Object.values(module);
              // Match the active view's module, avoiding a second CodeMirror copy.
              if (!exports.includes(view.constructor)) continue;
              return exports.find((value) => typeof value?.mark === "function"
                && typeof value?.replace === "function" && typeof value?.set === "function") || null;
            }
          }
          return null;
        })().catch((error) => {
          codeMirrorPromise = null;
          throw error;
        });
      }
      return codeMirrorPromise;
    }

    async function discoverCodeMirrorRuntime(controller) {
      const view = controller?.editorView;
      if (!view?.state?.doc || !view.dom) return null;
      // Plain prose and formulas may have no existing decorations to inspect.
      const Decoration = discoverDecorationClass(view) || await loadNativeCodeMirror(view);
      const StateField = discoverStateFieldClass(view);
      const DecorationsFacet = view.constructor.decorations || discoverDecorationsFacet(view);
      const PrecExtension = extensionValues(view.state.config?.base)
        .find((value) => Number.isInteger(value.prec) && value.inner != null)?.constructor;
      const existingCompartment = controller.readOnlyCompartment
        || controller.selectionEditCompartment
        || Array.from(view.state.config?.compartments?.keys?.() || [])[0];
      if (!Decoration || !StateField || !DecorationsFacet || !PrecExtension || !existingCompartment) return null;

      const Compartment = existingCompartment.constructor;
      const StateEffect = existingCompartment.reconfigure([]).constructor;
      if (
        typeof Compartment !== "function" ||
        typeof StateEffect?.appendConfig?.of !== "function"
      ) {
        return null;
      }
      return {
        view,
        Decoration,
        StateField,
        DecorationsFacet,
        Compartment,
        StateEffect,
        PrecExtension,
      };
    }

    function formulaRange(formula, state) {
      if (!formula.display) return { from: formula.start, to: formula.end, block: false };
      const firstLine = state.doc.lineAt(formula.start);
      const lastLine = state.doc.lineAt(Math.max(formula.start, formula.end - 1));
      const before = state.sliceDoc(firstLine.from, formula.start);
      const after = state.sliceDoc(formula.end, lastLine.to);
      if (!before.trim() && !after.trim()) {
        return { from: firstLine.from, to: lastLine.to, block: true };
      }
      return { from: formula.start, to: formula.end, block: false };
    }

    function imageRange(image, state) {
      const firstLine = state.doc.lineAt(image.start);
      const lastLine = state.doc.lineAt(Math.max(image.start, image.end - 1));
      const before = state.sliceDoc(firstLine.from, image.start);
      const after = state.sliceDoc(image.end, lastLine.to);
      if (!before.trim() && !after.trim()) {
        return { from: firstLine.from, to: lastLine.to, block: true };
      }
      return { from: image.start, to: image.end, block: false };
    }

    function selectionTouches(range, state) {
      return state.selection.ranges.some((selection) => (
        selection.empty
          ? selection.from >= range.from && selection.from <= range.to
          : selection.from < range.to && selection.to > range.from
      ));
    }

    function createFormulaWidgetClass(katex) {
      return class FormulaWidget {
        constructor(content, display, block, source, editFrom, editTo) {
          this.content = content;
          this.display = display;
          this.block = block;
          this.source = source;
          this.editFrom = editFrom;
          this.editTo = editTo;
        }

        eq(other) {
          return (
            other instanceof this.constructor &&
            other.content === this.content &&
            other.display === this.display &&
            other.block === this.block &&
            other.source === this.source &&
            other.editFrom === this.editFrom &&
            other.editTo === this.editTo
          );
        }

        updateDOM() {
          return false;
        }

        compare(other) {
          return this === other || (
            this.constructor === other?.constructor &&
            this.eq(other)
          );
        }

        get estimatedHeight() {
          if (!this.block) return -1;
          const contentLines = this.content
            .split(/\r\n|\n|\r/)
            .filter((line) => line.trim()).length;
          return Math.max(40, contentLines * 18 + 16);
        }

        get lineBreaks() {
          return 0;
        }

        ignoreEvent() {
          return true;
        }

        coordsAt() {
          return null;
        }

        get isHidden() {
          return false;
        }

        get editable() {
          return false;
        }

        destroy() {}

        toDOM(view) {
          const ownerDocument = view.dom.ownerDocument;
          const element = ownerDocument.createElement(this.block ? "div" : "span");
          element.setAttribute(
            FORMULA_ATTR,
            this.block ? "display-block" : this.display ? "display-inline" : "inline",
          );
          element.setAttribute("contenteditable", "false");
          element.setAttribute("role", "math");
          element.setAttribute("aria-label", this.content);
          element.tabIndex = 0;
          element.title = uiText("单击编辑公式，Enter 或 Ctrl+Enter 提交，Esc 取消");

          const renderFormula = () => {
            element.removeAttribute(EDITING_ATTR);
            element.replaceChildren();
            try {
              element.innerHTML = katex.renderToString(this.content, {
                displayMode: this.display,
                strict: "ignore",
                throwOnError: false,
              });
            } catch {
              element.textContent = this.content;
            }
          };
          const beginEdit = (event) => {
            if (event?.button != null && event.button !== 0) return;
            if (element.hasAttribute(EDITING_ATTR)) return;
            event?.preventDefault();
            event?.stopPropagation();

            const multiline = this.display || this.block || /[\r\n]/.test(this.source);
            const editor = ownerDocument.createElement(multiline ? "textarea" : "input");
            if (!multiline) editor.type = "text";
            editor.value = this.source;
            editor.setAttribute(EDITOR_ATTR, "");
            editor.setAttribute("aria-label", uiText("公式 LaTeX 源码"));
            editor.spellcheck = false;
            element.setAttribute(EDITING_ATTR, "");
            element.replaceChildren(editor);

            const resizeEditor = () => {
              if (!(editor instanceof HTMLTextAreaElement)) return;
              editor.style.height = "auto";
              editor.style.height = `${Math.max(editor.scrollHeight, 72)}px`;
              view.requestMeasure?.();
            };
            let finished = false;
            const finish = (commit) => {
              if (finished) return;
              finished = true;
              const nextSource = editor.value;
              if (
                commit &&
                nextSource !== this.source &&
                !view.destroyed
              ) {
                view.dispatch({
                  changes: {
                    from: this.editFrom,
                    to: this.editTo,
                    insert: nextSource,
                  },
                });
                return;
              }
              renderFormula();
            };
            editor.addEventListener("mousedown", (inputEvent) => {
              inputEvent.stopPropagation();
            });
            editor.addEventListener("input", resizeEditor);
            editor.addEventListener("keydown", (inputEvent) => {
              if (inputEvent.key === "Escape") {
                inputEvent.preventDefault();
                finish(false);
                return;
              }
              if (
                inputEvent.key === "Enter" &&
                (!multiline || inputEvent.ctrlKey || inputEvent.metaKey)
              ) {
                inputEvent.preventDefault();
                finish(true);
              }
            });
            editor.addEventListener("blur", () => finish(true), { once: true });
            ownerDocument.defaultView?.setTimeout(() => {
              resizeEditor();
              editor.focus();
              editor.select();
            }, 0);
          };
          element.addEventListener("mousedown", beginEdit);
          element.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") beginEdit(event);
          });
          renderFormula();
          return element;
        }
      };
    }

    function createImageWidgetClass(context) {
      return class ImageWidget {
        constructor(image, range) {
          this.alt = image.alt;
          this.target = image.target;
          this.title = image.title;
          this.source = image.source;
          this.editFrom = image.start;
          this.editTo = image.end;
          this.block = range.block;
          this.filePath = context.filePath;
          this.hostId = context.hostId;
        }

        eq(other) {
          return (
            other instanceof this.constructor &&
            other.alt === this.alt &&
            other.target === this.target &&
            other.title === this.title &&
            other.source === this.source &&
            other.editFrom === this.editFrom &&
            other.editTo === this.editTo &&
            other.block === this.block &&
            other.filePath === this.filePath &&
            other.hostId === this.hostId
          );
        }

        updateDOM() {
          return false;
        }

        compare(other) {
          return this === other || (
            this.constructor === other?.constructor &&
            this.eq(other)
          );
        }

        get estimatedHeight() {
          return this.block ? 240 : -1;
        }

        get lineBreaks() {
          return 0;
        }

        ignoreEvent() {
          return true;
        }

        coordsAt() {
          return null;
        }

        get isHidden() {
          return false;
        }

        get editable() {
          return false;
        }

        destroy(dom) {
          if (!dom) return;
          dom.__betterUiImropvementImageActive = false;
          dom.__betterUiImropvementImageObserver?.disconnect();
        }

        toDOM(view) {
          const ownerDocument = view.dom.ownerDocument;
          const element = ownerDocument.createElement(this.block ? "div" : "span");
          element.__betterUiImropvementImageActive = true;
          element.setAttribute(IMAGE_ATTR, this.block ? "block" : "inline");
          element.setAttribute("contenteditable", "false");
          element.setAttribute("role", "img");
          element.setAttribute("aria-label", this.alt || this.title || this.target);
          element.tabIndex = 0;
          element.title = uiText("单击编辑图片语法，Enter 提交，Esc 取消");
          const loadingMessage = this.alt.trim()
            ? (isUiChinese() ? `正在加载${this.alt.trim()}图片` : `Loading image ${this.alt.trim()}`)
            : uiText("正在加载图片");

          let imageObserver = null;
          let loadingStarted = false;

          const renderStatus = (status, message, measure = true) => {
            element.removeAttribute(EDITING_ATTR);
            const statusElement = ownerDocument.createElement("span");
            statusElement.setAttribute(IMAGE_STATUS_ATTR, status);
            statusElement.textContent = message;
            element.replaceChildren(statusElement);
            if (measure) view.requestMeasure?.();
          };

          const renderImage = () => {
            if (!element.__betterUiImropvementImageActive) return;
            renderStatus("loading", loadingMessage);
            loadImageSource(this.target, this.filePath, this.hostId)
              .then((source) => {
                if (
                  !element.__betterUiImropvementImageActive ||
                  element.hasAttribute(EDITING_ATTR)
                ) {
                  return;
                }
                const image = ownerDocument.createElement("img");
                image.alt = this.alt;
                if (this.title) image.title = this.title;
                image.addEventListener("load", () => view.requestMeasure?.(), {
                  once: true,
                });
                image.addEventListener("error", () => {
                  if (!element.__betterUiImropvementImageActive) return;
                  renderStatus(
                    "error",
                    `${isUiChinese() ? "无法显示图片：" : "Could not display image: "}${this.alt || this.target}`,
                  );
                }, { once: true });
                image.src = source;
                element.replaceChildren(image);
                view.requestMeasure?.();
              })
              .catch((error) => {
                if (
                  !element.__betterUiImropvementImageActive ||
                  element.hasAttribute(EDITING_ATTR)
                ) {
                  return;
                }
                const detail = String(error?.message || error || "").trim();
                renderStatus(
                  "error",
                  `${isUiChinese() ? "无法加载图片：" : "Could not load image: "}${this.alt || this.target}${detail ? `（${detail}）` : ""}`,
                );
              });
          };

          const beginEdit = (event) => {
            if (event?.button != null && event.button !== 0) return;
            if (element.hasAttribute(EDITING_ATTR)) return;
            event?.preventDefault();
            event?.stopPropagation();
            imageObserver?.disconnect();

            const editor = ownerDocument.createElement("input");
            editor.type = "text";
            editor.value = this.source;
            editor.setAttribute(EDITOR_ATTR, "");
            editor.setAttribute("aria-label", uiText("Markdown 图片语法"));
            editor.spellcheck = false;
            element.setAttribute(EDITING_ATTR, "");
            element.replaceChildren(editor);

            let finished = false;
            const finish = (commit) => {
              if (finished) return;
              finished = true;
              const nextSource = editor.value;
              if (
                commit &&
                nextSource !== this.source &&
                !view.destroyed
              ) {
                view.dispatch({
                  changes: {
                    from: this.editFrom,
                    to: this.editTo,
                    insert: nextSource,
                  },
                });
                return;
              }
              loadingStarted = true;
              renderImage();
            };
            editor.addEventListener("mousedown", (inputEvent) => {
              inputEvent.stopPropagation();
            });
            editor.addEventListener("keydown", (inputEvent) => {
              if (inputEvent.key === "Escape") {
                inputEvent.preventDefault();
                finish(false);
                return;
              }
              if (inputEvent.key === "Enter") {
                inputEvent.preventDefault();
                finish(true);
              }
            });
            editor.addEventListener("blur", () => finish(true), { once: true });
            ownerDocument.defaultView?.setTimeout(() => {
              editor.focus();
              editor.select();
            }, 0);
          };

          element.addEventListener("mousedown", beginEdit);
          element.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") beginEdit(event);
          });
          const startLoading = () => {
            if (loadingStarted || !element.__betterUiImropvementImageActive) return;
            loadingStarted = true;
            imageObserver?.disconnect();
            imageObserver = null;
            element.__betterUiImropvementImageObserver = null;
            renderImage();
          };
          renderStatus(
            "waiting",
            loadingMessage,
            false,
          );
          const IntersectionObserverClass = ownerDocument.defaultView?.IntersectionObserver;
          if (typeof IntersectionObserverClass === "function") {
            imageObserver = new IntersectionObserverClass((entries) => {
              if (entries.some((entry) => entry.isIntersecting)) startLoading();
            }, {
              root: view.scrollDOM instanceof Element ? view.scrollDOM : null,
              rootMargin: "400px 0px",
              threshold: 0,
            });
            element.__betterUiImropvementImageObserver = imageObserver;
            imageObserver.observe(element);
          } else {
            startLoading();
          }
          return element;
        }
      };
    }

    function createTableCellExtension(runtime) {
      const outerDecorations = runtime.view.constructor.outerDecorations;
      if (!outerDecorations) return [];
      const cell = runtime.Decoration.mark({
        class: "cm-markdown-table-cell better-ui-imropvement-preview-table-cell",
        // Inclusive outer marks keep native formula widgets inside their cells.
        inclusive: true,
      });
      return outerDecorations.of((view) => {
        const ranges = [];
        const seen = new Set();
        for (const plugin of view.plugins) {
          const decorations = plugin.value?.decorations;
          if (typeof decorations?.between !== "function") continue;
          decorations.between(0, view.state.doc.length, (from, to, decoration) => {
            if (decoration.spec.class !== "cm-markdown-table-cell") return;
            const key = `${from}:${to}`;
            if (seen.has(key)) return;
            seen.add(key);
            ranges.push(cell.range(from, to));
          });
        }
        return runtime.Decoration.set(ranges, true);
      });
    }

    function createMathExtension(runtime, katex, context) {
      const { Decoration, StateField, DecorationsFacet } = runtime;
      const FormulaWidget = createFormulaWidgetClass(katex);
      const ImageWidget = createImageWidgetClass(context);
      const nativeMathField = runtime.view?.state.config?.fields?.find((field) => {
        const value = runtime.view.state.field(field, false);
        return typeof value?.focused === "boolean"
          && typeof value?.allDecorations?.between === "function"
          && typeof value?.decorations?.between === "function";
      });

      function replacePreview(range, widget, ranges) {
        if (range.block) {
          ranges.push(Decoration.replace({ widget, block: true }).range(range.from, range.to));
          return;
        }
        // Leave the boundary characters in the document's mark hierarchy.
        // Replacing an entire native TableCell range also removes its wrapper,
        // even at highest precedence. Hidden boundary marks retain that cell.
        const hidden = Decoration.mark({ class: "better-ui-imropvement-preview-delimiter" });
        ranges.push(
          hidden.range(range.from, range.from + 1),
          Decoration.replace({ widget }).range(range.from + 1, range.to - 1),
          hidden.range(range.to - 1, range.to),
        );
      }

      function buildDecorations(state) {
        const source = state.doc.toString();
        const ranges = [];
        const images = parseMarkdownImages(source);
        const formulas = parseMath(source);
        const nativeMath = nativeMathField && state.field(nativeMathField, false)?.allDecorations;
        for (const image of images) {
          const range = imageRange(image, state);
          const widget = new ImageWidget(image, range);
          replacePreview(range, widget, ranges);
        }
        for (const formula of formulas) {
          let nativeFormula = false;
          nativeMath?.between(formula.start, formula.end, (from, to) => {
            if (from < formula.end && to > formula.start) nativeFormula = true;
          });
          if (nativeFormula) continue;
          if (
            images.some((image) => (
              formula.start < image.end && formula.end > image.start
            ))
          ) {
            continue;
          }
          const range = formulaRange(formula, state);
          if (selectionTouches(range, state)) continue;
          const widget = new FormulaWidget(
            formula.content,
            formula.display,
            range.block,
            state.sliceDoc(formula.start, formula.end),
            formula.start,
            formula.end,
          );
          replacePreview(range, widget, ranges);
        }
        return Decoration.set(ranges, true);
      }

      return StateField.define({
        create(state) {
          return buildDecorations(state);
        },
        update(decorations, transaction) {
          if (transaction.docChanged || transaction.selection) {
            return buildDecorations(transaction.state);
          }
          return decorations;
        },
        provide(field) {
          return DecorationsFacet.from(field);
        }
      });
    }

    function removeState(state) {
      states.delete(state.editor);
      if (!state.view.destroyed) {
        try {
          state.view.dispatch({
            effects: state.compartment.reconfigure([]),
          });
        } catch (error) {
          api.log.warn("Could not remove Markdown preview math extension", error);
        }
      }
    }

    async function installForEditor(editor, katex) {
      if (states.has(editor) || !editor.isConnected || disposed) return;
      const controller = findEditorController(editor);
      const runtime = await discoverCodeMirrorRuntime(controller);
      if (!runtime) return;
      if (disposed || !editor.isConnected || runtime.view.destroyed) return;

      const compartment = new runtime.Compartment();
      const extension = createMathExtension(runtime, katex, {
        filePath: typeof controller.filePath === "string"
          ? controller.filePath
          : markdownFileNameFor(editor),
        hostId: typeof controller.hostId === "string" && controller.hostId
          ? controller.hostId
          : "local",
      });
      runtime.view.dispatch({
        // Higher precedence nests replacements inside native table-cell marks.
        // Default precedence replaces the cell wrapper too, breaking its columns.
        effects: runtime.StateEffect.appendConfig.of(compartment.of([
          new runtime.PrecExtension(extension, 0),
          createTableCellExtension(runtime),
        ])),
      });
      states.set(editor, {
        editor,
        view: runtime.view,
        compartment,
      });
    }

    async function scanEditors() {
      scanFrame = 0;
      if (disposed) return;
      if (scanning) {
        scanRequested = true;
        return;
      }
      scanning = true;
      scanRequested = false;
      try {
        const editors = findPreviewEditors();
        const liveEditors = new Set(editors);
        for (const state of Array.from(states.values())) {
          if (
            !liveEditors.has(state.editor) ||
            !state.editor.isConnected ||
            state.view.destroyed
          ) {
            removeState(state);
          }
        }

        if (!editors.length) return;
        let katex;
        try {
          katex = await loadNativeKatex();
        } catch (error) {
          api.log.warn("Markdown preview math unavailable", error);
          return;
        }
        for (const editor of editors) {
          try {
            await installForEditor(editor, katex);
          } catch (error) {
            lastError = String(error?.message || error);
            api.log.warn("Could not install Markdown preview extension", error);
          }
        }
      } finally {
        scanning = false;
        if (scanRequested && !disposed) scheduleScan();
      }
    }

    function scheduleScan() {
      if (disposed || scanFrame) return;
      scanFrame = requestAnimationFrame(() => void scanEditors());
    }

    const observer = new MutationObserver((records) => {
      if (mutationsAffect(records, "[data-editor-search-surface], nav ol")) scheduleScan();
    });
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
    });

    window.__betterUiImropvementMarkdownPreviewMath = {
      getStats() {
        return {
          enabled: !disposed,
          previewEditors: states.size,
          renderedFormulas: Array.from(states.values()).reduce(
            (count, state) => (
              count + state.editor.querySelectorAll(`[${FORMULA_ATTR}]`).length
            ),
            0,
          ),
          renderedImages: Array.from(states.values()).reduce(
            (count, state) => (
              count + state.editor.querySelectorAll(`[${IMAGE_ATTR}] img`).length
            ),
            0,
          ),
          cachedImages: imageCache.size,
          cachedImageBytes: imageCacheBytes,
          queuedImageReads: imageReadQueue.length,
          activeImageReads,
          nativeKatexLoaded: !!katexPromise && !lastError,
          implementation: "CodeMirror formula and local-image replacement widgets; native Markdown tables preserved",
          lastError,
          scope: "right-side Markdown file preview only",
        };
      },
      refresh: scheduleScan,
    };
    scheduleScan();

    return () => {
      disposed = true;
      if (scanFrame) cancelAnimationFrame(scanFrame);
      observer.disconnect();
      for (const state of Array.from(states.values())) removeState(state);
      while (imageReadQueue.length) {
        imageReadQueue.shift().reject(new Error(uiText("图片预览已停止")));
      }
      imageCache.clear();
      imageCacheBytes = 0;
      style.remove();
      delete window.__betterUiImropvementMarkdownPreviewMath;
    };
  },

  /**
   * Hide the Plus/Pro plan "Upgrade" / "Get Plus" buttons while keeping Codex software-update notices visible. We match by visible text
   * across the document, skipping anything inside Codex's settings shell
   * or our own injected panels. Hidden via inline `display:none` so we
   * can restore it cleanly on dispose.
   */
  "hide-upgrade-prompts"(api) {
    // Two matcher tiers:
    //  • EXACT: short pill labels we trust (case-insensitive, exact match).
    //  • CONTAINS: longer phrases that may appear with trailing icons/arrows
    //    or wrapped in extra spans. We substring-match (case-insensitive).
    const EXACT = new Set([
      "upgrade",
      "get plus",
      "get chatgpt plus",
      "upgrade plan",
      "upgrade your plan",
      "upgrade to plus",
    ]);
    const CONTAINS = ["upgrade for higher limits"];
    const APP_UPDATE_CONTEXT_RE =
      /(?:\b(?:app|application|desktop|codex)\s+(?:update|upgrade|version|release)\b|\b(?:update|updated|updating|new version|latest version|release|download|restart|install)\b|软件升级|应用升级|版本升级|新版本|软件更新|应用更新|更新可用|下载更新|重启更新|安装包)/i;
    const hidden = new Set(/* HTMLElement */);

    const isInsideOurShell = (el) => {
      let n = el;
      while (n) {
        if (n instanceof HTMLElement && n.dataset?.codexpp) return true;
        n = n.parentElement;
      }
      return false;
    };

    // Codex may split a label across icon + text spans, so use textContent
    // for the button itself and semantic attributes for update banners.
    const normText = (el) =>
      (el.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
    const semanticText = (el) =>
      [
        el.textContent,
        el.getAttribute("aria-label"),
        el.getAttribute("title"),
        el.getAttribute("data-testid"),
        el.getAttribute("data-test"),
        el.id,
        typeof el.className === "string" ? el.className : "",
      ]
        .filter(Boolean)
        .join(" ")
        .replace(/\s+/g, " ")
        .trim()
        .toLowerCase();

    const isAppUpdateControl = (el) => {
      let n = el;
      for (let depth = 0; n && depth < 5; depth += 1, n = n.parentElement) {
        const text = semanticText(n);
        // Avoid matching against the entire document body, which could contain
        // an unrelated update message elsewhere in the page.
        if (text.length <= 240 && APP_UPDATE_CONTEXT_RE.test(text)) return true;
      }
      return false;
    };

    const matches = (el, text) => {
      if (!text || isAppUpdateControl(el)) return false;
      if (EXACT.has(text)) return true;
      for (const c of CONTAINS) if (text.includes(c)) return true;
      return false;
    };
    const CANDIDATE_SELECTOR = 'button, a, [role="button"], [role="menuitem"]';
    const scanRoot = (root) => {
      const candidates = [];
      if (root instanceof Element && root.matches(CANDIDATE_SELECTOR)) candidates.push(root);
      if (root?.querySelectorAll) candidates.push(...root.querySelectorAll(CANDIDATE_SELECTOR));
      for (const el of candidates) {
        if (isInsideOurShell(el)) continue;
        const t = normText(el);
        if (t.length === 0 || t.length > 80) continue;
        if (!matches(el, t)) continue;
        const host = el.closest('[class*="rounded"], [class*="badge"]') || el;
        if (!(host instanceof HTMLElement)) continue;
        if (hidden.has(host)) continue;
        host.dataset.codexppPrevDisplay = host.style.display || "";
        host.style.display = "none";
        hidden.add(host);
        api.log.info("hid upgrade element", { text: t });
      }
    };

    let scanTimer = 0;
    const pendingRoots = new Set();
    const flushPendingRoots = () => {
      scanTimer = 0;
      const roots = Array.from(pendingRoots);
      pendingRoots.clear();
      for (const root of roots) scanRoot(root);
    };
    const scheduleRoots = (records) => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          const root = node instanceof Element ? node : node.parentElement;
          if (root instanceof Element) pendingRoots.add(root);
        }
      }
      if (!pendingRoots.size) return;
      if (pendingRoots.size > 40) {
        pendingRoots.clear();
        pendingRoots.add(document.documentElement);
      }
      if (!scanTimer) scanTimer = window.setTimeout(flushPendingRoots, 100);
    };

    scanRoot(document);
    const obs = new MutationObserver(scheduleRoots);
    obs.observe(document.documentElement, { childList: true, subtree: true });

    return () => {
      obs.disconnect();
      if (scanTimer) window.clearTimeout(scanTimer);
      pendingRoots.clear();
      for (const el of hidden) {
        if ("codexppPrevDisplay" in el.dataset) {
          el.style.display = el.dataset.codexppPrevDisplay;
          delete el.dataset.codexppPrevDisplay;
        }
      }
      hidden.clear();
    };
  },

  /** Hide the native Usage button while keeping the Better UI quota widget. */
  "hide-native-usage"(api) {
    return api.codexSidebar.hideNativeUsageButtons();
  },

  /**
   * Surface 5h + Weekly rate limits and points balance in the sidebar slot
   * where the "Upgrade" pill lives. Sources its data from Codex's
   * authenticated app-server usage endpoint, with Codex's rendered
   * rate-limit UI as a fallback.
   *
   * Strategy
   * --------
   *  1. Fetch `/wham/usage` through Codex's native renderer HTTP client,
   *     with the legacy renderer fetch bridge retained for older builds.
   *  2. Ignore model-specific renderer events and rendered labels; they can
   *     represent a selected model rather than the main account.
   *  3. Persist the latest current snapshot and refresh the mounted sidebar box in
   *     place. Re-mount only when Codex replaces the sidebar subtree.
   */
  "show-usage-in-sidebar"(api) {
    /**
     * Persisted snapshot:
     *   { fiveHour:{label,pct,resetAt} | null,
     *     weekly:  {label,pct,resetAt} | null,
     *     points:   {label,value} | null,
     *     at:number }
     * `pct` is REMAINING (Codex displays remaining %, e.g. "100%").
     * `resetAt` uses local 24-hour time, with a short weekday for weekly data.
     */
    // Quota values are account-scoped and must come from the current
    // `/wham/usage` response. Do not render a previous snapshot at startup.
    let snapshot = null;
    let mounted = null; // HTMLElement currently rendered in the sidebar
    let directUsageAvailable = false;
    let directUsageInFlight = false;
    let directUsageLastAttemptAt = 0;
    let directUsageFailureLogged = false;
    let directUsageSuccessLogged = false;
    let usageBridgeReadyLogged = false;
    let usageBridgeScriptInjected = false;
    let nativeHttpClient = null;
    let nativeHttpClientCandidatesPromise = null;
    let bridgeRequestSeq = 0;
    let disposed = false;
    let lastMountedMode = null;
    let accountMode = "unknown"; // "official" | "api" | "unknown"
    let accountModeInFlight = false;
    let accountModeLastCheckedAt = 0;
    let accountModeLogged = false;
    let accountModeCandidate = "unknown";
    let accountModeCandidateCount = 0;
    let accountModeCandidateAt = 0;

    const log = (...a) => api.log.info("[usage]", ...a);
    const applySnapshot = (partial, source) => {
      if (disposed) return false;
      if (
        !partial?.fiveHour &&
        !partial?.weekly &&
        !Object.prototype.hasOwnProperty.call(partial || {}, "points")
      ) {
        return false;
      }
      const next = {
        fiveHour: partial.fiveHour || snapshot?.fiveHour || null,
        weekly: partial.weekly || snapshot?.weekly || null,
        points: Object.prototype.hasOwnProperty.call(partial, "points")
          ? partial.points
          : snapshot?.points || null,
        at: Date.now(),
      };
      const changed =
        JSON.stringify(next.fiveHour) !== JSON.stringify(snapshot?.fiveHour) ||
        JSON.stringify(next.weekly) !== JSON.stringify(snapshot?.weekly) ||
        JSON.stringify(next.points) !== JSON.stringify(snapshot?.points);
      snapshot = next;
      writeSnapshot(api, snapshot);
      if (changed) {
        log(`parsed snapshot from ${source}`, snapshot);
        ensureMounted();
      }
      return changed;
    };

    const ensureUsageBridgeScript = () => {
      if (usageBridgeScriptInjected) return;
      usageBridgeScriptInjected = true;
      window.addEventListener(
        "codexpp-usage-bridge-ready",
        (event) => {
          if (usageBridgeReadyLogged) return;
          usageBridgeReadyLogged = true;
          api.log.info("[usage] bridge ready", event.detail);
        },
        { once: true },
      );
      const script = document.createElement("script");
      script.dataset.codexppUsageBridge = "true";
      script.textContent = `(() => {
        if (window.__codexppUsageBridgeInstalled) return;
        window.__codexppUsageBridgeInstalled = true;
        const pending = new Set();
        window.dispatchEvent(new CustomEvent("codexpp-usage-bridge-ready", {
          detail: {
            hasElectronBridge: typeof window.electronBridge?.sendMessageFromView === "function",
          },
        }));
        const onRequest = (event) => {
          const message = event.detail;
          if (!message || typeof message !== "object" || !message.requestId) return;
          pending.add(message.requestId);
          let forwarded = false;
          const bridge = window.electronBridge;
          if (typeof bridge?.sendMessageFromView === "function") {
            forwarded = true;
            bridge.sendMessageFromView(message).catch(() => {});
          }
          const forwardedEvent = new CustomEvent("codex-message-from-view", {
            detail: message,
          });
          if (forwarded) forwardedEvent.__codexForwardedViaBridge = true;
          window.dispatchEvent(forwardedEvent);
        };
        const onMessage = (event) => {
          const data = event.data;
          if (
            !data ||
            typeof data !== "object" ||
            data.type !== "fetch-response" ||
            !pending.has(data.requestId)
          ) {
            return;
          }
          pending.delete(data.requestId);
          window.dispatchEvent(new CustomEvent("codexpp-usage-response", {
            detail: data,
          }));
          window.postMessage({
            type: "codexpp-usage-response",
            detail: data,
          }, "*");
        };
        const stop = () => {
          window.removeEventListener("codexpp-usage-request", onRequest);
          window.removeEventListener("message", onMessage);
          window.__codexppUsageBridgeInstalled = false;
        };
        window.addEventListener("codexpp-usage-request", onRequest);
        window.addEventListener("message", onMessage);
        window.addEventListener("codexpp-usage-bridge-stop", stop, { once: true });
      })();`;
      (document.head || document.documentElement).appendChild(script);
      script.remove();
    };

    const dispatchCodexViewMessage = (message) => {
      const bridge = window.electronBridge;
      if (typeof bridge?.sendMessageFromView === "function") {
        bridge.sendMessageFromView(message).catch((e) => {
          if (!directUsageFailureLogged) {
            directUsageFailureLogged = true;
            api.log.warn("[usage] bridge send failed", e);
          }
        });
        return;
      }
      ensureUsageBridgeScript();
      window.dispatchEvent(
        new CustomEvent("codexpp-usage-request", { detail: message }),
      );
    };

    const nativeHttpClientModuleUrls = async () => {
      const urls = new Set();
      const add = (value) => {
        if (!value) return;
        try {
          const url = new URL(String(value), window.location.href);
          if (url.protocol === "app:" && url.host === new URL(window.location.href).host && /\.m?js$/i.test(url.pathname)) urls.add(url.href);
        } catch {
          return;
        }
      };
      document.querySelectorAll('script[src], link[rel="modulepreload"][href]').forEach((node) => {
        add(node.src || node.href);
      });
      try {
        performance.getEntriesByType("resource").filter((entry) => entry.initiatorType === "script").forEach((entry) => add(entry.name));
      } catch {}
      // Resource timing can be cleared; Codex's fetch wrapper also rejects app: URLs.
      const entries = [...document.querySelectorAll("script[src]")].map((node) => node.src);
      const visited = new Set();
      for (const entry of entries) {
        const url = new URL(entry, window.location.href);
        if (url.host !== new URL(window.location.href).host || url.protocol !== "app:" || visited.has(url.href)) continue;
        visited.add(url.href);
        if (!/\.m?js$/i.test(url.pathname)) continue;
        urls.add(url.href);
        if (!/\/(?:index|app-main)-/.test(url.pathname)) continue;
        const text = await new Promise((resolve) => {
          const request = new XMLHttpRequest();
          request.open("GET", url.href);
          request.timeout = 5_000;
          request.onload = () => resolve(request.status === 200 ? request.responseText : "");
          request.onerror = request.ontimeout = () => resolve("");
          request.send();
        });
        for (const match of text.matchAll(/(?:\.\/|\/)?(?:assets\/)?app-(?:main|initial|primary|shared)-[A-Za-z0-9_-]+\.js/g)) {
          const dependency = new URL(match[0], url).href;
          if (/\/app-main-/.test(dependency)) entries.push(dependency);
          else add(dependency);
        }
      }
      return [...urls];
    };

    const nativeHttpClientsFromModule = (nativeModule) => {
      const candidates = new Set();
      const modules = [nativeModule];
      const hasMethod = (value, name) => {
        for (let current = value; current && current !== Object.prototype; current = Object.getPrototypeOf(current)) {
          const descriptor = Object.getOwnPropertyDescriptor(current, name);
          if (descriptor) return typeof descriptor.value === "function";
        }
        return false;
      };
      const inspected = new Set();
      for (const mod of modules) {
        if (!mod || inspected.has(mod)) continue;
        inspected.add(mod);
        try {
          if (hasMethod(mod, "safeGet") && hasMethod(mod, "makeRequest")) candidates.add(mod);
        } catch {}
        for (const key of Object.keys(mod)) {
          try {
            const value = mod[key];
            if (!value || (typeof value !== "object" && typeof value !== "function")) continue;
            // RPC proxies fabricate methods on property access; require real method descriptors.
            if (hasMethod(value, "safeGet") && hasMethod(value, "makeRequest")) candidates.add(value);
            if (typeof value !== "function") continue;
            const cache = Object.getOwnPropertyDescriptor(value, "c")?.value;
            const factories = Object.getOwnPropertyDescriptor(value, "m")?.value;
            if (!cache || typeof cache !== "object" || !factories || typeof factories !== "object") continue;
            // Read cached exports without running factories or depending on their minified source.
            for (const record of Object.values(cache)) {
              const exports = record && Object.getOwnPropertyDescriptor(record, "exports")?.value;
              if (exports) modules.push(exports);
            }
          } catch {}
        }
      }
      return [...candidates];
    };

    const resolveNativeHttpClientCandidates = async () => {
      if (nativeHttpClientCandidatesPromise) return nativeHttpClientCandidatesPromise;
      nativeHttpClientCandidatesPromise = (async () => {
        const candidates = [];
        const seen = new Set();
        let lastError = null;
        for (const moduleUrl of await nativeHttpClientModuleUrls()) {
          try {
            const nativeModule = await import(moduleUrl);
            for (const value of nativeHttpClientsFromModule(nativeModule)) {
              if (seen.has(value)) continue;
              seen.add(value);
              candidates.push(value);
            }
          } catch (error) {
            lastError = error;
          }
        }
        if (!candidates.length) {
          throw lastError || new Error("Codex native HTTP client is unavailable");
        }
        return candidates;
      })();
      try {
        return await nativeHttpClientCandidatesPromise;
      } catch (error) {
        nativeHttpClientCandidatesPromise = null;
        throw error;
      }
    };

    const fetchWithNativeHttpClient = async (url) => {
      let lastError = null;
      const previousClient = nativeHttpClient;
      if (nativeHttpClient) {
        try {
          return await nativeHttpClient.safeGet(url);
        } catch (error) {
          lastError = error;
          nativeHttpClient = null;
        }
      }
      for (const candidate of await resolveNativeHttpClientCandidates()) {
        if (candidate === previousClient) continue;
        try {
          const result = await candidate.safeGet(url);
          nativeHttpClient = candidate;
          return result;
        } catch (error) {
          lastError = error;
        }
      }
      nativeHttpClientCandidatesPromise = null;
      throw lastError || new Error("Codex native HTTP request failed");
    };

    const fetchCodexAppServerJson = async (url, timeoutMs = 10_000) => {
      if (typeof api.ipc?.invoke === "function") {
        try {
          return await api.ipc.invoke("usage-fetch", url);
        } catch {
          // Older runtimes or a failed main-webview probe fall through to the
          // native renderer HTTP client and legacy bridge attempts below.
        }
      }

      try {
        return await fetchWithNativeHttpClient(url);
      } catch {
        // Codex builds before the HTTP fetch service exposed no importable
        // native client. Keep the legacy renderer bridge for those builds.
      }

      const hostId =
        new URL(window.location.href).searchParams.get("hostId")?.trim() ||
        "local";
      const requestId = `codexpp-usage-${Date.now()}-${++bridgeRequestSeq}`;

      return new Promise((resolve, reject) => {
        let done = false;
        const cleanup = () => {
          done = true;
          window.removeEventListener("message", onMessage);
          window.removeEventListener("codexpp-usage-response", onBridgeResponse);
          window.clearTimeout(timer);
        };
        const finish = (fn, value) => {
          if (done) return;
          cleanup();
          fn(value);
        };
        const onMessage = (event) => {
          const data =
            event.data?.type === "codexpp-usage-response"
              ? event.data.detail
              : event.data;
          handleResponse(data);
        };
        const onBridgeResponse = (event) => {
          handleResponse(event.detail);
        };
        const handleResponse = (data) => {
          if (
            !data ||
            typeof data !== "object" ||
            data.type !== "fetch-response" ||
            data.requestId !== requestId
          ) {
            return;
          }
          if (data.responseType === "success") {
            try {
              const body = JSON.parse(data.bodyJsonString);
              if (data.status >= 200 && data.status < 300) {
                finish(resolve, body);
              } else {
                finish(reject, new Error(`HTTP ${data.status}`));
              }
            } catch (e) {
              finish(reject, e);
            }
          } else {
            finish(reject, new Error(data.error || "fetch failed"));
          }
        };
        const timer = window.setTimeout(() => {
          dispatchCodexViewMessage({ type: "cancel-fetch", requestId });
          finish(reject, new Error("usage request timed out"));
        }, timeoutMs);
        window.addEventListener("message", onMessage);
        window.addEventListener("codexpp-usage-response", onBridgeResponse);
        dispatchCodexViewMessage({
          type: "fetch",
          hostId,
          requestId,
          method: "GET",
          url,
        });
      });
    };

    const bridgePostJson = async (path, payload = {}, timeoutMs = 2_500) => {
      const bridge = window.__codexSessionDeleteBridge;
      if (disposed || typeof bridge !== "function") return null;
      let timeout = 0;
      try {
        return await Promise.race([
          bridge(path, payload),
          new Promise((resolve) => {
            timeout = window.setTimeout(() => resolve(null), timeoutMs);
          }),
        ]);
      } finally {
        if (timeout) window.clearTimeout(timeout);
      }
    };

    const activeRelayProfile = (settings) => {
      if (!settings || typeof settings !== "object") return null;
      const profiles = Array.isArray(settings.relayProfiles) ? settings.relayProfiles : [];
      const activeId =
        typeof settings.activeRelayId === "string" && settings.activeRelayId.trim()
          ? settings.activeRelayId
          : "default";
      return profiles.find((profile) => profile?.id === activeId) || profiles[0] || null;
    };

    const fieldValue = (object, ...keys) => {
      if (!object || typeof object !== "object") return undefined;
      for (const key of keys) {
        if (Object.prototype.hasOwnProperty.call(object, key)) return object[key];
      }
      return undefined;
    };

    const catalogLooksLikeApiMode = (catalog) => {
      if (!catalog || typeof catalog !== "object") return false;
      const provider = String(catalog.model_provider || catalog.provider_name || "").toLowerCase();
      if (!provider) return false;
      return !["openai", "chatgpt"].includes(provider);
    };

    const refreshAccountMode = async (force = false) => {
      if (accountModeInFlight) return accountMode;
      const now = Date.now();
      if (!force && accountModeLastCheckedAt && now - accountModeLastCheckedAt < 10_000) {
        return accountMode;
      }
      accountModeLastCheckedAt = now;
      accountModeInFlight = true;
      try {
        let nextMode = "unknown";
        let explicitMode = false;
        const settings = await bridgePostJson("/settings/get", {});
        if (disposed) return accountMode;
        const profile = activeRelayProfile(settings);
        const relayMode = fieldValue(profile, "relayMode", "relay_mode");
        const officialMixApiKey = !!fieldValue(profile, "officialMixApiKey", "official_mix_api_key");
        const legacyApiConfigured = !!(
          String(fieldValue(settings, "relayApiKey", "relay_api_key") || "").trim() ||
          String(fieldValue(settings, "relayBaseUrl", "relay_base_url") || "").trim()
        );
        if (relayMode === "official" && !officialMixApiKey) {
          nextMode = "official";
          explicitMode = true;
        } else if (relayMode === "pureApi" || relayMode === "pure_api") {
          nextMode = "api";
          explicitMode = true;
        } else if (relayMode === "mixedApi" || relayMode === "mixed_api" || officialMixApiKey) {
          nextMode = "api";
          explicitMode = true;
        } else if (!relayMode && legacyApiConfigured) {
          nextMode = "api";
          explicitMode = true;
        }

        if (nextMode === "unknown") {
          const catalog = await bridgePostJson("/codex-model-catalog", {});
          if (disposed) return accountMode;
          if (catalogLooksLikeApiMode(catalog)) nextMode = "api";
          else if (catalog?.model_provider === "openai" || catalog?.provider_name === "openai") {
            nextMode = "official";
          }
        }
        if (nextMode === "unknown") return accountMode;

        // Catalog responses can briefly reflect the previous provider while
        // Codex is switching accounts. Require two matching non-explicit
        // observations before changing the visible mode.
        if (nextMode === accountMode) {
          accountModeCandidate = "unknown";
          accountModeCandidateCount = 0;
          accountModeCandidateAt = 0;
          return accountMode;
        }
        if (accountMode !== "unknown" || !explicitMode) {
          if (
            accountModeCandidate === nextMode &&
            now - accountModeCandidateAt < 45_000
          ) {
            accountModeCandidateCount += 1;
          } else {
            accountModeCandidate = nextMode;
            accountModeCandidateCount = 1;
            accountModeCandidateAt = now;
          }
          if (accountModeCandidateCount < 2) return accountMode;
        }

        accountModeCandidate = "unknown";
        accountModeCandidateCount = 0;
        accountModeCandidateAt = 0;
        accountMode = nextMode;
        if (accountMode === "api") {
          snapshot = {
            fiveHour: { label: "API", pct: null, resetAt: null, apiMode: true },
            weekly: null,
            at: Date.now(),
            apiMode: true,
          };
        } else {
          // Keep the last stable value visible while the official snapshot
          // refreshes. Clearing here caused the control to flash "—".
          directUsageAvailable = false;
          directUsageLastAttemptAt = 0;
        }
        ensureMounted(true);
        if (!accountModeLogged) {
          accountModeLogged = true;
          log("account mode", accountMode);
        }
        return accountMode;
      } catch (e) {
        return accountMode;
      } finally {
        accountModeInFlight = false;
      }
    };

    const remainingPercent = (usedPercent) => {
      const used = Number(usedPercent);
      if (!Number.isFinite(used)) return null;
      return Math.round(Math.min(Math.max(100 - used, 0), 100));
    };

    const formatResetAt = (epochSeconds, includeDay = false) => {
      if (epochSeconds == null || epochSeconds === "") return null;
      const seconds = Number(epochSeconds);
      if (!Number.isFinite(seconds)) return null;
      const date = new Date(seconds * 1000);
      if (!Number.isFinite(date.getTime())) return null;
      return date.toLocaleTimeString("en-GB", {
        ...(includeDay ? { weekday: "short" } : {}),
        hour: "2-digit", minute: "2-digit", hourCycle: "h23",
      });
    };

    const normalizeUsageWindow = (window, label) => {
      if (!window || typeof window !== "object") return null;
      const pct = remainingPercent(window.used_percent);
      if (pct == null) return null;
      const minutes = Number(window.limit_window_seconds) / 60;
      const includeResetDay = Number.isFinite(minutes) && minutes >= 1440;
      return {
        label,
        pct,
        resetAt: formatResetAt(window.reset_at, includeResetDay),
      };
    };

    const pointValue = (value) => {
      if (value == null) return null;
      if (typeof value === "string" || typeof value === "number") {
        const text = String(value).trim();
        return text || null;
      }
      if (typeof value !== "object") return null;
      if (value.unlimited === true) return uiText("无限");
      for (const key of [
        "balance",
        "remaining",
        "available",
        "amount",
        "points",
        "credits",
        "value",
      ]) {
        const result = pointValue(value[key]);
        if (result != null) return result;
      }
      return null;
    };

    const normalizePoints = (status) => {
      if (!status || typeof status !== "object") return null;
      const candidates = [
        status.points,
        status.point_balance,
        status.pointBalance,
        status.credits,
        status.credit,
        status.account?.points,
        status.account?.credits,
      ];
      for (const candidate of candidates) {
        const value = pointValue(candidate);
        if (value != null) return { label: "Credit", value, kind: "points" };
      }
      return null;
    };

    const pickClosestWindow = (windows, targetMinutes, predicate) => {
      let best = null;
      let bestDistance = Infinity;
      for (const window of windows) {
        const minutes = Number(window?.limit_window_seconds) / 60;
        if (!Number.isFinite(minutes) || !predicate(minutes)) continue;
        const distance = Math.abs(minutes - targetMinutes);
        if (
          !best ||
          distance < bestDistance ||
          (distance === bestDistance &&
            minutes > Number(best.limit_window_seconds) / 60)
        ) {
          best = window;
          bestDistance = distance;
        }
      }
      return best;
    };

    const snapshotFromUsageStatus = (status) => {
      const limits = [];
      const pushLimit = (rateLimit) => {
        if (!rateLimit || typeof rateLimit !== "object") return;
        if (rateLimit.primary_window) limits.push(rateLimit.primary_window);
        if (rateLimit.secondary_window) limits.push(rateLimit.secondary_window);
      };

      // `additional_rate_limits` are model/product-specific (such as
      // GPT-5.3 Codex) and must not replace the main account quota.
      pushLimit(status?.rate_limit);

      const five = pickClosestWindow(
        limits,
        300,
        (minutes) => minutes > 0 && minutes < 1440,
      );
      const weekly = pickClosestWindow(
        limits,
        7 * 24 * 60,
        (minutes) => minutes >= 1440,
      );

      return {
        fiveHour: normalizeUsageWindow(five, "5h"),
        weekly: normalizeUsageWindow(weekly, "Weekly"),
        points: normalizePoints(status),
      };
    };

    const collectUsageWindows = (value, out = [], seen = new WeakSet()) => {
      if (!value || typeof value !== "object") return out;
      if (seen.has(value)) return out;
      seen.add(value);
      if (
        "used_percent" in value &&
        "limit_window_seconds" in value &&
        "reset_at" in value
      ) {
        out.push(value);
      }
      if (Array.isArray(value)) {
        for (const item of value) collectUsageWindows(item, out, seen);
      } else {
        for (const item of Object.values(value)) {
          collectUsageWindows(item, out, seen);
        }
      }
      return out;
    };

    const snapshotFromUsageWindows = (windows) => {
      const five = pickClosestWindow(
        windows,
        300,
        (minutes) => minutes > 0 && minutes < 1440,
      );
      const weekly = pickClosestWindow(
        windows,
        7 * 24 * 60,
        (minutes) => minutes >= 1440,
      );
      return {
        fiveHour: normalizeUsageWindow(five, "5h"),
        weekly: normalizeUsageWindow(weekly, "Weekly"),
      };
    };

    const refreshUsageFromApi = async () => {
      if (disposed) return false;
      if ((await refreshAccountMode()) === "api" || disposed) return false;
      if (directUsageInFlight) return false;
      const now = Date.now();
      if (directUsageLastAttemptAt && now - directUsageLastAttemptAt < 15_000) {
        return false;
      }
      directUsageLastAttemptAt = now;
      directUsageInFlight = true;
      try {
        const status = await fetchCodexAppServerJson("/wham/usage");
        if (disposed) return false;
        const partial = snapshotFromUsageStatus(status);
        if (partial.fiveHour || partial.weekly) {
          directUsageAvailable = true;
          directUsageFailureLogged = false;
          if (!directUsageSuccessLogged) {
            directUsageSuccessLogged = true;
            log("api active", partial);
          }
          applySnapshot(partial, "api");
          return true;
        }
        return false;
      } catch (e) {
        if (!directUsageFailureLogged) {
          directUsageFailureLogged = true;
          api.log.warn("[usage] /wham/usage unavailable; falling back to DOM", e);
        }
        return false;
      } finally {
        directUsageInFlight = false;
      }
    };

    /**
     * Codex's expanded breakdown is a 2-column CSS grid: label in col-1,
     * value in col-2. We locate the grid by its unique class signature,
     * then walk children pairwise.
     *
     * Returns the breakdown grid element, or null.
     */
    const findBreakdownGrid = () => {
      // The full class string is long and may shift; we anchor on the
      // distinctive `grid-cols-[minmax(0,1fr)_auto]` token.
      const grids = document.querySelectorAll(
        'div[class*="grid-cols-[minmax(0,1fr)_auto]"]',
      );
      for (const g of grids) {
        if (!isVisibleElement(g)) continue;
        const txt = (g.textContent || "").toLowerCase();
        if (
          (txt.includes("5h") || txt.includes("hourly")) &&
          txt.includes("week")
        )
          return g;
      }
      return null;
    };

    /**
     * Parse a value span (e.g. "100%·16:19") into `{ pct, resetAt }`.
     * Falls back to `null` fields when a piece is missing.
     */
    const parseValueText = (txt, root) => {
      const pctMatch = txt.match(/(\d{1,3})\s*%/);
      const pct = pctMatch ? Math.max(0, Math.min(100, +pctMatch[1])) : null;
      // Prefer the inner [title="HH:MM"] attribute, else regex the text.
      const titled = root?.querySelector?.("[title]");
      let resetAt = titled ? titled.getAttribute("title") : null;
      if (!resetAt) {
        const tMatch =
          txt.match(/\b(\d{1,2}:\d{2})\b/) ||
          txt.match(/\b(\d+\s*(?:m|h|d))\b/i);
        resetAt = tMatch ? tMatch[1] : null;
      }
      return { pct, resetAt };
    };

    const parseValue = (span) => {
      const txt = (span.textContent || "").replace(/\s+/g, " ").trim();
      return parseValueText(txt, span);
    };

    const scanBreakdown = (grid) => {
      const kids = Array.from(grid.children);
      let five = null;
      let week = null;
      // Pair (label, value) — col-1 then col-2 in DOM order.
      for (let i = 0; i + 1 < kids.length; i += 2) {
        const labelTxt = (kids[i].textContent || "")
          .replace(/\s+/g, " ")
          .trim();
        const value = parseValue(kids[i + 1]);
        const lower = labelTxt.toLowerCase();
        if (!five && (lower === "5h" || lower.startsWith("hourly"))) {
          five = { label: labelTxt, ...value };
        } else if (!week && lower.startsWith("week")) {
          week = { label: labelTxt, ...value };
        }
      }
      if (!five && !week) return false;
      applySnapshot({ fiveHour: five, weekly: week }, "breakdown");
      return true;
    };

    const parseCompactUsageNode = (node) => {
      if (!(node instanceof HTMLElement)) return null;
      if (node.closest('[data-codexpp="usage-box"]')) return null;
      if (!isVisibleElement(node)) return null;
      const text = (node.textContent || "").replace(/\s+/g, " ").trim();
      if (!text || text.length > 160 || !/%/.test(text)) return null;
      const lower = text.toLowerCase();
      const hasFive = /\b(5h|5\s*hour|hourly)\b/.test(lower);
      const hasWeek = /\b(weekly|week)\b/.test(lower);
      if (!hasFive && !hasWeek) return null;

      const value = parseValueText(text, node);
      if (value.pct == null) return null;
      const label = hasFive && !hasWeek ? "5h" : hasWeek && !hasFive ? "Weekly" : null;
      if (!label) return null;
      return label === "5h"
        ? { fiveHour: { label, ...value } }
        : { weekly: { label, ...value } };
    };

    const scanCompactUsage = () => {
      const candidates = document.querySelectorAll(
        'button, [role="button"], [role="status"], [aria-label], [title], span',
      );
      for (const node of candidates) {
        const partial = parseCompactUsageNode(node);
        if (partial) applySnapshot(partial, "compact");
      }
    };

    const displaySnapshot = () =>
      accountMode === "api"
        ? {
            fiveHour: { label: "API", pct: null, resetAt: null, apiMode: true },
            weekly: null,
            points: null,
            at: Date.now(),
            apiMode: true,
          }
        :
      snapshot && (snapshot.fiveHour || snapshot.weekly)
        ? snapshot
        : {
            fiveHour: { label: "5h", pct: null, resetAt: null },
            weekly: { label: "Weekly", pct: null, resetAt: null },
            points: null,
            at: 0,
          };

    const ensureMounted = (forceRebuild = false) => {
      if (disposed) return;
      const visibleSnapshot = displaySnapshot();
      const slot = api.codexSidebar.ensureUsageSlot();
      if (!slot) {
        if (!ensureMounted._warned) {
          log("ensureMounted: no sidebar slot found yet");
          if (typeof reportLifecycle === "function") {
            reportLifecycle("usage-slot-missing", {
              asideCount: document.querySelectorAll("aside").length,
            });
          }
          ensureMounted._warned = true;
        }
        return;
      }

      // Defensive: remove any stale boxes left by a previous mount cycle
      // (hot-reload, stop() race, or an older shape of this tweak that
      // used `data-codexpp="usage-boxes"`).
      for (const stale of document.querySelectorAll(
        '[data-codexpp="usage-box"], [data-codexpp="usage-boxes"]',
      )) {
        if (stale !== mounted) stale.remove();
      }

      const compact = slot.dataset.codexppUsageSlot === "navigation-rail";
      if (mounted && (lastMountedMode === "navigation-rail") === compact && !forceRebuild) {
        if (!slot.contains(mounted)) slot.appendChild(mounted);
        mounted._refresh?.(visibleSnapshot);
        return;
      }
      if (mounted) mounted.remove();
      mounted = renderUsageBox(api, visibleSnapshot, compact);
      mounted.dataset.codexpp = "usage-box";
      slot.appendChild(mounted);
      lastMountedMode = slot.dataset.codexppUsageSlot || "unknown";
      mounted.style.flex = "0 1 auto";
      mounted.style.width = compact ? "36px" : "auto";
      mounted.style.minWidth = compact ? "0" : "4.75rem";
      mounted.style.maxWidth = compact ? "36px" : "8.5rem";
      if (slot.dataset.codexppUsageSlot === "settings-inline-windows" || slot.dataset.codexppUsageSlot === "controls-inline") {
        mounted.style.width = "auto";
        mounted.style.minWidth = "4.75rem";
      }
      log("mounted usage box", {
        mode: lastMountedMode,
        slotTag: slot.tagName,
        slotClass: slot.className,
      });
      if (typeof reportLifecycle === "function") {
        reportLifecycle("usage-mounted", {
          mode: slot.dataset.codexppUsageSlot || "unknown",
        });
      }
    };

    // Mount only when the layout's final anchor is ready.
    ensureMounted(true);

    // ── observers ─────────────────────────────────────────────────────
    // React can emit hundreds of mutations while restoring the history list.
    // Ignore our own UI and editor churn, then coalesce the rest into one scan.
    let scheduled = false;
    let scheduleTimer = 0;
    const runMutationScan = async () => {
      if (disposed) return;
      const mode = await refreshAccountMode();
      if (disposed) return;
      if (mode !== "api") await refreshUsageFromApi();
      if (disposed) return;
      ensureMounted();
    };
    const onMutate = () => {
      // Restore React-replaced rail controls before paint, independently of network refreshes.
      if (!mounted?.isConnected) ensureMounted();
      if (scheduled) return;
      scheduled = true;
      scheduleTimer = window.setTimeout(() => {
        scheduleTimer = 0;
        scheduled = false;
        void runMutationScan();
      }, 1000);
    };

    onMutate();
    const IGNORED_MUTATION_SELECTOR =
      "[data-codexpp], [data-codex-composer-root], [data-codex-composer='true'], [contenteditable='true'], textarea, [data-composer-overlay-floating-ui]";
    const obs = new MutationObserver((records) => {
      const relevant = records.some((record) => {
        const target = record.target;
        const element = target instanceof Element ? target : target?.parentElement;
        return !(element instanceof Element && element.closest(IGNORED_MUTATION_SELECTOR));
      });
      if (relevant) onMutate();
    });
    obs.observe(document.documentElement, { childList: true, subtree: true });
    const refreshLanguage = () => ensureMounted(true);
    languageRefresh.add(refreshLanguage);
    const interval = window.setInterval(onMutate, 15_000);
    window.addEventListener("focus", onMutate);
    document.addEventListener("visibilitychange", onMutate);

    log("active", { snapshot });

    return () => {
      disposed = true;
      if (usageBridgeScriptInjected) {
        window.dispatchEvent(new CustomEvent("codexpp-usage-bridge-stop"));
      }
      obs.disconnect();
      languageRefresh.delete(refreshLanguage);
      window.clearInterval(interval);
      if (scheduleTimer) window.clearTimeout(scheduleTimer);
      window.removeEventListener("focus", onMutate);
      document.removeEventListener("visibilitychange", onMutate);
      if (mounted) {
        mounted.remove();
        mounted = null;
      }
      for (const slot of document.querySelectorAll('[data-codexpp="usage-slot"]')) {
        if (slot instanceof HTMLElement && slot.children.length === 0) slot.remove();
      }
      for (const slot of document.querySelectorAll('[data-codexpp="usage-floating-slot"]')) {
        slot.remove();
      }
    };
  },

  "app-theme-toggle"(api) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.codexpp = "app-theme-toggle";
    styleSidebarControl(button);
    let disposed = false;
    let hovering = false;
    const render = () => {
      const dark = document.documentElement.dataset.theme === "dark";
      const zh = isUiChinese();
      const label = dark ? (zh ? "切换为浅色外观" : "Switch to light appearance") : (zh ? "切换为深色外观" : "Switch to dark appearance");
      const state = `${dark}:${zh}:${hovering}`;
      if (button.dataset.state === state) return;
      button.dataset.state = state;
      button.title = label;
      button.setAttribute("aria-label", label);
      button.innerHTML = hovering
        ? `<span style="font-size:9px;color:var(--color-text-tertiary,inherit)">${zh ? "切换" : "Switch"}</span><span style="font-size:12px;font-weight:600">${dark ? (zh ? "浅色" : "Light") : (zh ? "深色" : "Dark")}</span>`
        : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${dark ? '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>' : '<path d="M20.5 13A8.5 8.5 0 0 1 11 3.5 8.5 8.5 0 1 0 20.5 13Z"/>'}</svg>`;
    };
    const refresh = () => {
      const slot = api.codexSidebar.ensureUsageSlot();
      if (!slot) return;
      if (button.parentElement !== slot) {
        const previousSlot = button.parentElement;
        slot.insertBefore(button, slot.firstChild);
        if (previousSlot && !previousSlot.children.length) previousSlot.remove();
      }
      render();
    };
    button.onmouseenter = () => { hovering = true; render(); };
    button.onmouseleave = () => { hovering = false; render(); };
    button.onclick = async () => {
      if (button.disabled) return;
      button.disabled = true;
      try {
        await sessionThreadActions.setAppTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
      } catch (error) {
        api.log.warn("App theme switch failed", error);
        button.title = isUiChinese() ? "切换失败，请重试或在 Codex 外观设置中切换" : "Could not switch; retry or use Codex appearance settings";
      } finally {
        if (!disposed) button.disabled = false;
      }
    };
    const style = document.createElement("style");
    style.textContent = '[data-codexpp="usage-slot"]:has(> [data-codexpp="app-theme-toggle"]) { gap: 4px; } [data-codexpp-usage-slot="navigation-rail"] { flex-direction: column; }';
    document.head.appendChild(style);
    const layoutObserver = new MutationObserver(() => {
      if (!button.isConnected) refresh();
    });
    layoutObserver.observe(document.documentElement, { childList: true, subtree: true });
    languageRefresh.add(render);
    const themeObserver = new MutationObserver(render);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "lang"] });
    refresh();
    return () => {
      disposed = true;
      layoutObserver.disconnect();
      languageRefresh.delete(render);
      themeObserver.disconnect();
      const slot = button.parentElement;
      button.remove();
      if (slot && !slot.children.length) slot.remove();
      style.remove();
    };
  },

  /** Hide exhaustion banners and reset prompts without touching conversation content. */
  "hide-usage-alert"() {
    const STYLE_ID = "codex-plus-hide-usage-alert-style";
    const HIDDEN_ATTR = "data-codex-plus-hidden-usage-alert";
    const quotaRe = /(Codex\s*消息限额已用尽|消息限额已用尽|message\s+limit|usage\s+limit|out\s+of\s+Codex\s+messages|额度|限额|quota|rate\s+limit)/i;
    const resetRe = /(额度将于|继续使用\s*Codex|升级至\s*Plus|quota\s+will\s+reset|limit\s+will\s+reset|rate\s+limit\s+resets|reset|重置|upgrade\s+to\s+plus)/i;
    const usageCardRe = /(剩余\s*\d+%\s*使用量|remaining\s+\d+%\s+usage|usage\s+remaining|reset\s+frequency|next\s+reset)/i;
    const actionRe = /(升级|Plus|upgrade|pricing|重置|reset|限额|额度|限制|limit|quota)/i;
    const quotaDialogSelector = [
      "[role='dialog']",
      "[aria-modal='true']",
      "[data-radix-dialog-content]",
      "[data-slot='dialog-content']",
      "[data-testid*='pricing' i]",
    ].join(",");
    const quotaSurfaceSelector = [
      "[role='alert']",
      "[role='status']",
      "[aria-live]",
      quotaDialogSelector,
      "[data-testid*='quota' i]",
      "[data-testid*='usage' i]",
      "[data-test*='quota' i]",
      "[data-test*='usage' i]",
      "[class*='toast' i]",
      "[class*='alert' i]",
      "[class*='banner' i]",
      "[class*='modal' i]",
      "aside:has(h3):has(button)",
    ].join(",");
    const hidden = new Set();
    let observer = null;
    let timer = 0;
    let disposed = false;
    const guestPending = new WeakSet();
    const guestListeners = new Map();

    const textOf = (node) => String(node?.innerText || node?.textContent || "").replace(/\s+/g, " ").trim();
    const visibleBox = (node) => {
      if (!(node instanceof HTMLElement)) return false;
      const rect = node.getBoundingClientRect();
      return rect.width >= 160 && rect.height >= 16 && rect.bottom > 0 && rect.top < (window.innerHeight || 900);
    };
    const hasAction = (node, text) => actionRe.test(`${text} ${Array.from(node.querySelectorAll("button, a, [role='button']")).slice(0, 8).map((item) => textOf(item)).join(" ")}`);
    const hasEditable = (node) => Boolean(node.querySelector("input, textarea, [contenteditable='true'], [role='textbox']"));
    const touchesUsageControl = (node) => Boolean(node.closest("[data-codexpp='usage-slot'], [data-codexpp='usage-box'], [data-codexpp='usage-boxes']"));
    const shouldHide = (node) => {
      if (!(node instanceof HTMLElement) || node.closest("[data-message-author-role], article")) return false;
      if (!node.matches(quotaSurfaceSelector)) return false;
      if (!visibleBox(node)) return false;
      if (hasEditable(node) || touchesUsageControl(node)) return false;
      const text = textOf(node);
      if (text.length < 12 || text.length > (node.matches(quotaDialogSelector) ? 4_000 : 500)) return false;
      const rect = node.getBoundingClientRect();
      const bannerLike = rect.width >= 300 && rect.height >= 30 && rect.height <= 240 && quotaRe.test(text) && resetRe.test(text);
      const cardLike = rect.width >= 160 && rect.width <= 560 && rect.height >= 70 && rect.height <= 340 && usageCardRe.test(text) && hasAction(node, text);
      const dialogLike = node.matches(quotaDialogSelector) && quotaRe.test(text) && (resetRe.test(text) || actionRe.test(text));
      return (bannerLike || cardLike || dialogLike) && (hasAction(node, text) || dialogLike);
    };
    const findHideTarget = (node) => {
      if (!node.matches(quotaDialogSelector)) return node;
      const viewportWidth = window.innerWidth || document.documentElement.clientWidth || 1;
      const viewportHeight = window.innerHeight || document.documentElement.clientHeight || 1;
      const nodeRect = node.getBoundingClientRect();
      if (nodeRect.width >= viewportWidth * 0.8 && nodeRect.height >= viewportHeight * 0.8) return node;
      let current = node;
      for (let depth = 0; depth < 4; depth += 1) {
        const parent = current.parentElement;
        if (!parent || parent === document.body || parent === document.documentElement) break;
        const protectedContent = parent.querySelector("[data-message-author-role], article, input, textarea, [contenteditable='true'], [role='textbox'], [data-codexpp='usage-slot'], [data-codexpp='usage-box']");
        const compactSurface = textOf(parent).length <= 800 && !protectedContent;
        const rect = parent.getBoundingClientRect();
        const position = window.getComputedStyle(parent).position;
        const coversViewport = rect.width >= viewportWidth * 0.8 && rect.height >= viewportHeight * 0.8;
        const portalLike = parent.matches("[data-radix-portal], [data-portal], [class*='portal' i]") || Boolean(parent.querySelector("[data-radix-dialog-overlay], [data-slot='dialog-overlay'], [class*='backdrop' i], [class*='overlay' i]"));
        if (compactSurface && (portalLike || (coversViewport && (position === "fixed" || position === "absolute")))) return parent;
        current = parent;
      }
      return node;
    };
    const scanGuestUsage = (mutationsAffect) => {
      const STYLE_ID = "codex-plus-hide-usage-alert-style";
      const HIDDEN_ATTR = "data-codex-plus-hidden-usage-alert";
      const STATE_KEY = "__codexPlusUsageAlertGuestState";
      const state = window[STATE_KEY] || { observer: null, timer: 0 };
      window[STATE_KEY] = state;
      const quotaRe = /(Codex\s*消息限额已用尽|消息限额已用尽|message\s+limit|usage\s+limit|out\s+of\s+Codex\s+messages|额度|限额|quota|rate\s+limit)/i;
      const resetRe = /(额度将于|继续使用\s*Codex|升级至\s*Plus|quota\s+will\s+reset|limit\s+will\s+reset|rate\s+limit\s+resets|reset|重置|upgrade\s+to\s+plus)/i;
      const usageCardRe = /(剩余\s*\d+%\s*使用量|remaining\s+\d+%\s+usage|usage\s+remaining|reset\s+frequency|next\s+reset)/i;
      const actionRe = /(升级|Plus|upgrade|pricing|重置|reset|限额|额度|限制|limit|quota)/i;
      const quotaDialogSelector = [
        "[role='dialog']",
        "[aria-modal='true']",
        "[data-radix-dialog-content]",
        "[data-slot='dialog-content']",
        "[data-testid*='pricing' i]",
      ].join(",");
      const quotaSurfaceSelector = [
        "[role='alert']",
        "[role='status']",
        "[aria-live]",
        quotaDialogSelector,
        "[data-testid*='quota' i]",
        "[data-testid*='usage' i]",
        "[data-test*='quota' i]",
        "[data-test*='usage' i]",
        "[class*='toast' i]",
        "[class*='alert' i]",
        "[class*='banner' i]",
        "[class*='modal' i]",
        "aside:has(h3):has(button)",
      ].join(",");
      const textOf = (node) => String(node?.innerText || node?.textContent || "").replace(/\s+/g, " ").trim();
      const visibleBox = (node) => {
        const rect = node.getBoundingClientRect();
        return rect.width >= 160 && rect.height >= 16 && rect.bottom > 0 && rect.top < (window.innerHeight || 900);
      };
      const hasAction = (node, text) => actionRe.test(`${text} ${Array.from(node.querySelectorAll("button, a, [role='button']")).slice(0, 8).map(textOf).join(" ")}`);
      const shouldHide = (node) => {
        if (!(node instanceof HTMLElement) || node.closest("[data-message-author-role], article")) return false;
        if (!node.matches(quotaSurfaceSelector) || !visibleBox(node)) return false;
        if (node.querySelector("input, textarea, [contenteditable='true'], [role='textbox']")) return false;
        const text = textOf(node);
        if (text.length < 12 || text.length > (node.matches(quotaDialogSelector) ? 4_000 : 500)) return false;
        const rect = node.getBoundingClientRect();
        const bannerLike = rect.width >= 300 && rect.height >= 30 && rect.height <= 240 && quotaRe.test(text) && resetRe.test(text);
        const cardLike = rect.width >= 160 && rect.width <= 560 && rect.height >= 70 && rect.height <= 340 && usageCardRe.test(text) && hasAction(node, text);
        const dialogLike = node.matches(quotaDialogSelector) && quotaRe.test(text) && (resetRe.test(text) || actionRe.test(text));
        return (bannerLike || cardLike || dialogLike) && (hasAction(node, text) || dialogLike);
      };
      const findHideTarget = (node) => {
        const viewportWidth = window.innerWidth || document.documentElement.clientWidth || 1;
        const viewportHeight = window.innerHeight || document.documentElement.clientHeight || 1;
        const nodeRect = node.getBoundingClientRect();
        if (nodeRect.width >= viewportWidth * 0.8 && nodeRect.height >= viewportHeight * 0.8) return node;
        let current = node;
        for (let depth = 0; depth < 4; depth += 1) {
          const parent = current.parentElement;
          if (!parent || parent === document.body || parent === document.documentElement) break;
          const protectedContent = parent.querySelector("[data-message-author-role], article, input, textarea, [contenteditable='true'], [role='textbox']");
          const compactSurface = textOf(parent).length <= 800 && !protectedContent;
          const rect = parent.getBoundingClientRect();
          const position = window.getComputedStyle(parent).position;
          const coversViewport = rect.width >= viewportWidth * 0.8 && rect.height >= viewportHeight * 0.8;
          const portalLike = parent.matches("[data-radix-portal], [data-portal], [class*='portal' i]") || Boolean(parent.querySelector("[data-radix-dialog-overlay], [data-slot='dialog-overlay'], [class*='backdrop' i], [class*='overlay' i]"));
          if (compactSurface && (portalLike || (coversViewport && (position === "fixed" || position === "absolute")))) return parent;
          current = parent;
        }
        return node;
      };
      if (!document.documentElement) return 0;
      let style = document.getElementById(STYLE_ID);
      if (!style) {
        style = document.createElement("style");
        style.id = STYLE_ID;
        style.textContent = `[${HIDDEN_ATTR}="true"] { display: none !important; visibility: hidden !important; pointer-events: none !important; }`;
        document.documentElement.appendChild(style);
      }
      const scan = () => {
        let hiddenCount = 0;
        for (const node of document.body?.querySelectorAll(quotaSurfaceSelector) || []) {
          if (!node.hasAttribute(HIDDEN_ATTR) && shouldHide(node)) {
            findHideTarget(node).setAttribute(HIDDEN_ATTR, "true");
            hiddenCount += 1;
          }
        }
        return hiddenCount;
      };
      if (!state.observer) {
        state.observer = new MutationObserver((records) => {
          if (!mutationsAffect(records, quotaSurfaceSelector)) return;
          if (!state.timer) state.timer = window.setTimeout(() => { state.timer = 0; scan(); }, 80);
        });
        state.observer.observe(document.documentElement, { childList: true, subtree: true, characterData: true });
      }
      return scan();
    };
    const cleanupGuestUsage = () => {
      const HIDDEN_ATTR = "data-codex-plus-hidden-usage-alert";
      const state = window.__codexPlusUsageAlertGuestState;
      if (state?.timer) window.clearTimeout(state.timer);
      state?.observer?.disconnect();
      delete window.__codexPlusUsageAlertGuestState;
      document.querySelectorAll(`[${HIDDEN_ATTR}="true"]`).forEach((node) => node.removeAttribute(HIDDEN_ATTR));
      document.getElementById("codex-plus-hide-usage-alert-style")?.remove();
    };
    const scanGuests = () => {
      if (disposed) return;
      for (const guest of document.querySelectorAll("webview")) {
        if (typeof guest.executeJavaScript !== "function" || guestPending.has(guest)) continue;
        guestPending.add(guest);
        try {
          Promise.resolve(guest.executeJavaScript(`(${scanGuestUsage.toString()})(${mutationsAffect.toString()})`, true)).catch(() => {}).finally(() => guestPending.delete(guest));
        } catch {
          guestPending.delete(guest);
        }
      }
    };
    const attachGuest = (guest) => {
      if (guestListeners.has(guest)) return;
      const onGuestReady = () => window.setTimeout(scanGuests, 80);
      guest.addEventListener("dom-ready", onGuestReady);
      guest.addEventListener("did-stop-loading", onGuestReady);
      guestListeners.set(guest, onGuestReady);
      onGuestReady();
    };
    const hide = (node) => {
      if (!(node instanceof HTMLElement) || node === document.body || node === document.documentElement) return;
      const target = findHideTarget(node);
      target.setAttribute(HIDDEN_ATTR, "true");
      hidden.add(target);
    };
    const scan = () => {
      timer = 0;
      if (!document.body) return;
      for (const node of document.body.querySelectorAll(quotaSurfaceSelector)) {
        if (!node.hasAttribute(HIDDEN_ATTR) && shouldHide(node)) hide(node);
      }
      for (const guest of document.querySelectorAll("webview")) attachGuest(guest);
    };
    const schedule = () => {
      if (!timer) timer = window.setTimeout(scan, 80);
    };
    document.querySelectorAll(`#${STYLE_ID}`).forEach((node) => node.remove());
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `[${HIDDEN_ATTR}="true"] { display: none !important; visibility: hidden !important; pointer-events: none !important; }`;
    document.documentElement.appendChild(style);
    observer = new MutationObserver((records) => {
      if (mutationsAffect(records, `${quotaSurfaceSelector}, webview`)) schedule();
    });
    observer.observe(document.documentElement, { childList: true, subtree: true, characterData: true });
    scan();

    return () => {
      disposed = true;
      if (timer) window.clearTimeout(timer);
      observer?.disconnect();
      for (const [guest, listener] of guestListeners) {
        guest.removeEventListener("dom-ready", listener);
        guest.removeEventListener("did-stop-loading", listener);
        if (typeof guest.executeJavaScript === "function") guest.executeJavaScript(`(${cleanupGuestUsage.toString()})()`, true).catch(() => {});
      }
      guestListeners.clear();
      for (const node of hidden) node.removeAttribute(HIDDEN_ATTR);
      style.remove();
      hidden.clear();
    };
  },

  /**
   * Refine the composer slash menu by lightly annotating the live DOM.
   *
   * Live DOM shape captured via Electron CDP:
   *   [data-composer-overlay-floating-ui] > slash panel
   *   slash panel [data-list-navigation-item="true"]
   *   slash panel .sticky.top-0          section headers
   */
  "slash-menu-polish"() {
    const STYLE_ID = "codexpp-slash-menu-polish";
    const MENU_ATTR = "data-codexpp-slash-menu";
    const OVERLAY_ATTR = "data-codexpp-slash-overlay";
    const TOPBAR_ATTR = "data-codexpp-slash-topbar";
    const SECTION_ATTR = "data-codexpp-slash-section";
    const SECTION_EMPTY_ATTR = "data-codexpp-slash-section-empty";
    const SECTION_TITLE_ATTR = "data-codexpp-slash-section-title";
    const SECTION_ICON_ATTR = "data-codexpp-slash-section-icon";
    const INPUT_MODE_ATTR = "data-codexpp-slash-input-mode";
    const PROGRAM_SCROLL_ATTR = "data-codexpp-slash-programmatic-scroll";
    const HOVER_SUPPRESS_ATTR = "data-codexpp-slash-hover-suppressed";
    const OVERLAY_NOISE_ATTR = "data-codexpp-slash-overlay-noise";
    const FAVORITES_GROUP_ATTR = "data-codexpp-slash-favorites";
    const FAVORITE_KEY_ATTR = "data-codexpp-slash-favorite-key";
    const FAVORITE_CLONE_ATTR = "data-codexpp-slash-favorite-clone";
    const FAVORITE_SOURCE_SECTION_ATTR = "data-codexpp-slash-favorite-source-section";
    const FAVORITE_DUPLICATE_HIDDEN_ATTR =
      "data-codexpp-slash-favorite-duplicate-hidden";
    const FAVORITES_STORAGE_KEY = "codexpp.slashMenuFavorites.v1";
    const FAVORITE_METADATA_STORAGE_KEY = "codexpp.slashMenuFavoriteMetadata.v1";
    const FAVORITE_ACTIVATION_TIMEOUT = 750;
    const FAVORITE_BUTTON_CLASS = "codexpp-slash-favorite-button";
    const SKILL_COPY_CLASS = "codexpp-slash-skill-copy";
    const DESCRIPTION_SELECTOR = 'span[class*="text-token-description-foreground"], span[class*="text-codex-description"]';
    document.getElementById(STYLE_ID)?.remove();

    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      [data-composer-overlay-floating-ui="true"] {
        isolation: isolate;
      }

      [data-composer-overlay-floating-ui="true"][${OVERLAY_ATTR}="true"]
        > :not([${MENU_ATTR}="true"]) {
        display: none !important;
      }

      [data-composer-overlay-floating-ui="true"]
        > [${OVERLAY_NOISE_ATTR}="true"] {
        display: none !important;
      }

      [data-composer-overlay-floating-ui="true"]
        [data-codexpp="nav-group"],
      [data-composer-overlay-floating-ui="true"]
        [data-codexpp="pages-group"],
      [data-composer-overlay-floating-ui="true"]
        [data-codexpp="nav-config"],
      [data-composer-overlay-floating-ui="true"]
        [data-codexpp="nav-tweaks"],
      [data-composer-overlay-floating-ui="true"]
        [data-codexpp^="nav-page-"] {
        display: none !important;
        height: 0 !important;
        min-height: 0 !important;
        margin: 0 !important;
        padding: 0 !important;
        border: 0 !important;
        overflow: hidden !important;
        pointer-events: none !important;
      }

      [class*="[container-name:home-main-content]"]
        [data-codexpp="nav-group"],
      [class*="[container-name:home-main-content]"]
        [data-codexpp="pages-group"],
      [class*="[container-name:home-main-content]"]
        [data-codexpp="nav-config"],
      [class*="[container-name:home-main-content]"]
        [data-codexpp="nav-tweaks"],
      [class*="[container-name:home-main-content]"]
        [data-codexpp^="nav-tweak"],
      [class*="[container-name:home-main-content]"]
        [data-codexpp^="nav-page-"] {
        display: none !important;
        height: 0 !important;
        min-height: 0 !important;
        margin: 0 !important;
        padding: 0 !important;
        border: 0 !important;
        overflow: hidden !important;
        pointer-events: none !important;
      }

      [data-composer-overlay-floating-ui="true"]
        > [${MENU_ATTR}="true"] {
        width: min(100%, calc(100vw - 1rem)) !important;
        max-width: calc(100vw - 1rem) !important;
        border-color: color-mix(in srgb, currentColor 13%, transparent) !important;
        background-color: var(--color-token-dropdown-background) !important;
        background-color: color-mix(
          in srgb,
          var(--color-token-dropdown-background) 94%,
          var(--color-token-main-surface-primary) 6%
        ) !important;
        box-shadow:
          0 18px 48px rgb(0 0 0 / 0.28),
          0 1px 0 rgb(255 255 255 / 0.06) inset !important;
        padding: 0.375rem !important;
        backdrop-filter: blur(16px) saturate(130%) !important;
        overflow-x: hidden !important;
      }

      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"]
        .vertical-scroll-fade-mask {
        gap: 0.125rem !important;
        overflow-x: hidden !important;
        overscroll-behavior-x: none !important;
        padding-top: 0.5rem !important;
      }

      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"]
        .vertical-scroll-fade-mask
        > div:not([${TOPBAR_ATTR}]) {
        display: flex !important;
        flex: 0 0 auto !important;
        flex-direction: column !important;
        height: auto !important;
        min-width: 0 !important;
        max-width: 100% !important;
        overflow-x: hidden !important;
        overflow-y: visible !important;
      }

      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"]
        .vertical-scroll-fade-mask
        > div[${SECTION_ATTR}]:not(:first-child) {
        border-top: 1px solid color-mix(in srgb, currentColor 14%, transparent) !important;
        margin-top: 0.25rem !important;
        padding-top: 0.25rem !important;
      }

      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"]
        .vertical-scroll-fade-mask
        > div[${SECTION_EMPTY_ATTR}="true"] {
        display: none !important;
        margin: 0 !important;
        padding: 0 !important;
        border: 0 !important;
      }

      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"]
        [${TOPBAR_ATTR}="true"] {
        display: flex !important;
        flex: none !important;
        min-width: 0 !important;
        align-items: center !important;
        justify-content: space-between !important;
        gap: 0.75rem !important;
        margin: -0.375rem -0.375rem 0 !important;
        border-bottom: 1px solid color-mix(in srgb, currentColor 10%, transparent) !important;
        background-color: var(--color-token-dropdown-background) !important;
        background-image: linear-gradient(
          to bottom,
          color-mix(in srgb, var(--color-token-dropdown-background) 98%, transparent),
          color-mix(in srgb, var(--color-token-dropdown-background) 90%, transparent)
        ) !important;
        padding: 0.375rem 0.5rem 0.375rem 0.625rem !important;
        color: var(--color-token-text-primary) !important;
        backdrop-filter: blur(16px) saturate(130%) !important;
      }

      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"]
        [${SECTION_TITLE_ATTR}] {
        min-width: 0 !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
        white-space: nowrap !important;
        font-size: 0.75rem !important;
        font-weight: 600 !important;
        letter-spacing: 0 !important;
        line-height: 1rem !important;
        text-transform: none !important;
      }

      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"]
        [${SECTION_TITLE_ATTR}][data-changing="true"] {
        animation: codexpp-slash-title-change 180ms ease !important;
      }

      @keyframes codexpp-slash-title-change {
        0% {
          opacity: 0;
          transform: translateY(0.25rem);
        }
        100% {
          opacity: 1;
          transform: translateY(0);
        }
      }

      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"]
        .codexpp-slash-section-icons {
        display: flex !important;
        flex: none !important;
        align-items: center !important;
        gap: 0.125rem !important;
      }

      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"]
        [${SECTION_ICON_ATTR}] {
        display: inline-flex !important;
        position: relative !important;
        width: 1.5rem !important;
        height: 1.5rem !important;
        flex: none !important;
        align-items: center !important;
        justify-content: center !important;
        border: 0 !important;
        border-radius: 999px !important;
        background: transparent !important;
        color: var(--color-token-text-secondary) !important;
        font-weight: 800 !important;
        opacity: 0.78 !important;
        overflow: hidden !important;
        transition:
          color 140ms ease,
          opacity 140ms ease,
          transform 140ms ease !important;
      }

      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"]
        [${SECTION_ICON_ATTR}]::before {
        content: "" !important;
        position: absolute !important;
        inset: 0 !important;
        border-radius: inherit !important;
        background: var(--codexpp-section-color, var(--color-token-text-primary)) !important;
        box-shadow: 0 0 0 1px color-mix(in srgb, #fff 24%, transparent) inset !important;
        opacity: 0 !important;
        transform: scale(0.62) !important;
        transition:
          opacity 160ms ease,
          transform 180ms cubic-bezier(0.2, 0.8, 0.2, 1) !important;
      }

      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"]
        [${SECTION_ICON_ATTR}][data-active="true"] {
        color: #fff !important;
        font-weight: 900 !important;
        opacity: 1 !important;
      }

      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"]
        [${SECTION_ICON_ATTR}][data-active="true"]::before {
        opacity: 1 !important;
        transform: scale(1) !important;
      }

      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"]
        [${SECTION_ICON_ATTR}]:hover:not([data-active="true"]) {
        background: color-mix(in srgb, currentColor 8%, transparent) !important;
        opacity: 1 !important;
      }

      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"]
        [${SECTION_ICON_ATTR}][data-active="true"]:hover {
        color: #fff !important;
      }

      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"]
        [${SECTION_ICON_ATTR}]
        svg {
        position: relative !important;
        z-index: 1 !important;
        width: 0.9375rem !important;
        height: 0.9375rem !important;
      }

      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"]
        [${SECTION_ICON_ATTR}][data-active="true"]
        svg path {
        stroke-width: 1.8 !important;
      }

      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"]
        [data-list-navigation-item="true"][${FAVORITE_DUPLICATE_HIDDEN_ATTR}="true"] {
        display: none !important;
      }

      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"]
        [data-list-navigation-item="true"] {
        box-sizing: border-box !important;
        position: relative !important;
        width: 100% !important;
        min-height: 1.75rem !important;
        height: 1.75rem !important;
        padding: 0 0.625rem !important;
        color: var(--color-token-text-primary) !important;
        opacity: 0.9 !important;
        max-width: 100% !important;
        min-width: 0 !important;
        overflow-x: hidden !important;
        transition:
          background-color 120ms ease,
          color 120ms ease,
          opacity 120ms ease !important;
      }

      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"]
        [data-list-navigation-item="true"]
        > div {
        min-height: 1.25rem !important;
        gap: 0.625rem !important;
        min-width: 0 !important;
        max-width: 100% !important;
        overflow-x: hidden !important;
      }

      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"]
        [data-list-navigation-item="true"]
        svg {
        width: 1rem !important;
        height: 1rem !important;
        color: var(--color-token-description-foreground) !important;
      }

      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"]
        [data-list-navigation-item="true"]:hover,
      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"]
        [data-list-navigation-item="true"]:focus-visible {
        background-color: color-mix(in srgb, currentColor 7%, transparent) !important;
        opacity: 1 !important;
      }

      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"]
        [data-list-navigation-item="true"][aria-selected="true"] {
        background-color: color-mix(
          in srgb,
          var(--color-token-text-primary, currentColor) 11%,
          transparent
        ) !important;
        color: var(--color-token-text-primary) !important;
        opacity: 1 !important;
      }

      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"]
        [data-list-navigation-item="true"][${FAVORITE_CLONE_ATTR}="true"]:hover,
      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"]
        [data-list-navigation-item="true"][${FAVORITE_CLONE_ATTR}="true"][aria-selected="true"] {
        background-color: color-mix(
          in srgb,
          var(--color-token-text-primary, currentColor) 10%,
          transparent
        ) !important;
        opacity: 1 !important;
      }

      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"]
        [data-list-navigation-item="true"][aria-selected="true"]
        svg {
        color: var(--color-token-text-primary) !important;
      }

      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"][${INPUT_MODE_ATTR}="keyboard"]
        [data-list-navigation-item="true"]:hover:not([aria-selected="true"]) {
        background-color: transparent !important;
        opacity: 0.9 !important;
      }

      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"][${PROGRAM_SCROLL_ATTR}="true"]
        .vertical-scroll-fade-mask
        [data-list-navigation-item="true"],
      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"][${HOVER_SUPPRESS_ATTR}="true"]
        .vertical-scroll-fade-mask
        [data-list-navigation-item="true"] {
        pointer-events: none !important;
      }

      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"][${HOVER_SUPPRESS_ATTR}="true"]
        [data-list-navigation-item="true"]:hover:not([aria-selected="true"]),
      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"][${HOVER_SUPPRESS_ATTR}="true"]
        [data-list-navigation-item="true"]:focus-visible:not([aria-selected="true"]) {
        background-color: transparent !important;
        opacity: 0.9 !important;
      }

      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"]
        [data-list-navigation-item="true"]
        div,
      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"]
        [data-list-navigation-item="true"]
        span {
        min-width: 0 !important;
      }

      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"]
        [data-list-navigation-item="true"]
        .text-token-description-foreground,
      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"]
        [data-list-navigation-item="true"]
        span[class*="text-token-description-foreground"] {
        color: var(--color-token-text-secondary) !important;
      }

      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"]
        [data-list-navigation-item="true"]
        span.ml-auto {
        max-width: 40% !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
        white-space: nowrap !important;
        border: 1px solid color-mix(in srgb, currentColor 12%, transparent) !important;
        border-radius: 999px !important;
        padding: 0 0.375rem !important;
        font-size: 0.6875rem !important;
        line-height: 1rem !important;
        color: var(--color-token-text-secondary) !important;
        background-color: color-mix(in srgb, currentColor 5%, transparent) !important;
      }

      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"]
        .${FAVORITE_BUTTON_CLASS} {
        display: inline-flex !important;
        width: 1.25rem !important;
        height: 1.25rem !important;
        flex: 0 0 1.25rem !important;
        align-items: center !important;
        justify-content: center !important;
        border: 0 !important;
        border-radius: 999px !important;
        background: transparent !important;
        color: var(--color-token-text-secondary) !important;
        cursor: pointer !important;
        opacity: 0 !important;
        transform: scale(0.92) !important;
        transition:
          color 120ms ease,
          opacity 120ms ease,
          transform 120ms ease !important;
      }

      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"]
        [data-list-navigation-item="true"]:hover
        .${FAVORITE_BUTTON_CLASS},
      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"]
        [data-list-navigation-item="true"][aria-selected="true"]
        .${FAVORITE_BUTTON_CLASS},
      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"]
        .${FAVORITE_BUTTON_CLASS}[data-favorite="true"] {
        opacity: 1 !important;
        transform: scale(1) !important;
      }

      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"][${HOVER_SUPPRESS_ATTR}="true"]
        [data-list-navigation-item="true"]:hover
        .${FAVORITE_BUTTON_CLASS}:not([data-favorite="true"]) {
        opacity: 0 !important;
        transform: scale(0.92) !important;
      }

      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"]
        .${FAVORITE_BUTTON_CLASS}[data-favorite="true"] {
        color: #f4c95d !important;
      }

      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"]
        .${FAVORITE_BUTTON_CLASS}:hover {
        color: #ffd76a !important;
      }

      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"]
        .${FAVORITE_BUTTON_CLASS}
        svg {
        width: 0.875rem !important;
        height: 0.875rem !important;
        color: currentColor !important;
        stroke-width: 2 !important;
      }

      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"]
        .sticky.top-0 {
        position: static !important;
        height: 0 !important;
        margin: 0 !important;
        overflow: hidden !important;
        padding: 0 !important;
        border: 0 !important;
        opacity: 0 !important;
        pointer-events: none !important;
      }

      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"]
        [data-list-navigation-item="true"][${SECTION_ATTR}="skills"],
      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"]
        [data-list-navigation-item="true"][${FAVORITE_SOURCE_SECTION_ATTR}="skills"] {
        height: auto !important;
        min-height: 2.875rem !important;
        padding-top: 0.3125rem !important;
        padding-bottom: 0.3125rem !important;
      }

      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"]
        [data-list-navigation-item="true"][${SECTION_ATTR}="skills"]
        > div,
      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"]
        [data-list-navigation-item="true"][${FAVORITE_SOURCE_SECTION_ATTR}="skills"]
        > div {
        align-items: center !important;
      }

      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"]
        .${SKILL_COPY_CLASS} {
        display: flex !important;
        min-width: 0 !important;
        flex: 1 1 auto !important;
        flex-direction: column !important;
        gap: 0.0625rem !important;
        overflow: hidden !important;
      }

      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"]
        .${SKILL_COPY_CLASS}
        > div {
        max-width: 100% !important;
        flex: none !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
        white-space: nowrap !important;
        line-height: 1rem !important;
      }

      [data-composer-overlay-floating-ui="true"]
        [${MENU_ATTR}="true"]
        .${SKILL_COPY_CLASS}
        > span {
        max-width: 100% !important;
        flex: none !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
        white-space: nowrap !important;
        color: var(--color-token-text-secondary) !important;
        font-size: 0.75rem !important;
        line-height: 1rem !important;
      }
    `;
    document.head.appendChild(style);

    const sectionCache = new WeakMap();
    const scrollHandlers = new Map();
    const pointerHandlers = new Map();
    const hoverGuardHandlers = new Map();
    const wheelHandlers = new Map();
    const hoverScrollStates = new WeakMap();
    const hoverSuppressStates = new WeakMap();
    const scrollAnimations = new Map();
    const titleTimers = new Map();
    const favoriteActivationTimers = new Set();
    const nativeSlashEntryCache = new WeakMap();
    let nativeSlashEntryGeneration = 0;
    let favoriteActivationInFlight = false;
    let pendingFavoriteActivation = null;
    const HOVER_GUARD_EVENTS = [
      "pointermove",
      "pointerover",
      "pointerenter",
      "mousemove",
      "mouseover",
      "mouseenter",
    ];
    const NAV_NOISE_SELECTOR = [
      '[data-codexpp="nav-group"]',
      '[data-codexpp="pages-group"]',
      '[data-codexpp="nav-config"]',
      '[data-codexpp="nav-tweaks"]',
      '[data-codexpp^="nav-tweak"]',
      '[data-codexpp^="nav-page-"]',
    ].join(", ");
    const OBSERVER_OPTIONS = {
      characterData: true,
      childList: true,
      subtree: true,
    };
    let scanFrame = 0;
    let scanTimer = 0;
    let homePruneFrame = 0;
    let hardPruneTimer = 0;
    let disposed = false;
    let observer = null;
    let documentHoverGuard = null;
    let slashRowScrollAllowedUntil = 0;
    const nativeScrollIntoView = Element.prototype.scrollIntoView;

    const setFavoriteActivationTimer = (callback, delay) => {
      let timer;
      timer = window.setTimeout(() => {
        favoriteActivationTimers.delete(timer);
        callback();
      }, delay);
      favoriteActivationTimers.add(timer);
      return timer;
    };

    const clearFavoriteActivationTimer = (timer) => {
      if (timer === undefined || timer === null) return;
      window.clearTimeout(timer);
      favoriteActivationTimers.delete(timer);
    };

    const normText = (node) =>
      String(node?.textContent || "").replace(/\s+/g, " ").trim();

    const isOverlayNoise = (node) => {
      if (node instanceof HTMLElement) {
        const codexpp = node.getAttribute("data-codexpp") || "";
        if (
          codexpp === "nav-group" ||
          codexpp === "pages-group" ||
          codexpp.startsWith("nav-page-") ||
          codexpp === "nav-config" ||
          codexpp === "nav-tweaks"
        ) {
          return true;
        }
      }
      const text = normText(node);
      return (
        /^Codex\+\+\b/.test(text) ||
        /^Tweaks\b/.test(text) ||
        /\bTweak Store\b/.test(text) ||
        /Better TerminalKeyboard ShortcutsDatabase Explorer/.test(text)
      );
    };

    const stopHoverSelectionEvent = (menu, event) => {
      if (!(menu instanceof HTMLElement)) return;
      trackPointerPosition(menu, event);
      if (shouldBlockSuppressedHover(menu, event)) {
        event.stopPropagation();
        event.stopImmediatePropagation?.();
        return;
      }
      const row = event.target instanceof Element
        ? event.target.closest('[data-list-navigation-item="true"]')
        : null;
      if (row instanceof HTMLElement && menu.contains(row)) freezeHoverScroll(menu);
      event.stopPropagation();
      event.stopImmediatePropagation?.();
    };

    const installDocumentHoverGuard = () => {
      if (documentHoverGuard) return;
      documentHoverGuard = (event) => {
        const target = event.target;
        if (!(target instanceof Element)) return;
        stopHoverSelectionEvent(target.closest(`[${MENU_ATTR}="true"]`), event);
      };
      HOVER_GUARD_EVENTS.forEach((type) =>
        window.addEventListener(type, documentHoverGuard, true),
      );
      HOVER_GUARD_EVENTS.forEach((type) =>
        document.addEventListener(type, documentHoverGuard, true),
      );
    };

    const allowSlashRowScrollIntoView = (duration = 220) => {
      slashRowScrollAllowedUntil = Math.max(
        slashRowScrollAllowedUntil,
        performance.now() + duration,
      );
    };

    const isSlashMenuRow = (node) =>
      node instanceof HTMLElement &&
      node.matches('[data-list-navigation-item="true"]') &&
      !!node.closest(`[${MENU_ATTR}="true"]`);

    const hoverSuppressStateFor = (menu) => {
      let state = hoverSuppressStates.get(menu);
      if (!state) {
        state = {
          active: false,
          pointerX: null,
          pointerY: null,
          releaseAfter: 0,
        };
        hoverSuppressStates.set(menu, state);
      }
      return state;
    };

    const eventPointerPosition = (event) => {
      if (!event || typeof event.clientX !== "number" || typeof event.clientY !== "number") {
        return null;
      }
      return { x: event.clientX, y: event.clientY };
    };

    const trackPointerPosition = (menu, event) => {
      const point = eventPointerPosition(event);
      if (!point) return;
      const state = hoverSuppressStateFor(menu);
      if (!state.active) {
        state.pointerX = point.x;
        state.pointerY = point.y;
      }
    };

    const clearHoverSelection = (menu) => {
      const state = hoverSuppressStateFor(menu);
      const pointerTarget =
        typeof state.pointerX === "number" && typeof state.pointerY === "number"
          ? document.elementFromPoint(state.pointerX, state.pointerY)
          : null;
      const rows = new Set(
        Array.from(menu.querySelectorAll('[data-list-navigation-item="true"]:hover')),
      );
      const pointerRow = pointerTarget?.closest?.('[data-list-navigation-item="true"]');
      if (pointerRow instanceof HTMLElement && menu.contains(pointerRow)) {
        rows.add(pointerRow);
      }
      menu
        .querySelectorAll('[data-list-navigation-item="true"][aria-selected="true"]')
        .forEach((row) => {
          if (!(row instanceof HTMLElement)) return;
          rows.add(row);
          const rect = row.getBoundingClientRect();
          if (
            typeof state.pointerX === "number" &&
            typeof state.pointerY === "number" &&
            state.pointerX >= rect.left &&
            state.pointerX <= rect.right &&
            state.pointerY >= rect.top &&
            state.pointerY <= rect.bottom
          ) {
            rows.add(row);
          }
        });
      rows.forEach((row) => {
        if (!(row instanceof HTMLElement)) return;
        row.setAttribute("aria-selected", "false");
        row.blur();
      });
    };

    const suppressHoverUntilPointerMoves = (menu, duration = 900) => {
      if (!(menu instanceof HTMLElement)) return;
      const state = hoverSuppressStateFor(menu);
      state.active = true;
      state.releaseAfter = performance.now() + duration;
      menu.setAttribute(HOVER_SUPPRESS_ATTR, "true");
      clearHoverSelection(menu);
      [0, 80, 240].forEach((delay) => {
        window.setTimeout(() => {
          if (menu.hasAttribute(HOVER_SUPPRESS_ATTR)) clearHoverSelection(menu);
        }, delay);
      });
    };

    const clearHoverSuppression = (menu) => {
      if (!(menu instanceof HTMLElement)) return;
      const state = hoverSuppressStateFor(menu);
      state.active = false;
      state.releaseAfter = 0;
      menu.removeAttribute(HOVER_SUPPRESS_ATTR);
      if (!menu.hasAttribute(PROGRAM_SCROLL_ATTR)) {
        menu.setAttribute(INPUT_MODE_ATTR, "pointer");
      }
    };

    const shouldBlockSuppressedHover = (menu, event) => {
      const state = hoverSuppressStateFor(menu);
      if (!state.active) return false;
      const point = eventPointerPosition(event);
      const now = performance.now();
      const scroller = menu.querySelector(".vertical-scroll-fade-mask");
      const programmatic =
        menu.hasAttribute(PROGRAM_SCROLL_ATTR) ||
        (scroller instanceof HTMLElement &&
          typeof hoverScrollStateFor(scroller).programmaticTarget === "number" &&
          now < hoverScrollStateFor(scroller).programmaticUntil);

      if (!point) return true;
      if (state.pointerX === null || state.pointerY === null) {
        if (!programmatic && now >= state.releaseAfter - 450) {
          clearHoverSuppression(menu);
          state.pointerX = point.x;
          state.pointerY = point.y;
          return false;
        }
        state.pointerX = point.x;
        state.pointerY = point.y;
        return true;
      }
      const moved = Math.hypot(point.x - state.pointerX, point.y - state.pointerY);
      if (moved >= 5 && !programmatic && now >= state.releaseAfter - 450) {
        clearHoverSuppression(menu);
        state.pointerX = point.x;
        state.pointerY = point.y;
        return false;
      }
      return true;
    };

    const hoverScrollStateFor = (scroller) => {
      let state = hoverScrollStates.get(scroller);
      if (!state) {
        state = {
          freezeTop: scroller.scrollTop,
          freezeUntil: 0,
          lastTop: scroller.scrollTop,
          programmaticTarget: null,
          programmaticUntil: 0,
          restoreFrame: 0,
        };
        hoverScrollStates.set(scroller, state);
      }
      return state;
    };

    const enforceHoverScrollFreeze = (scroller) => {
      const state = hoverScrollStateFor(scroller);
      const now = performance.now();
      const currentTop = scroller.scrollTop;
      const programmaticActive =
        typeof state.programmaticTarget === "number" && now < state.programmaticUntil;
      const programmaticDown = programmaticActive && state.programmaticTarget >= state.lastTop;

      if (now <= state.freezeUntil && (!programmaticActive || programmaticDown)) {
        if (currentTop < state.freezeTop - 1) {
          scroller.scrollTop = state.freezeTop;
          state.lastTop = state.freezeTop;
          return true;
        }
        state.freezeTop = Math.max(state.freezeTop, currentTop);
      }

      state.lastTop = scroller.scrollTop;
      return false;
    };

    const requestHoverScrollFreezeFrame = (scroller) => {
      const state = hoverScrollStateFor(scroller);
      if (state.restoreFrame) return;
      const tick = () => {
        state.restoreFrame = 0;
        if (disposed || !scroller.isConnected) return;
        enforceHoverScrollFreeze(scroller);
        if (performance.now() <= state.freezeUntil) {
          state.restoreFrame = requestAnimationFrame(tick);
        }
      };
      state.restoreFrame = requestAnimationFrame(tick);
    };

    const freezeHoverScroll = (menu) => {
      const scroller = menu.querySelector(".vertical-scroll-fade-mask");
      if (!(scroller instanceof HTMLElement)) return;
      const state = hoverScrollStateFor(scroller);
      const now = performance.now();
      if (
        typeof state.programmaticTarget === "number" &&
        now < state.programmaticUntil &&
        state.programmaticTarget < scroller.scrollTop - 1
      ) {
        state.freezeUntil = 0;
        state.freezeTop = scroller.scrollTop;
        state.lastTop = scroller.scrollTop;
        return;
      }
      state.freezeTop = scroller.scrollTop;
      state.lastTop = scroller.scrollTop;
      state.freezeUntil = now + 450;
      requestHoverScrollFreezeFrame(scroller);
    };

    const clearHoverScrollFreeze = (scroller) => {
      const state = hoverScrollStateFor(scroller);
      state.freezeUntil = 0;
      state.freezeTop = scroller.scrollTop;
      state.lastTop = scroller.scrollTop;
    };

    const allowProgrammaticScroll = (scroller, targetTop, duration = 900) => {
      const state = hoverScrollStateFor(scroller);
      if (targetTop < scroller.scrollTop - 1) {
        state.freezeUntil = 0;
        state.freezeTop = targetTop;
      }
      state.programmaticTarget = targetTop;
      state.programmaticUntil = performance.now() + duration;
    };

    const patchedScrollIntoView = function (...args) {
      if (isSlashMenuRow(this) && performance.now() > slashRowScrollAllowedUntil) {
        return;
      }
      return nativeScrollIntoView.apply(this, args);
    };

    const looksLikeSlashPanel = (node) => {
      if (!(node instanceof HTMLElement)) return false;
      if (node.hasAttribute(MENU_ATTR)) return true;
      if (/^No commands$/i.test(normText(node))) return true;
      const scroller = node.querySelector(".vertical-scroll-fade-mask");
      return (
        scroller instanceof HTMLElement &&
        node.querySelector('[data-list-navigation-item="true"]')
      );
    };

    const isOverlaySlashActive = (overlay) =>
      isSlashQueryActive() ||
      Array.from(overlay.children).some((child) => looksLikeSlashPanel(child));

    const markOverlayNoise = (overlay) => {
      const active = isOverlaySlashActive(overlay);
      Array.from(overlay.children).forEach((child) => {
        if (!(child instanceof HTMLElement)) return;
        if (active && !looksLikeSlashPanel(child) && isOverlayNoise(child)) {
          child.setAttribute(OVERLAY_NOISE_ATTR, "true");
        } else {
          child.removeAttribute(OVERLAY_NOISE_ATTR);
        }
      });
    };

    const pruneOverlayNoise = (overlay) => {
      if (!isOverlaySlashActive(overlay)) return;
      Array.from(overlay.children).forEach((child) => {
        if (!(child instanceof HTMLElement)) return;
        if (looksLikeSlashPanel(child) || !isOverlayNoise(child)) return;
        child.remove();
      });
    };

    const pruneMenuNoise = (menu) => {
      menu.querySelectorAll(NAV_NOISE_SELECTOR).forEach((node) => node.remove());
    };

    const pruneHomeContentNoise = () => {
      document
        .querySelectorAll(
          [
            '[class*="[container-name:home-main-content]"] [data-codexpp="nav-group"]',
            '[class*="[container-name:home-main-content]"] [data-codexpp="pages-group"]',
            '[class*="[container-name:home-main-content]"] [data-codexpp="nav-config"]',
            '[class*="[container-name:home-main-content]"] [data-codexpp="nav-tweaks"]',
            '[class*="[container-name:home-main-content]"] [data-codexpp^="nav-tweak"]',
            '[class*="[container-name:home-main-content]"] [data-codexpp^="nav-page-"]',
          ].join(", "),
        )
        .forEach((node) => node.remove());
    };

    const shouldPruneHomeContentNoise = () =>
      isSlashQueryActive() ||
      !!document.querySelector(
        '[data-composer-overlay-floating-ui="true"], [data-codexpp-slash-menu="true"]',
      );

    const scheduleHomeContentPrune = () => {
      if (homePruneFrame) return;
      homePruneFrame = requestAnimationFrame(() => {
        homePruneFrame = 0;
        if (shouldPruneHomeContentNoise()) pruneHomeContentNoise();
      });
    };

    const hardPruneNoise = () => {
      try {
        pruneHomeContentNoise();
        document
          .querySelectorAll(`[${MENU_ATTR}="true"]`)
          .forEach((menu) => {
            if (menu instanceof HTMLElement) pruneMenuNoise(menu);
          });
      } catch {
        // Ignore transient DOM shapes while Codex is replacing the slash panel.
      }
    };

    const scheduleHardPruneNoise = () => {
      if (hardPruneTimer || disposed) return;
      hardPruneTimer = window.setTimeout(() => {
        hardPruneTimer = 0;
        if (disposed || !shouldPruneHomeContentNoise()) return;
        observer?.disconnect();
        hardPruneNoise();
        requestAnimationFrame(() => {
          if (!disposed) {
            observer?.observe(document.body, OBSERVER_OPTIONS);
            scheduleScan();
          }
        });
      }, 60);
    };

    const sectionKey = (title) => {
      const value = String(title || "General").replace(/\s+/g, " ").trim();
      if (value === "技能") return "skills";
      if (value === "常用") return "general";
      if (value === "收藏") return "favorites";
      if (value === "命令") return "commands";
      return value.replace(/\s+/g, "-").replace(/[^a-z0-9\p{L}-]/giu, "").toLowerCase() || "general";
    };

    const displaySectionTitle = (title) => {
      if (!isUiChinese()) return ({ "常用": "General", "收藏": "Favorites", "命令": "Commands", "技能": "Skills" })[title] ?? title;
      return title === "General" ? "常用" : title === "Favorites" ? "收藏" : title === "commands" ? "命令" : title;
    };

    const nativeSlashEntry = (row, refresh = false) => {
      const cached = nativeSlashEntryCache.get(row);
      if (!refresh && cached?.generation === nativeSlashEntryGeneration) return cached.entry;
      let itemIndex = null;
      let itemKey = null;
      let sections = null;
      const fiberKey = Object.getOwnPropertyNames(row).find((key) => key.startsWith("__reactFiber$"));
      for (let fiber = fiberKey ? row[fiberKey] : null, depth = 0; fiber && depth < 16; depth += 1, fiber = fiber.return) {
        if (!itemKey && typeof fiber.key === "string") itemKey = fiber.key;
        for (const props of [fiber.memoizedProps, fiber.pendingProps]) {
          if (itemIndex === null && Number.isInteger(props?.itemIndex)) itemIndex = props.itemIndex;
          if (!sections && Array.isArray(props?.sections)) sections = props.sections;
        }
        if (itemIndex !== null && sections) break;
      }
      if ((!itemKey && itemIndex === null) || !sections) {
        nativeSlashEntryCache.set(row, {generation: nativeSlashEntryGeneration, entry: null});
        return null;
      }
      const sectionId = row.closest("[data-mention-section-id]")?.getAttribute("data-mention-section-id");
      const items = sections.flatMap((section) => (section.items || []).map((item) => ({section, item})));
      const entry = (itemKey && items.find(({item}) => item.key === itemKey)) || items[itemIndex];
      const section = entry?.section || sections.find((value) => value.id === sectionId) || sections[0];
      const item = entry?.item;
      if (!item) {
        nativeSlashEntryCache.set(row, {generation: nativeSlashEntryGeneration, entry: null});
        return null;
      }
      const content = item.content?.props || {};
      const label = String(content.title || content.item?.title || item.title || "").trim();
      const descriptionNode = row.querySelector(DESCRIPTION_SELECTOR);
      const result = {
        section: String(section.title || section.id || "General"),
        label,
        description: String(content.description || content.item?.description || item.description || favoriteText(descriptionNode) || "").trim(),
        query: String(content.query || label).trim(),
      };
      nativeSlashEntryCache.set(row, {generation: nativeSlashEntryGeneration, entry: result});
      return result;
    };

    const sectionColor = (key, index) => {
      const known = {
        favorites: "#f4c95d",
        general: "#8ab4ff",
        skills: "#7dd3a8",
        mcp: "#f0b86a",
        tools: "#c4a7ff",
      };
      return known[key] || ["#8ab4ff", "#7dd3a8", "#f0b86a", "#c4a7ff"][index % 4];
    };

    const sectionIconSvg = (key) => {
      if (key === "favorites") {
        return (
          '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true">' +
          '<path d="m10 2.75 2.14 4.35 4.8.7-3.47 3.38.82 4.77L10 13.7l-4.29 2.25.82-4.77L3.06 7.8l4.8-.7L10 2.75Z" fill="currentColor"/>' +
          "</svg>"
        );
      }
      if (key === "skills") {
        return (
          '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true">' +
          '<path d="M10 2.25 16.5 6v8L10 17.75 3.5 14V6L10 2.25Zm0 1.5L5.1 6.58 10 9.42l4.9-2.84L10 3.75Zm-5.2 4v5.5l4.55 2.62v-5.5L4.8 7.75Zm10.4 0-4.55 2.62v5.5l4.55-2.62v-5.5Z" fill="currentColor"/>' +
          "</svg>"
        );
      }
      return (
        '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true">' +
        '<path d="M4.25 5.25h11.5M4.25 10h11.5M4.25 14.75h11.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>' +
        "</svg>"
      );
    };

    const starIconSvg = (filled) =>
      filled
        ? '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="m10 2.75 2.14 4.35 4.8.7-3.47 3.38.82 4.77L10 13.7l-4.29 2.25.82-4.77L3.06 7.8l4.8-.7L10 2.75Z" fill="currentColor"/></svg>'
        : '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="m10 3.5 1.85 3.75 4.14.6-3 2.92.71 4.12L10 12.94l-3.7 1.95.71-4.12-3-2.92 4.14-.6L10 3.5Z" stroke="currentColor" stroke-linejoin="round"/></svg>';

    const readFavorites = () => {
      try {
        const raw = window.localStorage?.getItem(FAVORITES_STORAGE_KEY);
        const values = JSON.parse(raw || "[]");
        return new Set(Array.isArray(values) ? values.filter(Boolean) : []);
      } catch {
        return new Set();
      }
    };

    const writeFavorites = (favorites) => {
      try {
        window.localStorage?.setItem(
          FAVORITES_STORAGE_KEY,
          JSON.stringify(Array.from(favorites).sort()),
        );
      } catch {
        // Ignore storage failures; the row controls still update for this render.
      }
    };

    const readFavoriteMetadata = () => {
      try {
        const values = JSON.parse(window.localStorage?.getItem(FAVORITE_METADATA_STORAGE_KEY) || "[]");
        return new Map(
          Array.isArray(values)
            ? values.filter((value) =>
                value && typeof value.key === "string" && value.value &&
                typeof value.value.label === "string",
              ).map(({ key, value }) => [key, value])
            : [],
        );
      } catch {
        return new Map();
      }
    };

    const writeFavoriteMetadata = (metadata) => {
      try {
        window.localStorage?.setItem(
          FAVORITE_METADATA_STORAGE_KEY,
          JSON.stringify(Array.from(metadata, ([key, value]) => ({ key, value }))),
        );
      } catch {
        // Ignore storage failures; the row controls still update for this render.
      }
    };

    const favoriteText = (node) => {
      if (!(node instanceof HTMLElement)) return "";
      const copy = node.cloneNode(true);
      copy.querySelectorAll(`svg, style, script, .ml-auto, .ms-auto, [class*="ms-auto"], .${FAVORITE_BUTTON_CLASS}`).forEach((child) => child.remove());
      return normText(copy);
    };

    const favoriteRowLabel = (row) => {
      const native = nativeSlashEntry(row);
      if (native?.label) return native.label;
      const descriptionNode = row.querySelector(DESCRIPTION_SELECTOR);
      const titleNode =
        row.querySelector(`.${SKILL_COPY_CLASS} > div`) ||
        Array.from(row.querySelectorAll(".truncate")).find((node) =>
          node instanceof HTMLElement && !node.matches(DESCRIPTION_SELECTOR) && !node.closest('.ms-auto, [class*="ms-auto"]'),
        );
      return (
        row.getAttribute("data-value") ||
        row.getAttribute("aria-label") ||
        row.getAttribute("title") ||
        favoriteText(titleNode) ||
        favoriteText(row).replace(favoriteText(descriptionNode), "").trim()
      );
    };

    const favoriteRowSnapshot = (row) => {
      const native = nativeSlashEntry(row);
      const descriptionNode = row.querySelector(DESCRIPTION_SELECTOR);
      const description = native?.description || favoriteText(descriptionNode);
      const label = native?.label || favoriteRowLabel(row);
      const group = row.parentElement?.closest(`[${SECTION_ATTR}]`);
      const section =
        native?.section ||
        normText(group?.querySelector(":scope > .sticky.top-0")) ||
        group?.getAttribute(SECTION_ATTR) ||
        row.getAttribute(SECTION_ATTR) ||
        "General";
      return {
        label: label.slice(0, 180),
        description: description.slice(0, 240),
        section: section.slice(0, 100),
        query: String(native?.query || row.getAttribute("data-value") || label).replace(/\s+/g, " ").trim().slice(0, 180),
      };
    };

    const compactFavoriteText = (text) => String(text || "").replace(/\s+/g, "").toLowerCase();

    const migrateNativeFavoriteKey = (native, favoriteKey, sectionKeys, favorites, metadata, snapshot) => {
      if (!native?.label) return false;
      const identity = compactFavoriteText(`${native.label} ${native.description}`);
      const matches = Array.from(metadata, ([key, value]) => [key, value])
        .filter(([key, value]) => favorites.has(key) && key !== favoriteKey &&
          sectionKeys.has(key.split(":", 1)[0]) &&
          compactFavoriteText(`${value.label} ${value.description}`) === identity);
      if (matches.length !== 1) return false;
      const [oldKey] = matches[0];
      favorites.delete(oldKey);
      favorites.add(favoriteKey);
      metadata.delete(oldKey);
      metadata.set(favoriteKey, snapshot);
      return true;
    };

    const rowFavoriteKey = (button, fallbackSectionKey, refreshNative = false, metadata = null) => {
      const native = nativeSlashEntry(button, refreshNative);
      const nativeSection = native?.section || button.closest("[data-mention-section-id]")?.getAttribute("data-mention-section-id");
      const section = nativeSection ? sectionKey(nativeSection) :
        fallbackSectionKey ||
        button.parentElement?.closest(`[${SECTION_ATTR}]`)?.getAttribute(SECTION_ATTR) ||
        button.getAttribute(SECTION_ATTR) ||
        "general";
      const text = (native?.label || favoriteRowLabel(button))
        .replace(/\s+/g, " ")
        .trim()
        .toLowerCase();
      if (!text) return "";
      if (!native && metadata?.size) {
        const rowIdentity = compactFavoriteText(favoriteText(button));
        const matches = Array.from(metadata, ([key, snapshot]) => [key, snapshot])
          .filter(([key, snapshot]) => key.startsWith(`${section}:`) &&
            compactFavoriteText(`${snapshot.label} ${snapshot.description}`) === rowIdentity);
        if (matches.length === 1) return matches[0][0];
      }
      return `${section}:${text}`;
    };

    const legacyRowFavoriteKeys = (button) => {
      const group = button.parentElement?.closest(`[${SECTION_ATTR}]`);
      const heading = normText(group?.querySelector(":scope > .sticky.top-0"));
      const section = String(heading || (group?.hasAttribute("data-mention-section-id")
        ? "General"
        : group?.getAttribute(SECTION_ATTR)) || "General")
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9-]/gi, "")
        .toLowerCase() || "general";
      const texts = new Set([
        normText(button),
        favoriteText(button),
      ].map((text) => text.replace(/\s+/g, " ").trim().toLowerCase()).filter(Boolean));
      return Array.from(texts, (text) => `${section}:${text}`);
    };

    const isSlashSearchActive = () =>
      Array.from(document.querySelectorAll('.ProseMirror[contenteditable="true"]')).some(
        (editor) => {
          if (!(editor instanceof HTMLElement)) return false;
          const text = normText(editor);
          return text.startsWith("/") && text.length > 1;
        },
      );

    const slashSearchQuery = () => {
      const editor = Array.from(document.querySelectorAll('.ProseMirror[contenteditable="true"]'))
        .find((candidate) => candidate instanceof HTMLElement && normText(candidate).startsWith("/"));
      return editor ? normText(editor).slice(1).trim().toLowerCase() : "";
    };

    const favoriteMatchesSearch = (snapshot, sourceRow, query) =>
      !query ||
      (sourceRow instanceof HTMLElement && sourceRow.offsetParent !== null) ||
      String(snapshot?.query || snapshot?.label || "").toLowerCase().includes(query);

    const refreshFavoriteViews = () => {
      document
        .querySelectorAll(`[${MENU_ATTR}="true"] .vertical-scroll-fade-mask`)
        .forEach((scroller) => {
          if (!(scroller instanceof HTMLElement)) return;
          syncFavoriteControls(scroller);
          syncFavoritesSection(scroller);
          const sections = groupSections(scroller);
          const topbar = scroller.previousElementSibling;
          if (topbar instanceof HTMLElement) renderTopbarIcons(topbar, sections);
          updateTopbar(scroller, sections);
        });
    };

    const toggleFavorite = (key, row) => {
      if (!key) return;
      const favorites = readFavorites();
      const metadata = readFavoriteMetadata();
      if (favorites.has(key)) {
        favorites.delete(key);
        metadata.delete(key);
      } else {
        favorites.add(key);
        if (row instanceof HTMLElement) metadata.set(key, favoriteRowSnapshot(row));
      }
      writeFavorites(favorites);
      writeFavoriteMetadata(metadata);
      refreshFavoriteViews();
      scheduleScan();
    };

    const stripNativeCommandState = (row) => {
      if (!(row instanceof HTMLElement)) return;
      const stripNode = (node) => {
        if (!(node instanceof HTMLElement)) return;
        node.removeAttribute(FAVORITE_DUPLICATE_HIDDEN_ATTR);
        for (const attr of Array.from(node.attributes)) {
          if (
            attr.name === "cmdk-item" ||
            attr.name === "data-value" ||
            (attr.name.startsWith("data-codexpp-") &&
              !attr.name.startsWith("data-codexpp-slash-"))
          ) {
            node.removeAttribute(attr.name);
          }
        }
      };
      stripNode(row);
      row.querySelectorAll("*").forEach(stripNode);
    };

    const ensureFavoriteControl = (button, key, favorites = readFavorites()) => {
      if (!key) return;
      button.setAttribute(FAVORITE_KEY_ATTR, key);
      const inner = button.firstElementChild instanceof HTMLElement ? button.firstElementChild : button;
      let control = button.querySelector(`:scope .${FAVORITE_BUTTON_CLASS}`);
      if (!(control instanceof HTMLElement)) {
        control = document.createElement("span");
        control.setAttribute("role", "button");
        control.setAttribute("tabindex", "-1");
        control.className = FAVORITE_BUTTON_CLASS;
        control.addEventListener("pointerdown", (event) => {
          event.preventDefault();
          event.stopPropagation();
        });
        control.addEventListener("mousedown", (event) => {
          event.preventDefault();
          event.stopPropagation();
        });
        control.addEventListener("pointerup", (event) => {
          event.preventDefault();
          event.stopPropagation();
          toggleFavorite(button.getAttribute(FAVORITE_KEY_ATTR) || key, button);
        });
        control.addEventListener("click", (event) => {
          event.preventDefault();
          event.stopPropagation();
        });
        const shortcut = inner.querySelector("span.ml-auto");
        if (shortcut instanceof HTMLElement) inner.insertBefore(control, shortcut);
        else inner.appendChild(control);
      }
      const active = favorites.has(key);
      if (control.dataset.favorite === String(active)) return;
      control.dataset.favorite = active ? "true" : "false";
      control.setAttribute("aria-label", active ? "Remove from favorites" : "Add to favorites");
      control.innerHTML = starIconSvg(active);
    };

    const unwrapSkillRow = (button) => {
      const copy = button.querySelector(`.${SKILL_COPY_CLASS}`);
      if (!copy || !copy.parentElement) return;
      while (copy.firstChild) copy.parentElement.insertBefore(copy.firstChild, copy);
      copy.remove();
    };

    const wrapSkillRow = (button) => {
      const inner = button.firstElementChild;
      if (!(inner instanceof HTMLElement)) return;
      if (inner.querySelector(`.${SKILL_COPY_CLASS}`)) return;
      const children = Array.from(inner.children);
      const title = children.find(
        (node) =>
          node instanceof HTMLElement &&
          node.tagName === "DIV" &&
          normText(node).length > 0,
      );
      const description = children.find(
        (node) =>
          node instanceof HTMLElement &&
          node.tagName === "SPAN" &&
          /text-token-description-foreground|text-codex-description/.test(String(node.className)),
      );
      if (!title || !description) return;
      const copy = document.createElement("div");
      copy.className = SKILL_COPY_CLASS;
      inner.insertBefore(copy, title);
      copy.appendChild(title);
      copy.appendChild(description);
    };

    const sourceCommandRows = (scroller) =>
      Array.from(scroller.querySelectorAll('[data-list-navigation-item="true"]')).filter(
        (row) =>
          row instanceof HTMLElement &&
          !row.closest(`[${FAVORITES_GROUP_ATTR}="true"]`) &&
          !row.hasAttribute(FAVORITE_CLONE_ATTR),
      );

    const isPrimaryUnmodifiedEvent = (event) =>
      event.button === 0 &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.altKey &&
      !event.shiftKey;

    const findFavoriteSource = (root, key, refresh = false) => {
      if (refresh) nativeSlashEntryGeneration++;
      const metadata = readFavoriteMetadata();
      const scrollers = root.matches?.(".vertical-scroll-fade-mask")
        ? [root]
        : Array.from(root.querySelectorAll(".vertical-scroll-fade-mask"));
      for (const scroller of scrollers) {
        const source = sourceCommandRows(scroller).find((row) => rowFavoriteKey(row, undefined, false, metadata) === key);
        if (source) return source;
      }
      return null;
    };

    const isPlainSlashDraft = (editor) => {
      const text = String(editor.textContent || "");
      if (!text.startsWith("/") || /[\r\n]/.test(text)) return false;
      const nodes = Array.from(editor.querySelectorAll("*"));
      return nodes.filter((node) => node.tagName === "P").length <= 1 &&
        nodes.every((node) => node.tagName === "P" ||
          (node.tagName === "BR" && node.className === "ProseMirror-trailingBreak"));
    };

    const writeSlashDraftText = (editor, text) => {
      let paragraph = Array.from(editor.children).find((node) => node.tagName === "P");
      if (!paragraph) {
        paragraph = document.createElement("p");
        editor.replaceChildren(paragraph);
      }
      paragraph.textContent = text;
      const selection = window.getSelection?.();
      if (!selection || typeof document.createRange !== "function") return;
      const range = document.createRange();
      const textNode = paragraph.firstChild;
      if (textNode?.nodeType === 3) {
        range.setStart(textNode, text.length);
        range.collapse(true);
      } else {
        range.selectNodeContents(paragraph);
        range.collapse(false);
      }
      selection.removeAllRanges();
      selection.addRange(range);
    };

    const editorSelection = (editor) => {
      const selection = window.getSelection?.();
      if (!selection?.rangeCount || !editor.contains(selection.anchorNode) || !editor.contains(selection.focusNode)) return null;
      return {
        anchorNode: selection.anchorNode,
        anchorOffset: selection.anchorOffset,
        focusNode: selection.focusNode,
        focusOffset: selection.focusOffset,
      };
    };

    const editorSelectionOffsets = (editor) => {
      const selection = editorSelection(editor);
      if (!selection) return null;
      const offsetOf = (node, offset) => {
        const range = document.createRange();
        range.selectNodeContents(editor);
        range.setEnd(node, offset);
        return range.toString().length;
      };
      return {anchor: offsetOf(selection.anchorNode, selection.anchorOffset), focus: offsetOf(selection.focusNode, selection.focusOffset)};
    };

    const sameEditorSelection = (editor, expected) => {
      const current = editorSelectionOffsets(editor);
      if (current && expected) return current.anchor === expected.anchor && current.focus === expected.focus;
      if (current || expected) return false;
      const selection = window.getSelection?.();
      return !selection?.rangeCount || !selection.anchorNode?.isConnected || editor.contains(selection.anchorNode);
    };

    const restoreEditorSelection = (editor, offsets) => {
      if (!offsets || document.activeElement !== editor) return;
      try {
        const positionAt = (offset) => {
          const walker = document.createTreeWalker(editor, 4);
          let node = walker.nextNode();
          let remaining = offset;
          let last = null;
          while (node) {
            last = node;
            if (remaining <= node.textContent.length) return [node, remaining];
            remaining -= node.textContent.length;
            node = walker.nextNode();
          }
          return last ? [last, last.textContent.length] : null;
        };
        const anchor = positionAt(offsets.anchor);
        const focus = positionAt(offsets.focus);
        const selection = window.getSelection?.();
        if (anchor && focus && selection?.setBaseAndExtent) {
          selection.setBaseAndExtent(anchor[0], anchor[1], focus[0], focus[1]);
        }
      } catch {
        // Preserve the draft even when the host editor cannot restore its caret.
      }
    };

    const waitForFavoriteSource = (root, key, editor, searchText, activation) => {
      let resolveWait;
      let timer;
      let finished = false;
      const promise = new Promise((resolve) => { resolveWait = resolve; });
      const observer = new MutationObserver(() => {
        if (activation.cancelled || activation.userEdited || !editor.isConnected ||
            normText(editor) !== searchText || !activation.isUntouched()) {
          finish(null);
          return;
        }
        nativeSlashEntryGeneration++;
        const source = findFavoriteSource(root, key);
        if (source) finish(source);
      });
      const finish = (source) => {
        if (finished) return;
        finished = true;
        observer.disconnect();
        clearFavoriteActivationTimer(timer);
        if (activation.cancelWait === cancel) activation.cancelWait = null;
        resolveWait(source);
      };
      const cancel = () => finish(null);
      activation.cancelWait = cancel;
      observer.observe(root, { attributes: true, childList: true, subtree: true, characterData: true });
      timer = setFavoriteActivationTimer(() => {
        finish(editor.isConnected && normText(editor) === searchText && activation.isUntouched()
          ? findFavoriteSource(root, key, true)
          : null);
      }, FAVORITE_ACTIVATION_TIMEOUT);
      if (editor.isConnected && normText(editor) === searchText && activation.isUntouched()) {
        const source = findFavoriteSource(root, key);
        if (source) finish(source);
      }
      return promise;
    };

    const composerEditorFor = (root) => {
      const selector = '.ProseMirror[contenteditable="true"]';
      if (document.activeElement instanceof HTMLElement && document.activeElement.matches(selector)) {
        return document.activeElement;
      }
      const local = root.querySelector(selector);
      if (local instanceof HTMLElement) return local;
      const overlay = root.closest('[data-composer-overlay-floating-ui="true"]');
      const nearby = overlay?.parentElement?.querySelector(selector);
      if (nearby instanceof HTMLElement) return nearby;
      return Array.from(document.querySelectorAll(selector)).find((editor) =>
        normText(editor).startsWith("/"),
      ) || null;
    };

    const cancelFavoriteActivation = (activation, restoreDraft) => {
      if (!activation || activation.cancelled) return;
      const canRestore = restoreDraft && activation.isDraftUntouched();
      activation.cancelled = true;
      activation.cleanup();
      if (canRestore) activation.restoreDraft();
    };

    const cancelPendingFavoriteActivation = () =>
      cancelFavoriteActivation(pendingFavoriteActivation, true);

    const activateFavoriteClone = async (scroller, key, sourceRow) => {
      if (favoriteActivationInFlight || disposed) return false;
      favoriteActivationInFlight = true;
      let activation = null;
      try {
        const menu = scroller.closest(`[${MENU_ATTR}="true"]`);
        const overlay = menu?.closest('[data-composer-overlay-floating-ui="true"]');
        const root = overlay?.parentElement || overlay || menu?.parentElement || document.body;
        if (!root) return false;
        const metadata = readFavoriteMetadata();
        const activate = (row) => {
          if (!(row instanceof HTMLElement) || !row.isConnected || rowFavoriteKey(row, undefined, true, metadata) !== key) return false;
          row.click();
          return true;
        };
        if (activate(sourceRow) || activate(findFavoriteSource(root, key, true))) return true;
        const editor = composerEditorFor(root);
        const snapshot = metadata.get(key);
        const query = String(snapshot?.query || snapshot?.label || "").replace(/^\/+/, "").trim();
        if (!(editor instanceof HTMLElement) || document.activeElement !== editor || !query || !isPlainSlashDraft(editor)) return false;
        const searchText = `/${query}`;
        activation = {
          editor,
          key,
          searchText,
          originalContent: Array.from(editor.childNodes, (node) => node.cloneNode(true)),
          originalSelection: editorSelectionOffsets(editor),
          temporaryContent: null,
          temporarySelection: null,
          selectionChanged: false,
          userEdited: false,
          writingFilter: false,
          cancelled: false,
          cancelWait: null,
          cleanup: () => {},
          isDraftUntouched: () => !activation.cancelled && !activation.userEdited && editor.isConnected &&
            normText(editor) === searchText && sameChildNodes(editor, activation.temporaryContent),
          isUntouched: () => activation.isDraftUntouched() &&
            sameEditorSelection(editor, activation.temporarySelection),
          restoreDraft: () => {
            editor.replaceChildren(...activation.originalContent);
            editor.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertReplacementText" }));
            if (!activation.selectionChanged) restoreEditorSelection(editor, activation.originalSelection);
          },
        };
        activation.cleanup = () => {
          activation.cancelWait?.();
          editor.removeEventListener("beforeinput", activation.onUserEdit, true);
          editor.removeEventListener("input", activation.onUserEdit, true);
          editor.removeEventListener("keydown", activation.onUserKey, true);
          editor.removeEventListener("blur", activation.onBlur, true);
          document.removeEventListener("selectionchange", activation.onSelectionChange, true);
          if (pendingFavoriteActivation === activation) pendingFavoriteActivation = null;
        };
        activation.onUserEdit = (event) => {
          if (activation.writingFilter) return;
          if (event.type === "beforeinput") {
            cancelFavoriteActivation(activation, true);
            return;
          }
          activation.userEdited = true;
          cancelFavoriteActivation(activation, false);
        };
        activation.onBlur = () => {
          if (!sameEditorSelection(editor, activation.temporarySelection)) {
            activation.selectionChanged = true;
          }
          cancelFavoriteActivation(activation, true);
        };
        activation.onUserKey = () => cancelFavoriteActivation(activation, true);
        activation.onSelectionChange = () => {
          if (!sameEditorSelection(editor, activation.temporarySelection)) {
            activation.selectionChanged = true;
            cancelFavoriteActivation(activation, true);
          }
        };
        pendingFavoriteActivation = activation;
        editor.addEventListener("beforeinput", activation.onUserEdit, true);
        editor.addEventListener("input", activation.onUserEdit, true);
        editor.addEventListener("keydown", activation.onUserKey, true);
        editor.addEventListener("blur", activation.onBlur, true);
        document.addEventListener("selectionchange", activation.onSelectionChange, true);
        activation.writingFilter = true;
        try {
          writeSlashDraftText(editor, searchText);
          activation.temporaryContent = Array.from(editor.childNodes, (node) => node.cloneNode(true));
          activation.temporarySelection = editorSelectionOffsets(editor);
          editor.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertText" }));
        } finally {
          activation.writingFilter = false;
        }
        activation.temporaryContent = Array.from(editor.childNodes, (node) => node.cloneNode(true));
        activation.temporarySelection = editorSelectionOffsets(editor);
        const source = await waitForFavoriteSource(root, key, editor, searchText, activation);
        if (activation.cancelled || disposed) return false;
        if (source && activation.isUntouched()) {
          activation.cleanup();
          if (activate(source)) {
            activation.cancelled = true;
            return true;
          }
        }
        if (activation.isUntouched()) {
          activation.cleanup();
          activation.restoreDraft();
        } else {
          activation.cleanup();
        }
        return false;
      } catch {
        if (activation && !activation.cancelled) {
          if (activation.isUntouched()) {
            activation.cleanup();
            activation.restoreDraft();
          } else {
            activation.cleanup();
          }
        }
        return false;
      } finally {
        favoriteActivationInFlight = false;
      }
    };

    const sameChildNodes = (node, saved) =>
      Array.isArray(saved) && node.childNodes.length === saved.length &&
      saved.every((child, index) => node.childNodes[index].isEqualNode?.(child) || node.childNodes[index] === child);

    const makeFavoriteClone = (key, sourceRow, snapshot) => {
      if (sourceRow instanceof HTMLElement) return sourceRow.cloneNode(true);
      const clone = document.createElement("div");
      clone.setAttribute("data-list-navigation-item", "true");
      clone.setAttribute("role", "option");
      clone.setAttribute("aria-label", [snapshot.label, snapshot.description].filter(Boolean).join(", "));
      const inner = document.createElement("div");
      const copy = document.createElement("div");
      copy.className = SKILL_COPY_CLASS;
      const title = document.createElement("div");
      title.textContent = snapshot.label;
      copy.appendChild(title);
      if (snapshot.description) {
        const description = document.createElement("span");
        description.className = "text-token-description-foreground";
        description.textContent = snapshot.description;
        copy.appendChild(description);
      }
      inner.appendChild(copy);
      if (snapshot.section) {
        const section = document.createElement("span");
        section.className = "ml-auto";
        section.textContent = snapshot.section;
        inner.appendChild(section);
      }
      clone.appendChild(inner);
      clone.setAttribute(FAVORITE_KEY_ATTR, key);
      return clone;
    };

    const syncSectionVisibility = (scroller) => {
      Array.from(scroller.children).forEach((group) => {
        if (!(group instanceof HTMLElement) || group.hasAttribute(TOPBAR_ATTR)) return;
        const rows = Array.from(
          group.querySelectorAll('[data-list-navigation-item="true"]'),
        ).filter((row) => row instanceof HTMLElement);
        const hasVisibleRows = rows.some(
          (row) => !row.hasAttribute(FAVORITE_DUPLICATE_HIDDEN_ATTR),
        );
        group.setAttribute(SECTION_EMPTY_ATTR, hasVisibleRows ? "false" : "true");
      });
    };

    const syncFavoriteSourceVisibility = (scroller, favoriteKeys = new Set()) => {
      const hideDuplicates = isSlashSearchActive() && favoriteKeys.size > 0;
      let hiddenSelectedKey = "";
      sourceCommandRows(scroller).forEach((row) => {
        const key = row.getAttribute(FAVORITE_KEY_ATTR) || rowFavoriteKey(row);
        if (hideDuplicates && key && favoriteKeys.has(key)) {
          if (row.getAttribute("aria-selected") === "true") hiddenSelectedKey = key;
          row.setAttribute(FAVORITE_DUPLICATE_HIDDEN_ATTR, "true");
        } else {
          row.removeAttribute(FAVORITE_DUPLICATE_HIDDEN_ATTR);
        }
      });
      syncSectionVisibility(scroller);
      if (!hiddenSelectedKey) return;
      const favorite = favoriteRows(scroller).find(
        (row) => row.getAttribute(FAVORITE_KEY_ATTR) === hiddenSelectedKey,
      );
      if (favorite instanceof HTMLElement) selectNavigationRow(scroller, favorite);
    };

    const syncFavoriteControls = (scroller) => {
      const favorites = readFavorites();
      sourceCommandRows(scroller).forEach((row) => {
        const key = row.getAttribute(FAVORITE_KEY_ATTR) || rowFavoriteKey(row);
        ensureFavoriteControl(row, key, favorites);
      });
      scroller
        .querySelectorAll(`[${FAVORITE_CLONE_ATTR}="true"]`)
        .forEach((row) => {
          if (!(row instanceof HTMLElement)) return;
          stripNativeCommandState(row);
          const key = row.getAttribute(FAVORITE_KEY_ATTR) || rowFavoriteKey(row, "favorites");
          ensureFavoriteControl(row, key, favorites);
        });
    };

    const removeFavoriteSection = (scroller) => {
      scroller
        .querySelectorAll(`:scope > [${FAVORITES_GROUP_ATTR}="true"]`)
        .forEach((group) => group.remove());
      syncFavoriteSourceVisibility(scroller);
      syncSectionVisibility(scroller);
      delete scroller.dataset.codexppSlashFavoriteSelectionReady;
      delete scroller.dataset.codexppSlashFavoriteSelectionTouched;
    };

    const syncFavoritesSection = (scroller) => {
      const favorites = readFavorites();
      const metadata = readFavoriteMetadata();
      let metadataChanged = false;
      const rowsByKey = new Map();
      sourceCommandRows(scroller).forEach((row) => {
        const key = rowFavoriteKey(row, undefined, false, metadata);
        if (!key || !favorites.has(key)) return;
        const snapshot = favoriteRowSnapshot(row);
        if (JSON.stringify(metadata.get(key)) !== JSON.stringify(snapshot)) {
          metadata.set(key, snapshot);
          metadataChanged = true;
        }
        if (!rowsByKey.has(key)) rowsByKey.set(key, row);
      });
      if (metadataChanged) writeFavoriteMetadata(metadata);
      const query = slashSearchQuery();
      const entries = Array.from(favorites, (key) => [key, rowsByKey.get(key) || null, metadata.get(key)])
        .filter(([, sourceRow, snapshot]) =>
          (sourceRow || snapshot) &&
          favoriteMatchesSearch(snapshot, sourceRow, query),
        );
      if (entries.length === 0) {
        removeFavoriteSection(scroller);
        return;
      }
      const entryKeys = new Set(entries.map(([key]) => key));
      syncFavoriteSourceVisibility(scroller, entryKeys);

      let group = scroller.querySelector(`:scope > [${FAVORITES_GROUP_ATTR}="true"]`);
      if (!(group instanceof HTMLElement)) {
        group = document.createElement("div");
        group.setAttribute(FAVORITES_GROUP_ATTR, "true");
        scroller.insertBefore(group, scroller.firstElementChild);
      } else if (group !== scroller.firstElementChild) {
        scroller.insertBefore(group, scroller.firstElementChild);
      }

      const signature = JSON.stringify(
        entries.map(([key, , snapshot]) => [key, snapshot?.label, snapshot?.description, snapshot?.section]),
      );
      if (group.dataset.signature === signature) return;
      group.dataset.signature = signature;
      delete scroller.dataset.codexppSlashFavoriteSelectionReady;
      delete scroller.dataset.codexppSlashFavoriteSelectionTouched;
      group.replaceChildren();

      const header = document.createElement("div");
      header.className = "sticky top-0";
      header.textContent = displaySectionTitle("Favorites");
      group.appendChild(header);

      entries.forEach(([key, sourceRow, snapshot]) => {
        const clone = makeFavoriteClone(key, sourceRow, snapshot);
        if (!(clone instanceof HTMLElement)) return;
        clone.setAttribute(FAVORITE_CLONE_ATTR, "true");
        clone.setAttribute(FAVORITE_KEY_ATTR, key);
        clone.setAttribute(
          FAVORITE_SOURCE_SECTION_ATTR,
          sourceRow?.getAttribute(SECTION_ATTR) || sectionKey(snapshot?.section),
        );
        stripNativeCommandState(clone);
        clone.removeAttribute("aria-selected");
        clone.querySelectorAll(`.${FAVORITE_BUTTON_CLASS}`).forEach((node) => node.remove());
        ["pointermove", "mousemove", "mouseover"].forEach((type) => {
          clone.addEventListener(type, (event) => {
            event.stopPropagation();
          });
        });
        let pointerClickPending = false;
        let pointerClickTimer = 0;
        const clearPointerClick = () => {
          pointerClickPending = false;
          clearFavoriteActivationTimer(pointerClickTimer);
          pointerClickTimer = null;
        };
        clone.addEventListener("pointerdown", (event) => {
          if (
            event.target instanceof Element &&
            event.target.closest(`.${FAVORITE_BUTTON_CLASS}`)
          ) return;
          if (!isPrimaryUnmodifiedEvent(event)) return;
          event.preventDefault();
          event.stopPropagation();
          event.stopImmediatePropagation?.();
          clearHoverScrollFreeze(scroller);
          pointerClickPending = true;
          pointerClickTimer = setFavoriteActivationTimer(clearPointerClick, 1000);
          void activateFavoriteClone(scroller, key, sourceRow);
        }, true);
        clone.addEventListener("click", (event) => {
          if (event.target instanceof Element && event.target.closest(`.${FAVORITE_BUTTON_CLASS}`)) return;
          event.preventDefault();
          event.stopPropagation();
          event.stopImmediatePropagation?.();
          if (pointerClickPending) {
            clearPointerClick();
            return;
          }
          if (event.detail !== 0 || !isPrimaryUnmodifiedEvent(event)) return;
          void activateFavoriteClone(scroller, key, sourceRow);
        });
        clone.addEventListener("keydown", (event) => {
          if (event.key !== "Enter" && event.key !== " ") return;
          event.preventDefault();
          event.stopPropagation();
          event.stopImmediatePropagation?.();
          if (event.repeat) return;
          clearPointerClick();
          void activateFavoriteClone(scroller, key, sourceRow);
        });
        group.appendChild(clone);
      });
    };

    const navigationRows = (scroller) =>
      Array.from(scroller.querySelectorAll('[data-list-navigation-item="true"]')).filter(
        (row) => row instanceof HTMLElement && row.offsetParent !== null,
      );

    const favoriteRows = (scroller) =>
      Array.from(
        scroller.querySelectorAll(
          `[${FAVORITES_GROUP_ATTR}="true"] [data-list-navigation-item="true"]`,
        ),
      ).filter((row) => row instanceof HTMLElement && row.offsetParent !== null);

    const selectedNavigationRow = (scroller) =>
      navigationRows(scroller).find(
        (row) => row.getAttribute("aria-selected") === "true",
      );

    const reconcileFavoriteSelection = (scroller) => {
      const rows = navigationRows(scroller);
      const selected = rows.filter((row) => row.getAttribute("aria-selected") === "true");
      if (selected.length <= 1) return;
      const favoriteSelected =
        selected.find((row) => row.hasAttribute(FAVORITE_CLONE_ATTR)) || selected[0];
      rows.forEach((row) =>
        row.setAttribute("aria-selected", row === favoriteSelected ? "true" : "false"),
      );
    };

    const selectNavigationRow = (scroller, row, options = {}) => {
      if (!(row instanceof HTMLElement)) return;
      const menu = scroller.closest(`[${MENU_ATTR}="true"]`);
      if (options.inputMode !== false) {
        menu?.setAttribute(INPUT_MODE_ATTR, options.inputMode || "keyboard");
      }
      navigationRows(scroller).forEach((item) =>
        item.setAttribute("aria-selected", item === row ? "true" : "false"),
      );
      allowSlashRowScrollIntoView();
      row.scrollIntoView({ block: "nearest" });
      updateTopbar(scroller);
    };

    const ensureInitialFavoriteSelection = (scroller) => {
      if (scroller.dataset.codexppSlashFavoriteSelectionReady === "true") return;
      if (scroller.closest(`[${MENU_ATTR}="true"]`)?.hasAttribute(HOVER_SUPPRESS_ATTR)) return;
      const firstFavorite = favoriteRows(scroller)[0];
      if (!(firstFavorite instanceof HTMLElement)) return;
      selectNavigationRow(scroller, firstFavorite, { inputMode: false });
      scroller.dataset.codexppSlashFavoriteSelectionReady = "true";
      const keepFavoriteSelected = () => {
        if (!scroller.isConnected) return;
        if (scroller.closest(`[${MENU_ATTR}="true"]`)?.hasAttribute(HOVER_SUPPRESS_ATTR)) return;
        if (scroller.dataset.codexppSlashFavoriteSelectionTouched === "true") return;
        const nextFirstFavorite = favoriteRows(scroller)[0];
        if (!(nextFirstFavorite instanceof HTMLElement)) return;
        if (selectedNavigationRow(scroller) !== nextFirstFavorite) {
          selectNavigationRow(scroller, nextFirstFavorite);
        }
      };
      requestAnimationFrame(keepFavoriteSelected);
      window.setTimeout(keepFavoriteSelected, 80);
    };

    const handleFavoriteNavigationKey = (event, scroller) => {
      const rows = navigationRows(scroller);
      const favs = favoriteRows(scroller);
      if (rows.length === 0 || favs.length === 0) return false;

      if (event.key === "Enter" && event.repeat) {
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation?.();
        return true;
      }

      if (event.key === "Enter") {
        const selected = selectedNavigationRow(scroller);
        if (!(selected instanceof HTMLElement)) return false;
        clearHoverScrollFreeze(scroller);
        scroller.dataset.codexppSlashFavoriteSelectionTouched = "true";
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation?.();
        selected.click();
        return true;
      }

      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return false;
      clearHoverScrollFreeze(scroller);
      scroller.dataset.codexppSlashFavoriteSelectionTouched = "true";
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation?.();

      const selected = selectedNavigationRow(scroller);
      const currentIndex = selected instanceof HTMLElement ? rows.indexOf(selected) : -1;
      const fallbackIndex = event.key === "ArrowDown" ? 0 : rows.length - 1;
      const nextIndex =
        currentIndex < 0
          ? fallbackIndex
          : event.key === "ArrowDown"
            ? Math.min(rows.length - 1, currentIndex + 1)
            : Math.max(0, currentIndex - 1);
      selectNavigationRow(scroller, rows[nextIndex]);
      return true;
    };

    const cleanupScroller = (scroller) => {
      if (!(scroller instanceof HTMLElement)) return;
      const scrollHandler = scrollHandlers.get(scroller);
      if (scrollHandler) {
        scroller.removeEventListener("scroll", scrollHandler);
        scrollHandlers.delete(scroller);
      }
      const animation = scrollAnimations.get(scroller);
      if (animation) {
        cancelScrollAnimation(scroller);
      }
      const pointerHandler = pointerHandlers.get(scroller);
      if (pointerHandler) {
        scroller.removeEventListener("pointermove", pointerHandler);
        scroller.removeEventListener("pointerdown", pointerHandler);
        pointerHandlers.delete(scroller);
      }
      const wheelHandler = wheelHandlers.get(scroller);
      if (wheelHandler) {
        scroller.removeEventListener("wheel", wheelHandler);
        wheelHandlers.delete(scroller);
      }
      const hoverGuardHandler = hoverGuardHandlers.get(scroller);
      if (hoverGuardHandler) {
        HOVER_GUARD_EVENTS.forEach((type) =>
          scroller.removeEventListener(type, hoverGuardHandler, true),
        );
        hoverGuardHandlers.delete(scroller);
      }
      const freeze = hoverScrollStates.get(scroller);
      if (freeze?.restoreFrame) cancelAnimationFrame(freeze.restoreFrame);
      hoverScrollStates.delete(scroller);
      sectionCache.delete(scroller);
    };

    const cleanupMenu = (menu) => {
      const overlay = menu.closest('[data-composer-overlay-floating-ui="true"]');
      const scroller = menu.querySelector(".vertical-scroll-fade-mask");
      cleanupScroller(scroller);
      if (scroller instanceof HTMLElement) removeFavoriteSection(scroller);
      menu.removeAttribute(MENU_ATTR);
      menu.removeAttribute(INPUT_MODE_ATTR);
      menu.removeAttribute(PROGRAM_SCROLL_ATTR);
      menu.removeAttribute(HOVER_SUPPRESS_ATTR);
      menu.querySelectorAll(`[${TOPBAR_ATTR}]`).forEach((node) => node.remove());
      menu.querySelectorAll(`.${FAVORITE_BUTTON_CLASS}`).forEach((node) => node.remove());
      menu.querySelectorAll(`.${SKILL_COPY_CLASS}`).forEach((copy) => {
        if (!(copy instanceof HTMLElement) || !copy.parentElement) return;
        while (copy.firstChild) copy.parentElement.insertBefore(copy.firstChild, copy);
        copy.remove();
      });
      menu
        .querySelectorAll(
          `[${FAVORITE_KEY_ATTR}], [${FAVORITE_CLONE_ATTR}], [${FAVORITE_SOURCE_SECTION_ATTR}], [${FAVORITE_DUPLICATE_HIDDEN_ATTR}]`,
        )
        .forEach((node) => {
          node.removeAttribute(FAVORITE_KEY_ATTR);
          node.removeAttribute(FAVORITE_CLONE_ATTR);
          node.removeAttribute(FAVORITE_SOURCE_SECTION_ATTR);
          node.removeAttribute(FAVORITE_DUPLICATE_HIDDEN_ATTR);
        });
      menu
        .querySelectorAll(`[${SECTION_ATTR}]`)
        .forEach((node) => {
          node.removeAttribute(SECTION_ATTR);
          node.removeAttribute(SECTION_EMPTY_ATTR);
        });
      if (overlay && !overlay.querySelector(`[${MENU_ATTR}="true"]`)) {
        overlay.removeAttribute(OVERLAY_ATTR);
        markOverlayNoise(overlay);
      }
    };

    const isSlashMenu = (menu) => {
      if (!menu.closest('[data-composer-overlay-floating-ui="true"]')) return false;
      if (isEmptySlashMenu(menu)) return true;
      const scroller = menu.querySelector(".vertical-scroll-fade-mask");
      if (!(scroller instanceof HTMLElement)) return false;
      if (
        isSlashQueryActive() &&
        menu.querySelectorAll('[data-list-navigation-item="true"]').length > 0
      ) {
        return true;
      }
      return Array.from(scroller.children).some((group) => {
        if (!(group instanceof HTMLElement)) return false;
        const rows = group.querySelectorAll('[data-list-navigation-item="true"]');
        if (rows.length < 2) return false;
        const header = group.querySelector(":scope > .sticky.top-0");
        const headerText = normText(header);
        if (!/^Skills\b/i.test(headerText)) return false;
        return Array.from(rows).some((row) =>
          row.querySelector(
            '.text-token-description-foreground, span[class*="text-token-description-foreground"], span[class*="text-codex-description"]',
          ),
        );
      });
    };

    const isSlashQueryActive = () =>
      Array.from(document.querySelectorAll('.ProseMirror[contenteditable="true"]')).some(
        (editor) => editor instanceof HTMLElement && normText(editor).startsWith("/"),
      );

    const isEmptySlashMenu = (menu) =>
      isSlashQueryActive() &&
      menu.querySelectorAll('[data-list-navigation-item="true"]').length === 0 &&
      /^No commands$/i.test(normText(menu));

    const buildTopbar = (menu, scroller) => {
      let topbar = menu.querySelector(`:scope > [${TOPBAR_ATTR}="true"]`);
      if (topbar instanceof HTMLElement) return topbar;
      topbar = document.createElement("div");
      topbar.setAttribute(TOPBAR_ATTR, "true");
      topbar.innerHTML =
        `<div ${SECTION_TITLE_ATTR}="true">${displaySectionTitle("General")}</div>` +
        '<div class="codexpp-slash-section-icons"></div>';
      menu.insertBefore(topbar, scroller);
      return topbar;
    };

    const setTopbarTitle = (title, text) => {
      if (!(title instanceof HTMLElement) || title.textContent === text) return;
      title.textContent = text;
      title.setAttribute("data-changing", "true");
      const previousTimer = titleTimers.get(title);
      if (previousTimer) window.clearTimeout(previousTimer);
      const timer = window.setTimeout(() => {
        title.removeAttribute("data-changing");
        titleTimers.delete(title);
      }, 190);
      titleTimers.set(title, timer);
    };

    const groupSections = (scroller) => {
      const favorites = readFavorites();
      const metadata = readFavoriteMetadata();
      let favoritesChanged = false;
      let metadataChanged = false;
      const sections = Array.from(scroller.children)
        .filter(
          (node) =>
            node instanceof HTMLElement &&
            !node.hasAttribute(TOPBAR_ATTR) &&
            node.getAttribute(SECTION_EMPTY_ATTR) !== "true" &&
            node.querySelector('[data-list-navigation-item="true"]'),
        )
        .map((group, index) => {
          const header = group.querySelector(":scope > .sticky.top-0");
          const isFavorites = group.hasAttribute(FAVORITES_GROUP_ATTR);
          const nativeSection = group.getAttribute("data-mention-section-id");
          const title = displaySectionTitle(isFavorites ? "Favorites" : nativeSection || normText(header) || "General");
          const key = sectionKey(title);
          const color = sectionColor(key, index);
          group.setAttribute(SECTION_ATTR, key);
          group.dataset.codexppSlashSectionTitle = title;
          group.style.setProperty("--codexpp-section-color", color);
          group.querySelectorAll('[data-list-navigation-item="true"]').forEach((button) => {
            if (!(button instanceof HTMLElement)) return;
            if (button.hasAttribute(FAVORITE_CLONE_ATTR)) stripNativeCommandState(button);
            button.setAttribute(SECTION_ATTR, key);
            button.style.setProperty("--codexpp-section-color", color);
            const visualKey =
              button.getAttribute(FAVORITE_SOURCE_SECTION_ATTR) ||
              button.getAttribute(SECTION_ATTR) ||
              key;
            if (visualKey === "skills") wrapSkillRow(button);
            else unwrapSkillRow(button);
            const favoriteClone = button.hasAttribute(FAVORITE_CLONE_ATTR);
            const favoriteKey = favoriteClone
              ? button.getAttribute(FAVORITE_KEY_ATTR) || rowFavoriteKey(button, key)
              : rowFavoriteKey(button, key, false, metadata);
            if (!favoriteClone) {
              const native = nativeSlashEntry(button);
              const legacySections = new Set([
                key,
                ...legacyRowFavoriteKeys(button).map((legacyKey) => legacyKey.split(":", 1)[0]),
              ]);
              if (migrateNativeFavoriteKey(
                native,
                favoriteKey,
                legacySections,
                favorites,
                metadata,
                favoriteRowSnapshot(button),
              )) {
                favoritesChanged = true;
                metadataChanged = true;
              }
              legacyRowFavoriteKeys(button).forEach((legacyKey) => {
                if (favorites.has(legacyKey) && legacyKey !== favoriteKey) {
                  favorites.delete(legacyKey);
                  favorites.add(favoriteKey);
                  if (metadata.has(legacyKey)) {
                    const oldSnapshot = metadata.get(legacyKey);
                    metadata.delete(legacyKey);
                    if (!metadata.has(favoriteKey)) metadata.set(favoriteKey, native?.label
                      ? favoriteRowSnapshot(button)
                      : oldSnapshot);
                    metadataChanged = true;
                  }
                  favoritesChanged = true;
                }
              });
            }
            ensureFavoriteControl(button, favoriteKey, favorites);
          });
          return { group, title, key, color };
        });
      if (favoritesChanged) writeFavorites(favorites);
      if (metadataChanged) writeFavoriteMetadata(metadata);
      sectionCache.set(scroller, sections);
      return sections;
    };

    const renderTopbarIcons = (topbar, sections) => {
      const icons = topbar.querySelector(".codexpp-slash-section-icons");
      if (!(icons instanceof HTMLElement)) return;
      const uniqueSections = sections.filter(
        (section, index) => sections.findIndex((candidate) => candidate.key === section.key) === index,
      );
      const signature = uniqueSections.map((s) => `${s.key}:${s.title}`).join("|");
      if (icons.dataset.signature === signature) return;
      icons.dataset.signature = signature;
      icons.replaceChildren();
      for (const section of uniqueSections) {
        const button = document.createElement("button");
        button.type = "button";
        button.setAttribute(SECTION_ICON_ATTR, section.key);
        button.setAttribute("aria-label", section.title);
        button.title = section.title;
        button.style.setProperty("--codexpp-section-color", section.color);
        button.innerHTML = sectionIconSvg(section.key);
        const keepComposerFocus = (event) => {
          if (!isPrimaryUnmodifiedEvent(event)) return;
          event.preventDefault();
          event.stopPropagation();
        };
        button.addEventListener("pointerdown", keepComposerFocus);
        button.addEventListener("mousedown", keepComposerFocus);
        button.addEventListener("click", (event) => {
          event.preventDefault();
          event.stopPropagation();
          if (event.detail !== 0 && !isPrimaryUnmodifiedEvent(event)) return;
          const scroller = topbar.nextElementSibling;
          if (!(scroller instanceof HTMLElement)) return;
          scrollToSection(scroller, section, sections);
          updateTopbar(scroller, sections);
        });
        icons.appendChild(button);
      }
    };

    const scrollToSection = (scroller, section, sections = groupSections(scroller)) => {
      const menu = scroller.closest(`[${MENU_ATTR}="true"]`);
      menu?.setAttribute(INPUT_MODE_ATTR, "keyboard");
      menu?.setAttribute(PROGRAM_SCROLL_ATTR, "true");
      if (menu instanceof HTMLElement) suppressHoverUntilPointerMoves(menu);
      scroller.dataset.codexppSlashFavoriteSelectionTouched = "true";
      scroller.scrollLeft = 0;
      const targetTop = sectionTop(scroller, section.group);
      const adjustedTop =
        sections.indexOf(section) > 0
          ? Math.min(targetTop + 1, scroller.scrollHeight - scroller.clientHeight)
          : targetTop;
      allowProgrammaticScroll(scroller, adjustedTop);
      const topbar = scroller.previousElementSibling;
      if (topbar instanceof HTMLElement) {
        topbar.dataset.forcedActiveSection = section.key;
      }
      updateTopbar(scroller, sections);
      animateScrollTop(
        scroller,
        adjustedTop,
        () => updateTopbar(scroller, sections),
        () => {
          menu?.removeAttribute(PROGRAM_SCROLL_ATTR);
          if (topbar instanceof HTMLElement) delete topbar.dataset.forcedActiveSection;
          updateTopbar(scroller, sections);
        },
      );
      updateTopbar(scroller, sections);
    };

    const sectionTop = (scroller, group) => {
      const target =
        scroller.scrollTop +
        group.getBoundingClientRect().top -
        scroller.getBoundingClientRect().top;
      return Math.max(0, Math.min(target, scroller.scrollHeight - scroller.clientHeight));
    };

    const cancelScrollAnimation = (scroller) => {
      const animation = scrollAnimations.get(scroller);
      if (!animation) return;
      cancelAnimationFrame(animation.frame);
      window.clearTimeout(animation.timer);
      scrollAnimations.delete(scroller);
    };

    const animateScrollTop = (scroller, targetTop, onStep, onDone) => {
      cancelScrollAnimation(scroller);
      const startTop = scroller.scrollTop;
      const delta = targetTop - startTop;
      if (Math.abs(delta) < 1) {
        scroller.scrollTop = targetTop;
        onStep?.();
        onDone?.();
        return;
      }
      const start = performance.now();
      const duration = 260;
      const scheduleTick = () => {
        const animation = { frame: 0, timer: 0 };
        const run = (now = performance.now()) => {
          if (scrollAnimations.get(scroller) !== animation) return;
          cancelAnimationFrame(animation.frame);
          window.clearTimeout(animation.timer);
          tick(now);
        };
        animation.frame = requestAnimationFrame(run);
        animation.timer = window.setTimeout(() => run(performance.now()), 16);
        scrollAnimations.set(scroller, animation);
      };
      const tick = (now) => {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        scroller.scrollTop = startTop + delta * eased;
        onStep?.();
        if (progress < 1) {
          scheduleTick();
        } else {
          scrollAnimations.delete(scroller);
          onDone?.();
        }
      };
      scheduleTick();
    };

    // Scroll only reads section geometry; row decoration belongs to content scans.
    const updateTopbar = (scroller, sections = sectionCache.get(scroller) || []) => {
      const topbar = scroller.previousElementSibling;
      if (!(topbar instanceof HTMLElement) || !topbar.hasAttribute(TOPBAR_ATTR)) return;
      if (!(topbar instanceof HTMLElement) || sections.length === 0) return;
      const threshold = scroller.scrollTop + 4;
      let active = sections[0];
      for (const section of sections) {
        if (sectionTop(scroller, section.group) <= threshold) active = section;
      }
      if (topbar.dataset.forcedActiveSection) {
        active =
          sections.find((section) => section.key === topbar.dataset.forcedActiveSection) ||
          active;
      }
      const title = topbar.querySelector(`[${SECTION_TITLE_ATTR}]`);
      setTopbarTitle(title, active.title);
      topbar.dataset.activeSection = active.key;
      topbar.style.setProperty("--codexpp-section-color", active.color);
      topbar
        .querySelectorAll(`[${SECTION_ICON_ATTR}]`)
        .forEach((button) =>
          button.setAttribute(
            "data-active",
            button.getAttribute(SECTION_ICON_ATTR) === active.key ? "true" : "false",
          ),
        );
    };

    const enhanceMenu = (menu) => {
      if (!isSlashMenu(menu)) {
        cleanupMenu(menu);
        return;
      }
      menu.setAttribute(MENU_ATTR, "true");
      menu.closest('[data-composer-overlay-floating-ui="true"]')?.setAttribute(OVERLAY_ATTR, "true");
      pruneMenuNoise(menu);
      if (isEmptySlashMenu(menu)) {
        menu.querySelectorAll(`[${TOPBAR_ATTR}]`).forEach((node) => node.remove());
        return;
      }
      const scroller = menu.querySelector(".vertical-scroll-fade-mask");
      if (!(scroller instanceof HTMLElement)) {
        menu.querySelectorAll(`[${TOPBAR_ATTR}]`).forEach((node) => node.remove());
        return;
      }
      scroller.scrollLeft = 0;
      const topbar = buildTopbar(menu, scroller);
      groupSections(scroller);
      syncFavoritesSection(scroller);
      const sections = groupSections(scroller);
      renderTopbarIcons(topbar, sections);
      updateTopbar(scroller, sections);
      ensureInitialFavoriteSelection(scroller);
      reconcileFavoriteSelection(scroller);
      if (!scrollHandlers.has(scroller)) {
        const handler = () => {
          enforceHoverScrollFreeze(scroller);
          updateTopbar(scroller);
        };
        scroller.addEventListener("scroll", handler, { passive: true });
        scrollHandlers.set(scroller, handler);
      }
      hoverScrollStateFor(scroller).lastTop = scroller.scrollTop;
      if (!pointerHandlers.has(scroller)) {
        const handler = (event) => {
          if (menu.hasAttribute(PROGRAM_SCROLL_ATTR)) return;
          if (event.type === "pointermove") {
            if (!menu.hasAttribute(HOVER_SUPPRESS_ATTR)) {
              menu.setAttribute(INPUT_MODE_ATTR, "pointer");
            }
            return;
          }
          clearHoverScrollFreeze(scroller);
          menu.setAttribute(INPUT_MODE_ATTR, "pointer");
        };
        scroller.addEventListener("pointermove", handler, { passive: true });
        scroller.addEventListener("pointerdown", handler, { passive: true });
        pointerHandlers.set(scroller, handler);
      }
      if (!wheelHandlers.has(scroller)) {
        const handler = () => clearHoverScrollFreeze(scroller);
        scroller.addEventListener("wheel", handler, { passive: true });
        wheelHandlers.set(scroller, handler);
      }
      if (!hoverGuardHandlers.has(scroller)) {
        const handler = (event) => {
          stopHoverSelectionEvent(menu, event);
        };
        HOVER_GUARD_EVENTS.forEach((type) => scroller.addEventListener(type, handler, true));
        hoverGuardHandlers.set(scroller, handler);
      }
    };

    const activeSlashMenu = () =>
      Array.from(document.querySelectorAll(`[${MENU_ATTR}="true"]`)).find(
        (menu) =>
          menu instanceof HTMLElement &&
          menu.isConnected &&
          menu.querySelector(".vertical-scroll-fade-mask"),
      );

    installDocumentHoverGuard();
    Element.prototype.scrollIntoView = patchedScrollIntoView;

    const keyDigit = (event) => {
      const key = String(event.key || "");
      if (/^[1-9]$/.test(key)) return Number(key);
      const code = String(event.code || "");
      const match = /^(?:Digit|Numpad)([1-9])$/.exec(code);
      return match ? Number(match[1]) : 0;
    };

    const onSectionShortcut = (event) => {
      const menu = activeSlashMenu();
      if (!(menu instanceof HTMLElement)) return;
      const scroller = menu.querySelector(".vertical-scroll-fade-mask");
      if (!(scroller instanceof HTMLElement)) return;

      if (handleFavoriteNavigationKey(event, scroller)) return;

      if (
        event.key === "ArrowDown" ||
        event.key === "ArrowUp" ||
        event.key === "Home" ||
        event.key === "End" ||
        event.key === "PageDown" ||
        event.key === "PageUp"
      ) {
        clearHoverScrollFreeze(scroller);
        allowSlashRowScrollIntoView();
        menu.setAttribute(INPUT_MODE_ATTR, "keyboard");
        return;
      }

      if (!(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return;
      const digit = keyDigit(event);
      activateSectionByDigit(scroller, digit, event);
    };

    const onSectionShortcutBridge = (event) => {
      const menu = activeSlashMenu();
      if (!(menu instanceof HTMLElement)) return;
      const scroller = menu.querySelector(".vertical-scroll-fade-mask");
      if (!(scroller instanceof HTMLElement)) return;
      activateSectionByDigit(scroller, Number(event.detail?.digit) || 0, event);
    };

    const activateSectionByDigit = (scroller, digit, event) => {
      if (!digit) return;
      const sections = groupSections(scroller);
      const section = sections[digit - 1];
      if (!section) return;
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation?.();
      scrollToSection(scroller, section, sections);
    };

    const scan = () => {
      scanFrame = 0;
      nativeSlashEntryGeneration++;
      for (const scroller of scrollHandlers.keys()) {
        if (!scroller.isConnected) cleanupScroller(scroller);
      }
      try {
        pruneHomeContentNoise();
      } catch {
        // Ignore transient DOM shapes while Codex is replacing the slash panel.
      }
      document
        .querySelectorAll('[data-composer-overlay-floating-ui="true"]')
        .forEach((overlay) => {
          if (!(overlay instanceof HTMLElement)) return;
          try {
            pruneOverlayNoise(overlay);
            markOverlayNoise(overlay);
          } catch {
            // Keep the observer alive if Codex swaps the overlay mid-scan.
          }
        });
      document
        .querySelectorAll('[data-composer-overlay-floating-ui="true"] > *')
        .forEach((menu) => {
          if (!(menu instanceof HTMLElement)) return;
          try {
            enhanceMenu(menu);
          } catch {
            // Keep scanning other candidates.
          }
        });
    };

    const scheduleScan = () => {
      if (scanFrame || scanTimer) return;
      const run = () => {
        if (scanFrame) cancelAnimationFrame(scanFrame);
        if (scanTimer) window.clearTimeout(scanTimer);
        scanFrame = 0;
        scanTimer = 0;
        scan();
      };
      scanFrame = requestAnimationFrame(run);
      scanTimer = window.setTimeout(run, 60);
    };

    const scheduleSlashWork = () => {
      scheduleHomeContentPrune();
      scheduleHardPruneNoise();
      scheduleScan();
    };

    const onComposerInput = (event) => {
      if (event.target instanceof Element && event.target.closest('.ProseMirror[contenteditable="true"], [data-composer-overlay-floating-ui]')) {
        scheduleSlashWork();
      }
    };
    scan();
    observer = new MutationObserver((records) => {
      if (mutationsAffect(records, '.ProseMirror[contenteditable="true"], [data-composer-overlay-floating-ui], ' + NAV_NOISE_SELECTOR)) {
        scheduleSlashWork();
      }
    });
    observer.observe(document.body, OBSERVER_OPTIONS);
    document.addEventListener("input", onComposerInput, true);
    document.addEventListener("keyup", onComposerInput, true);
    window.addEventListener("codexpp-slash-section-shortcut", onSectionShortcutBridge);
    window.addEventListener("keydown", onSectionShortcut, true);
    document.addEventListener("keydown", onSectionShortcut, true);

    return () => {
      disposed = true;
      document.removeEventListener("input", onComposerInput, true);
      document.removeEventListener("keyup", onComposerInput, true);
      window.removeEventListener("codexpp-slash-section-shortcut", onSectionShortcutBridge);
      window.removeEventListener("keydown", onSectionShortcut, true);
      document.removeEventListener("keydown", onSectionShortcut, true);
      observer.disconnect();
      cancelPendingFavoriteActivation();
      for (const timer of favoriteActivationTimers) window.clearTimeout(timer);
      favoriteActivationTimers.clear();
      if (scanFrame) cancelAnimationFrame(scanFrame);
      if (scanTimer) window.clearTimeout(scanTimer);
      if (homePruneFrame) cancelAnimationFrame(homePruneFrame);
      if (hardPruneTimer) window.clearTimeout(hardPruneTimer);
      for (const scroller of scrollHandlers.keys()) cleanupScroller(scroller);
      if (documentHoverGuard) {
        HOVER_GUARD_EVENTS.forEach((type) =>
          window.removeEventListener(type, documentHoverGuard, true),
        );
        HOVER_GUARD_EVENTS.forEach((type) =>
          document.removeEventListener(type, documentHoverGuard, true),
        );
        documentHoverGuard = null;
      }
      if (Element.prototype.scrollIntoView === patchedScrollIntoView) {
        Element.prototype.scrollIntoView = nativeScrollIntoView;
      }
      for (const animation of scrollAnimations.values()) {
        cancelAnimationFrame(animation.frame);
        window.clearTimeout(animation.timer);
      }
      scrollAnimations.clear();
      for (const timer of titleTimers.values()) window.clearTimeout(timer);
      titleTimers.clear();
      document
        .querySelectorAll(`[${FAVORITES_GROUP_ATTR}]`)
        .forEach((node) => node.remove());
      document.querySelectorAll(`.${FAVORITE_BUTTON_CLASS}`).forEach((node) => node.remove());
      document.querySelectorAll(`.${SKILL_COPY_CLASS}`).forEach((copy) => {
        if (!(copy instanceof HTMLElement) || !copy.parentElement) return;
        while (copy.firstChild) copy.parentElement.insertBefore(copy.firstChild, copy);
        copy.remove();
      });
      document.querySelectorAll(`[${TOPBAR_ATTR}]`).forEach((node) => node.remove());
      document
        .querySelectorAll(`[${MENU_ATTR}]`)
        .forEach((node) => node.removeAttribute(MENU_ATTR));
      document
        .querySelectorAll(`[${INPUT_MODE_ATTR}]`)
        .forEach((node) => node.removeAttribute(INPUT_MODE_ATTR));
      document
        .querySelectorAll(`[${PROGRAM_SCROLL_ATTR}]`)
        .forEach((node) => node.removeAttribute(PROGRAM_SCROLL_ATTR));
      document
        .querySelectorAll(`[${HOVER_SUPPRESS_ATTR}]`)
        .forEach((node) => node.removeAttribute(HOVER_SUPPRESS_ATTR));
      document
        .querySelectorAll(`[${OVERLAY_ATTR}]`)
        .forEach((node) => node.removeAttribute(OVERLAY_ATTR));
      document
        .querySelectorAll(`[${OVERLAY_NOISE_ATTR}]`)
        .forEach((node) => node.removeAttribute(OVERLAY_NOISE_ATTR));
      document
        .querySelectorAll(`[${SECTION_ATTR}]`)
        .forEach((node) => {
          node.removeAttribute(SECTION_ATTR);
          node.removeAttribute(SECTION_EMPTY_ATTR);
        });
      document
        .querySelectorAll(
          `[${FAVORITE_KEY_ATTR}], [${FAVORITE_CLONE_ATTR}], [${FAVORITE_SOURCE_SECTION_ATTR}], [${FAVORITE_DUPLICATE_HIDDEN_ATTR}]`,
        )
        .forEach((node) => {
          node.removeAttribute(FAVORITE_KEY_ATTR);
          node.removeAttribute(FAVORITE_CLONE_ATTR);
          node.removeAttribute(FAVORITE_SOURCE_SECTION_ATTR);
          node.removeAttribute(FAVORITE_DUPLICATE_HIDDEN_ATTR);
        });
      style.remove();
    };
  },

  /**
   * Add subtle grouped backgrounds behind project rows in the main sidebar.
   *
   * Codex's sidebar project rows are `div[role="listitem"]` nodes with
   * class `group/cwd` and an aria-label matching the child folder button.
   * We mark that row directly, then color the folder icon/title and any
   * unread indicator with the row's project theme.
   *
   * We only mark existing nodes and inject token-based CSS. No wrapping,
   * no synthetic click targets, and cleanup restores the original DOM.
   */
  "sidebar-project-backgrounds"(api) {
    const STYLE_ID = "codexpp-sidebar-project-backgrounds";
    const ATTR = "data-codexpp-sidebar-project-backgrounds";
    const COLOR_STORAGE_KEY = PROJECT_COLOR_STORAGE_KEY;
    const NATIVE_COLOR_MENU_ID = "better-ui-imropvement-ui:project-color";
    const ASIDE_SELECTOR = [
      "aside[data-app-shell-left-panel-appearance]",
      "aside.pointer-events-auto.relative.flex.overflow-hidden",
      "aside.pointer-events-auto.relative.flex.overflow-visible",
      "aside.pointer-events-auto.relative.flex",
    ].join(", ");
    const SIDEBAR_CANDIDATE_SELECTOR = [
      ASIDE_SELECTOR,
      "aside",
      "nav",
      "[role='navigation']",
      "[data-testid*='sidebar' i]",
      "[data-test*='sidebar' i]",
      "[class*='sidebar' i]",
    ].join(", ");
    const EXCLUDED_LABELS = new Set([
      "account",
      "automations",
      "get plus",
      "help",
      "new chat",
      "add new project",
      "collapse all",
      "filter sidebar chats",
      "performance boost",
      "pinned",
      "plugins",
      "projects",
      "rate limits",
      "search",
      "settings",
      "subway surfers",
      "ui improvements",
      "upgrade",
      "upgrade plan",
    ]);
    const PALETTE = projectThemePalette();
    window.__codexppSidebarProjectPalette = PALETTE;
    const colorPrefsCacheKey = "__codexppSidebarProjectColorPrefs";
    let colorPrefs = readColorPrefs();
    window[colorPrefsCacheKey] = colorPrefs;
    const patchedProjectActionHandles = new Map();
    let disposed = false;

    document.getElementById(STYLE_ID)?.remove();
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      [${ATTR}="row"] {
        position: relative !important;
        color-scheme: var(--bui-theme-scheme, inherit);
        border-radius: var(--bui-theme-radius) !important;
        background-color: var(--codexpp-project-background) !important;
        box-shadow: inset 0 0 0 var(--bui-theme-borderWidth) var(--codexpp-project-border) !important;
      }

      [${ATTR}="row"][style*="--codexpp-project-blue-token-override"] {
        --color-accent-blue: var(--codexpp-project-blue-token-override);
        --color-chart-blue: var(--codexpp-project-blue-token-override);
        --color-token-charts-blue: var(--codexpp-project-blue-token-override);
        --vscode-charts-blue: var(--codexpp-project-blue-token-override);
        --vscode-terminal-ansiBlue: var(--codexpp-project-blue-token-override);
        --vscode-terminal-ansiBrightBlue: var(--codexpp-project-blue-token-override);
      }

      [${ATTR}="row"][style*="--codexpp-project-link-token-override"] {
        --color-token-text-link-foreground: var(--codexpp-project-link-token-override);
        --color-token-text-link-active-foreground: var(--codexpp-project-link-token-override);
        --vscode-textLink-foreground: var(--codexpp-project-link-token-override);
        --vscode-textLink-activeForeground: var(--codexpp-project-link-token-override);
      }

      [${ATTR}="project-list"] {
        display: flex !important;
        flex-direction: column !important;
        gap: 4px !important;
      }

      [${ATTR}="row"]:hover {
        background-color: color-mix(in srgb, var(--codexpp-project-tint) var(--bui-theme-hoverOpacity), var(--codexpp-project-background)) !important;
      }

      [${ATTR}="icon"],
      [${ATTR}="title"] {
        color: var(--codexpp-project-text-color, var(--codexpp-project-tint, currentColor)) !important;
      }

      [${ATTR}="unread"] {
        background-color: var(--codexpp-project-tint, currentColor) !important;
        color: var(--codexpp-project-tint, currentColor) !important;
        fill: var(--codexpp-project-tint, currentColor) !important;
        stroke: var(--codexpp-project-tint, currentColor) !important;
      }

      [${ATTR}="row"] [class*="bg-token-charts-blue"],
      [${ATTR}="row"] [class*="bg-chart-blue"],
      [${ATTR}="row"] [class*="bg-token-accent"],
      [${ATTR}="row"] [class*="bg-token-link"],
      [${ATTR}="row"] [data-testid*="unread" i],
      [${ATTR}="row"] [aria-label*="unread" i] {
        background-color: var(--codexpp-project-tint, currentColor) !important;
      }

      [${ATTR}="row"] [class*="text-token-charts-blue"],
      [${ATTR}="row"] [class*="text-chart-blue"],
      [${ATTR}="row"] [class*="text-token-accent"],
      [${ATTR}="row"] [class*="text-token-link"],
      [${ATTR}="row"] [data-testid*="unread" i],
      [${ATTR}="row"] [aria-label*="unread" i] {
        color: var(--codexpp-project-tint, currentColor) !important;
        fill: var(--codexpp-project-tint, currentColor) !important;
        stroke: var(--codexpp-project-tint, currentColor) !important;
      }

      aside.pointer-events-auto.relative.flex.overflow-hidden
        [role="button"].hover\\:bg-token-list-hover-background:not(.group\\/folder-row),
      aside.pointer-events-auto.relative.flex.overflow-visible
        [role="button"].hover\\:bg-token-list-hover-background:not(.group\\/folder-row) {
        margin-inline: 4px !important;
        width: calc(100% - 8px) !important;
      }

    `;
    document.head.appendChild(style);

    const normalize = (value) =>
      String(value || "").replace(/\s+/g, " ").trim().toLowerCase();

    const mainSidebar = () => {
      const aside = document.querySelector(ASIDE_SELECTOR);
      return aside instanceof HTMLElement ? aside : null;
    };

    const labelFor = (node) =>
      normalize(
        node.getAttribute("aria-label") ||
          node.getAttribute("title") ||
          node.textContent ||
          "",
      ).replace(/\s*[⌘⇧⌥⌃^].*$/, "");

    const nativeProjectRowFor = (node) => {
      if (!(node instanceof HTMLElement)) return null;
      if (node.matches("[data-app-action-sidebar-project-row]")) return node;
      return node.querySelector("[data-app-action-sidebar-project-row]");
    };

    const projectLabelFor = (node) => {
      const nativeRow = nativeProjectRowFor(node);
      return normalize(
        nativeRow?.getAttribute("data-app-action-sidebar-project-label") ||
          node?.getAttribute?.("aria-label") ||
          nativeRow?.textContent ||
          node?.textContent ||
          "",
      );
    };

    const projectInfoFor = (node) => {
      const nativeRow = nativeProjectRowFor(node);
      const id = normalize(
        nativeRow?.getAttribute("data-app-action-sidebar-project-id") ||
          node?.getAttribute?.("data-app-action-sidebar-project-id") ||
          "",
      );
      return { id, label: projectLabelFor(node) };
    };

    const isProjectRow = (node) => {
      if (!(node instanceof HTMLElement)) return false;
      // Native identity is authoritative, including rows awaiting layout.
      if (nativeProjectRowFor(node)) return true;

      if (node.getAttribute("role") !== "listitem" || !node.classList.contains("group/cwd")) return false;

      const text = labelFor(node);
      if (!text || text.length < 2 || text.length > 80) return false;
      if (EXCLUDED_LABELS.has(text)) return false;

      const action = node.querySelector("[role='button'][aria-label]");
      return action instanceof HTMLElement && labelFor(action) === text;
    };

    const candidateRows = (sidebar) =>
      Array.from(sidebar.querySelectorAll("[data-app-action-sidebar-project-row], div[role='listitem'][aria-label]"))
        .map((node) => {
          if (!node.matches("[data-app-action-sidebar-project-row]")) return node;
          return node.closest("[data-sidebar-project-kind][data-sidebar-project-container-id]") ||
            node.closest("div[role='listitem'][aria-label]") || node;
        })
        .filter(isProjectRow)
        .filter((node, index, rows) => rows.indexOf(node) === index);

    const clearMarks = () => {
      document.querySelectorAll(`[${ATTR}]`).forEach((node) => {
        if (!(node instanceof Element)) return;
        node.removeAttribute(ATTR);
        node.removeAttribute("data-codexpp-sidebar-project-expanded");
        if ("style" in node) {
          node.style.removeProperty("--codexpp-project-tint");
          node.style.removeProperty("--codexpp-project-text-color");
          node.style.removeProperty("--codexpp-project-background");
          node.style.removeProperty("--codexpp-project-border");
          node.style.removeProperty("--codexpp-project-blue-token-override");
          node.style.removeProperty("--codexpp-project-link-token-override");
        }
      });
    };

    const preferenceKeysFor = (info) => [
      info?.id ? `id:${normalize(info.id)}` : "",
      projectKey(info?.label),
    ].filter(Boolean);

    const storedColorForProject = (info) => {
      for (const key of preferenceKeysFor(info)) {
        if (Object.prototype.hasOwnProperty.call(colorPrefs, key)) return colorPrefs[key];
      }
      return undefined;
    };

    const promoteColorPreferenceToId = (info, promotions) => {
      if (!info?.id || !info?.label) return;
      const idKey = `id:${normalize(info.id)}`;
      const labelKey = projectKey(info.label);
      if (
        Object.prototype.hasOwnProperty.call(colorPrefs, idKey) ||
        !Object.prototype.hasOwnProperty.call(colorPrefs, labelKey)
      ) {
        return;
      }
      promotions.push([idKey, labelKey]);
      colorPrefs[idKey] = colorPrefs[labelKey];
    };

    const paletteFor = (info) => {
      const stored = storedColorForProject(info);
      const match = PALETTE.find((color) => color.id === stored);
      if (match) return match;

      const text = normalize(info?.label || info?.id);
      let hash = 0;
      for (let i = 0; i < text.length; i += 1) {
        hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
      }
      return PALETTE[hash % 4];
    };

    const tintFor = (info) => paletteFor(info).value;

    const textColorFor = (info) => {
      const color = paletteFor(info);
      return color.textValue || color.value;
    };

    const blueTokenOverrideFor = (info) => {
      const color = paletteFor(info);
      return color.id === "blue" ? "" : color.value;
    };

    const linkTokenOverrideFor = (info) => {
      const color = paletteFor(info);
      return color.id === "blue" ? "" : textColorFor(info);
    };

    const markRows = (rows) => {
      reconcileProjectLists(rows);
      const promotions = [];
      for (const row of rows) {
        if (!(row instanceof HTMLElement)) continue;
        const info = projectInfoFor(row);
        const label = info.label;
        promoteColorPreferenceToId(info, promotions);
        if (storedColorForProject(info) === "none") {
          clearRowMarks(row);
          continue;
        }
        setAttr(row, ATTR, "row");
        setStyleVar(row, "--codexpp-project-tint", tintFor(info));
        setStyleVar(row, "--codexpp-project-text-color", textColorFor(info));
        setStyleVar(row, "--codexpp-project-background", `var(--codexpp-project-${paletteFor(info).id}-background)`);
        setStyleVar(row, "--codexpp-project-border", `var(--codexpp-project-${paletteFor(info).id}-border)`);
        setOptionalStyleVar(row, "--codexpp-project-blue-token-override", blueTokenOverrideFor(info));
        setOptionalStyleVar(row, "--codexpp-project-link-token-override", linkTokenOverrideFor(info));
        markProjectParts(row, label);
      }
      if (promotions.length) {
        // A manual selection or reset may have landed while we waited for the lock.
        persistColorPrefs((latest) => {
          for (const [id, label] of promotions) {
            if (!Object.hasOwn(latest, id) && Object.hasOwn(latest, label)) latest[id] = latest[label];
          }
        }, false);
      }
      patchProjectActionMenus(rows);
    };

    const reconcileProjectLists = (rows) => {
      const parents = new Set(
        rows
          .map((row) => row.parentElement)
          .filter((node) => node instanceof HTMLElement),
      );
      document.querySelectorAll(`[${ATTR}="project-list"]`).forEach((node) => {
        if (!parents.has(node)) node.removeAttribute(ATTR);
      });
      for (const parent of parents) {
        setAttr(parent, ATTR, "project-list");
      }
    };

    const projectKey = (label) => normalize(label);

    function readColorPrefs() {
      return api.storage.get(COLOR_STORAGE_KEY, {});
    }

    const refreshColors = () => {
      if (disposed) return;
      colorPrefs = readColorPrefs();
      window[colorPrefsCacheKey] = colorPrefs;
      apply();
      scheduleApply();
    };

    const persistColorPrefs = async (edit, manual = true) => {
      try {
        await api.projectColors.update(edit);
      } catch {
        api.log.warn("Project colors could not be saved");
        if (manual && !disposed) {
          const zh = isUiChinese();
          sessionThreadActions.showStorageError(zh
            ? "项目颜色未保存，请重新选择。"
            : "Project color wasn’t saved. Select the color again to retry.");
        }
        return;
      }
      if (disposed) return;
      refreshColors();
      window.dispatchEvent(new CustomEvent("codexpp-sidebar-project-colors-changed"));
    };

    const markProjectParts = (row, label) => {
      const nativeHeader = nativeProjectRowFor(row);
      const header = Array.from(row.querySelectorAll("[role='button'][aria-label]"))
        .find((node) => node instanceof HTMLElement && labelFor(node) === label);
      const target = nativeHeader || (header instanceof HTMLElement ? header : row.querySelector("[role='button'][aria-label]"));
      if (!(target instanceof HTMLElement)) return;

      target.querySelectorAll("svg").forEach((node) => {
        if (node instanceof SVGElement) setAttr(node, ATTR, "icon");
      });

      const title = Array.from(target.querySelectorAll("span"))
        .find((node) => node instanceof HTMLElement && normalize(node.textContent) === normalize(label));
      if (title instanceof HTMLElement) setAttr(title, ATTR, "title");

      row.querySelectorAll(
        [
          '[class*="bg-token-charts-blue"]',
          '[class*="bg-chart-blue"]',
          '[class*="bg-token-accent"]',
          '[class*="bg-token-link"]',
          '[class*="text-token-charts-blue"]',
          '[class*="text-chart-blue"]',
          '[class*="text-token-accent"]',
          '[class*="text-token-link"]',
          '[class*="unread" i]',
          '[data-testid*="unread" i]',
          '[aria-label*="unread" i]',
        ].join(", "),
      )
        .forEach((node) => {
          if (node instanceof HTMLElement) setAttr(node, ATTR, "unread");
        });
    };

    const reactFiberFor = (node) => {
      if (!(node instanceof HTMLElement)) return null;
      const key = Object.keys(node).find((item) => item.startsWith("__reactFiber$"));
      return key ? node[key] : null;
    };

    const projectActionsHandleFor = (row) => {
      const button = row.querySelector(
        "button[aria-haspopup='menu'], [role='button'][aria-haspopup='menu']",
      );
      let fiber = reactFiberFor(button);
      for (let depth = 0; fiber && depth < 48; depth += 1, fiber = fiber.return) {
        const handle = fiber.memoizedProps?.ref?.current;
        if (handle && typeof handle.getContextMenuItems === "function") return handle;
      }
      return null;
    };

    const nativeMenuMessage = (id, defaultMessage) => ({
      id: `betterUiImropvement.${id}`,
      defaultMessage,
      description: "Better UI Imropvement project color menu",
    });

    const nativeMenuLabels = () => {
      const isChinese = isUiChinese();
      if (!isChinese) {
        return {
          title: "Project color",
          auto: "Auto",
          none: "No color",
          blue: "Blue",
          green: "Green",
          yellow: "Yellow",
          red: "Red",
          pink: "Pink",
          purple: "Purple",
          gray: "Gray",
        };
      }
      return {
        title: "项目着色",
        auto: "自动",
        none: "无颜色",
        blue: "蓝色",
        green: "绿色",
        yellow: "黄色",
        red: "红色",
        pink: "粉色",
        purple: "紫色",
        gray: "灰色",
      };
    };

    const nativeColorSwatchIcon = (colorId) => {
      if (colorId === "none") {
        const svg = `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="10" cy="10" r="6.25" stroke="#8e8e93" stroke-width="1.5"/><path d="M5.6 14.4 14.4 5.6" stroke="#8e8e93" stroke-width="1.5" stroke-linecap="round"/></svg>`;
        return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
      }
      const mode = projectTheme.mode === "auto" ? (getComputedStyle(document.documentElement).colorScheme.includes("dark") ? "dark" : "light") : projectTheme.mode;
      const fill = projectTheme.variants[mode].colors[colorId]?.accent;
      const gradient = colorId === "auto"
        ? `<defs><linearGradient id="g" x1="3" y1="3" x2="17" y2="17" gradientUnits="userSpaceOnUse"><stop stop-color="#0285ff"/><stop offset=".34" stop-color="#04b84c"/><stop offset=".67" stop-color="#ffc300"/><stop offset="1" stop-color="#fa423e"/></linearGradient></defs>`
        : "";
      const svg = `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">${gradient}<circle cx="10" cy="10" r="6.25" fill="${fill || "url(#g)"}"/><circle cx="10" cy="10" r="6.25" stroke="#808080" stroke-opacity=".42"/></svg>`;
      return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
    };

    const setProjectColor = (info, colorId) => {
      const keys = preferenceKeysFor(info);
      return persistColorPrefs((latest) => {
        for (const key of keys) {
          if (colorId === "auto") delete latest[key];
          else latest[key] = colorId;
        }
      });
    };

    const appendProjectColorSubmenu = (items, info) => {
      if (!Array.isArray(items)) return items;
      if (items.some((item) => item?.id === NATIVE_COLOR_MENU_ID)) return items;
      const labels = nativeMenuLabels();
      const selected = storedColorForProject(info) || "auto";
      const options = ["auto", "none", ...PALETTE.map(({ id }) => id)];
      const submenu = options.map((colorId) => ({
        id: `${NATIVE_COLOR_MENU_ID}:${colorId}`,
        message: nativeMenuMessage(`projectColor.${colorId}`, labels[colorId]),
        icon: nativeColorSwatchIcon(colorId),
        checked: selected === colorId,
        onSelect: () => setProjectColor(info, colorId),
      }));
      const item = {
        id: NATIVE_COLOR_MENU_ID,
        message: nativeMenuMessage("projectColor", labels.title),
        icon: nativeColorSwatchIcon("auto"),
        submenu,
      };
      const next = [...items];
      const destructiveIndex = next.findIndex((entry) =>
        /(?:remove|delete).*(?:project|workspace|folder)|(?:project|workspace|folder).*(?:remove|delete)/i
          .test(String(entry?.id || "")),
      );
      const insertAt = destructiveIndex > 0 && next[destructiveIndex - 1]?.type === "separator"
        ? destructiveIndex - 1
        : destructiveIndex >= 0
          ? destructiveIndex
          : next.length;
      next.splice(insertAt, 0, item);
      return next;
    };

    const restoreProjectActionHandle = (handle, record) => {
      if (handle?.getContextMenuItems === record.wrapped) {
        handle.getContextMenuItems = record.original;
      }
      patchedProjectActionHandles.delete(handle);
    };

    const patchProjectActionMenus = (rows) => {
      const activeHandles = new Set();
      for (const row of rows) {
        const handle = projectActionsHandleFor(row);
        if (!handle) continue;
        activeHandles.add(handle);
        const info = projectInfoFor(row);
        let record = patchedProjectActionHandles.get(handle);
        if (record && handle.getContextMenuItems === record.wrapped) {
          record.info = info;
          continue;
        }
        if (record) patchedProjectActionHandles.delete(handle);
        const original = handle.getContextMenuItems;
        record = { info, original, wrapped: null };
        record.wrapped = function betterUiImropvementProjectColorMenuItems(...args) {
          const items = record.original.apply(this, args);
          return appendProjectColorSubmenu(items, record.info);
        };
        try {
          handle.getContextMenuItems = record.wrapped;
          if (handle.getContextMenuItems === record.wrapped) {
            patchedProjectActionHandles.set(handle, record);
          }
        } catch (e) {
          api.log.warn("project color native menu hook unavailable", e);
        }
      }
      for (const [handle, record] of patchedProjectActionHandles) {
        if (!activeHandles.has(handle)) restoreProjectActionHandle(handle, record);
      }
    };

    let activeSidebar = null;
    const apply = () => {
      const sidebar = mainSidebar();
      activeSidebar = sidebar instanceof HTMLElement ? sidebar : null;
      if (!sidebar) {
        return;
      }

      const rows = candidateRows(sidebar);
      reconcileMarkedRows(rows);
      markRows(rows);
      if (apply._lastCount !== rows.length) {
        apply._lastCount = rows.length;
        api.log.info("sidebar project backgrounds marked rows", {
          count: rows.length,
          labels: rows.slice(0, 8).map(projectLabelFor),
        });
      }
    };

    const reconcileMarkedRows = (rows) => {
      const active = new Set(rows);
      document.querySelectorAll(`[${ATTR}="row"]`).forEach((row) => {
        if (!(row instanceof HTMLElement)) return;
        if (active.has(row) && row.isConnected) return;
        clearRowMarks(row);
      });
    };

    const clearRowMarks = (row) => {
      row.removeAttribute(ATTR);
      row.removeAttribute("data-codexpp-sidebar-project-expanded");
      row.style.removeProperty("--codexpp-project-tint");
      row.style.removeProperty("--codexpp-project-text-color");
      row.style.removeProperty("--codexpp-project-background");
      row.style.removeProperty("--codexpp-project-border");
      row.style.removeProperty("--codexpp-project-blue-token-override");
      row.style.removeProperty("--codexpp-project-link-token-override");
      row.querySelectorAll(`[${ATTR}]`).forEach((node) => node.removeAttribute(ATTR));
    };

    const setAttr = (node, name, value) => {
      if (node.getAttribute(name) !== value) node.setAttribute(name, value);
    };

    const setStyleVar = (node, name, value) => {
      if (node.style.getPropertyValue(name) !== value) node.style.setProperty(name, value);
    };

    const setOptionalStyleVar = (node, name, value) => {
      if (value) setStyleVar(node, name, value);
      else if (node.style.getPropertyValue(name)) node.style.removeProperty(name);
    };

    let scheduled = false;
    let scheduleTimer = 0;
    const runScheduledApply = () => {
      if (!scheduled) return;
      scheduled = false;
      if (scheduleTimer) {
        window.clearTimeout(scheduleTimer);
        scheduleTimer = 0;
      }
      if (disposed) return;
      apply();
    };

    const scheduleApply = (delay = 140) => {
      if (disposed || scheduleTimer) return;
      scheduled = true;
      scheduleTimer = window.setTimeout(runScheduledApply, delay);
    };

    const scheduleApplyForMutations = (records) => {
      if (disposed) return;
      const sidebar = activeSidebar?.isConnected ? activeSidebar : null;
      const relevant = records.some((record) => {
        const target = record.target instanceof Element
          ? record.target
          : record.target?.parentElement;
        if (sidebar && target instanceof Element && (target === sidebar || sidebar.contains(target))) {
          return true;
        }
        return [...record.addedNodes, ...record.removedNodes].some((node) =>
          node instanceof Element && (
            node.matches?.(ASIDE_SELECTOR) ||
            node.querySelector?.(ASIDE_SELECTOR) ||
            node.hasAttribute?.("data-app-action-sidebar-project-id") ||
            node.querySelector?.("[data-app-action-sidebar-project-id]")
          ),
        );
      });
      if (relevant) scheduleApply();
    };

    apply();
    scheduleApply();
    const retryTimers = [250, 1000, 2500].map((delay) =>
      window.setTimeout(scheduleApply, delay),
    );
    const observer = new MutationObserver(scheduleApplyForMutations);
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: [
        "aria-label",
        "data-app-action-sidebar-project-collapsed",
        "data-app-action-sidebar-project-id",
        "data-app-action-sidebar-project-label",
        "data-app-action-sidebar-project-row",
        "role",
      ],
      childList: true,
      subtree: true,
    });
    const unsubscribeColors = api.projectColors.subscribe(refreshColors);
    const onWindowFocus = () => scheduleApply();
    const onVisibilityChange = () => scheduleApply();
    window.addEventListener("focus", onWindowFocus);
    document.addEventListener("visibilitychange", onVisibilityChange);

    api.log.info("sidebar project backgrounds active");

    return () => {
      disposed = true;
      observer.disconnect();
      if (scheduleTimer) window.clearTimeout(scheduleTimer);
      retryTimers.forEach((timer) => window.clearTimeout(timer));
      window.removeEventListener("focus", onWindowFocus);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      unsubscribeColors();
      for (const [handle, record] of patchedProjectActionHandles) {
        restoreProjectActionHandle(handle, record);
      }
      clearMarks();
      style.remove();
    };
  },

  /**
   * Apply the selected project color to native conversation rows.
   * Codex owns the list, ordering, and filtering; this feature only adds
   * reversible visual marks to rows carrying the native sidebar attributes.
   */
  "sidebar-conversation-colors"(api) {
    const STYLE_ID = "codexpp-sidebar-conversation-colors";
    const ATTR = "data-codexpp-sidebar-conversation-color";
    const COLOR_STORAGE_KEY = PROJECT_COLOR_STORAGE_KEY;
    const COLOR_EVENT = "codexpp-sidebar-project-colors-changed";
    const PALETTE_CACHE_KEY = "__codexppSidebarProjectPalette";
    const ASIDE_SELECTOR = [
      "aside[data-app-shell-left-panel-appearance]",
      "aside.pointer-events-auto.relative.flex.overflow-hidden",
      "aside.pointer-events-auto.relative.flex.overflow-visible",
      "aside.pointer-events-auto.relative.flex",
    ].join(", ");
    const THREAD_SELECTOR = "[data-app-action-sidebar-thread-row], [role='button']:has([data-thread-title='true'])";
    const PROJECT_SELECTOR = "[data-app-action-sidebar-project-row]";
    const PROJECT_LIST_SELECTOR = "[data-app-action-sidebar-project-list-id]";
    const PROJECT_ID_ATTRS = [
      "data-app-action-sidebar-project-id",
      "data-project-id",
    ];
    const PROJECT_LABEL_ATTRS = [
      "data-app-action-sidebar-project-label",
      "data-project-name",
    ];
    const PALETTE_FALLBACK = projectThemePalette();
    let disposed = false;
    let activeSidebar = null;
    let applyTimer = 0;
    let colorEventHandler = null;
    let colorPrefs = {};
    const membershipKeys = ["thread-project-assignments", "local-projects", "projectless-thread-ids"]
      .map(key => ["vscode", "get-global-state", JSON.stringify({ key })]);
    let membershipClient = null, unsubscribeMembership;

    document.getElementById(STYLE_ID)?.remove();
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      [${ATTR}="row"] {
        position: relative !important;
        color-scheme: var(--bui-theme-scheme, inherit);
        box-sizing: border-box !important;
        border-inline-start: 0 !important;
        border-radius: max(8px, var(--bui-theme-radius, 8px)) !important;
        transition: background-color 140ms ease, box-shadow 140ms ease;
        background-color: color-mix(
          in srgb,
          var(--codexpp-project-tint, var(--color-token-text-secondary)) var(--bui-theme-conversationOpacity),
          transparent
        ) !important;
      }

      [${ATTR}="row"]:hover {
        background-color: color-mix(
          in srgb,
          var(--codexpp-project-tint, var(--color-token-text-secondary)) var(--bui-theme-conversationHoverOpacity),
          transparent
        ) !important;
      }

      [${ATTR}="row"][aria-selected="true"],
      [${ATTR}="row"][data-app-action-sidebar-thread-selected="true"],
      [${ATTR}="row"][data-app-action-sidebar-thread-active="true"] {
        background-color: color-mix(
          in srgb,
          var(--codexpp-project-tint, var(--color-token-text-secondary)) var(--bui-theme-conversationActiveOpacity),
          transparent
        ) !important;
        box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--codexpp-project-tint) 24%, transparent) !important;
      }

      @media (prefers-reduced-motion: reduce) {
        [${ATTR}="row"] { transition: none; }
      }
    `;
    document.head.appendChild(style);

    const normalize = (value) =>
      String(value || "").replace(/\s+/g, " ").trim().toLowerCase();

    const mainSidebar = () => {
      const aside = document.querySelector(ASIDE_SELECTOR);
      return aside instanceof HTMLElement ? aside : null;
    };

    const attrValue = (node, names) => {
      for (const name of names) {
        const value = node?.getAttribute?.(name);
        if (value) return value.trim();
      }
      return "";
    };

    const projectInfo = (node) => {
      if (!(node instanceof HTMLElement)) return null;
      const id = attrValue(node, PROJECT_ID_ATTRS);
      const label = attrValue(node, PROJECT_LABEL_ATTRS) ||
        normalize(
          node.getAttribute("aria-label") ||
          node.getAttribute("title") ||
          node.querySelector("[role='button'][aria-label]")?.getAttribute("aria-label") ||
          "",
        );
      if (!id && !label) return null;
      return {
        id,
        label,
        key: id ? `id:${normalize(id)}` : `label:${normalize(label)}`,
      };
    };

    const projectIndex = (sidebar) => {
      const byId = new Map();
      const byList = new Map();
      for (const row of sidebar.querySelectorAll(PROJECT_SELECTOR)) {
        const info = projectInfo(row);
        if (!info) continue;
        if (info.id) byId.set(normalize(info.id), info);
        const list = row.querySelector(PROJECT_LIST_SELECTOR);
        const listId = attrValue(list, ["data-app-action-sidebar-project-list-id"]);
        if (listId) byList.set(normalize(listId), info);
      }
      for (const list of sidebar.querySelectorAll(PROJECT_LIST_SELECTOR)) {
        const listId = attrValue(list, ["data-app-action-sidebar-project-list-id"]);
        if (!listId || byList.has(normalize(listId))) continue;
        const row = list.closest(PROJECT_SELECTOR);
        const info = projectInfo(row);
        if (info) byList.set(normalize(listId), info);
      }
      const pinned = sidebar.querySelector('[data-app-action-sidebar-thread-pinned="true"]');
      const client = pinned ? sessionThreadActions.queryClientForRow(pinned) : null;
      if (client !== membershipClient) {
        unsubscribeMembership?.();
        membershipClient = client;
        unsubscribeMembership = client?.getQueryCache?.().subscribe(({ type, query }) => {
          if ((type === "updated" || type === "removed") && membershipKeys.some(key =>
            key.every((part, i) => query.queryKey[i] === part))) scheduleApply();
        });
      }
      const [assignments, localProjects, projectless] = membershipKeys.map(key => client?.getQueryData?.(key)?.value);
      return { byId, byList, assignments, localProjects, projectless: new Set(Array.isArray(projectless) ? projectless : []) };
    };

    const pinnedProjectInfo = (thread, index) => {
      if (thread.getAttribute("data-app-action-sidebar-thread-pinned") !== "true" ||
          thread.getAttribute("data-app-action-sidebar-thread-host-id") !== "local") return null;
      const key = thread.getAttribute("data-app-action-sidebar-thread-id");
      if (!key?.startsWith("local:")) return null;
      // A newly pinned chat may still have its temporary key after persistence.
      const threadId = key.startsWith("local:client-new-thread:")
        ? sessionThreadActions.localThreadIdForRow(thread)
        : key.slice("local:".length);
      if (!threadId) return null;
      if (index.projectless.has(threadId)) return false;
      const id = index.assignments?.[threadId]?.projectId;
      if (typeof id !== "string" || !id) return null;
      const local = index.localProjects?.[id];
      return index.byId.get(normalize(id)) || index.byId.get(normalize(local?.chatGptBacking?.projectId)) ||
        { id, label: local?.name || "", key: `id:${normalize(id)}` };
    };

    const secondaryProjectInfo = (thread) => {
      const secondary = Array.from(
        thread.querySelectorAll('[data-thread-secondary-title="true"]'),
      ).find((node) => {
        const icon = node.querySelector("svg");
        const viewBox = icon?.getAttribute("viewBox") || "";
        const width = icon?.getAttribute("width") || "";
        return viewBox === "0 0 16 16" || width === "16";
      });
      const label = normalize(secondary?.textContent || "");
      return label
        ? { id: "", label, key: `label:${label}` }
        : null;
    };

    const reactProjectInfo = (thread) => {
      const fiberKey = Object.getOwnPropertyNames(thread).find((name) =>
        name.startsWith("__reactFiber$"),
      );
      let fiber = fiberKey ? thread[fiberKey] : null;
      const visited = new Set();

      // Local rows expose hover-card project ids; cloud conversation rows
      // expose conversationId/projectId instead. Labels alone can be working
      // directory basenames and must not be treated as membership.
      while (fiber && fiber.type !== "aside" && !visited.has(fiber)) {
        visited.add(fiber);
        for (const props of [fiber.memoizedProps, fiber.pendingProps]) {
          if (!props || typeof props !== "object") continue;
          if (typeof props.conversationId === "string" && "projectId" in props) {
            const id = typeof props.projectId === "string" ? props.projectId.trim() : "";
            return id ? { id, label: "", key: `id:${normalize(id)}` } : false;
          }
          if (props.isProjectlessHoverCard === true) return false;
          const id = typeof props.hoverCardProjectId === "string"
            ? props.hoverCardProjectId.trim()
            : "";
          const label = typeof props.hoverCardProjectLabel === "string"
            ? props.hoverCardProjectLabel.trim()
            : "";
          if (id) {
            return {
              id,
              label,
              key: `id:${normalize(id)}`,
            };
          }
          if (label) return false;
        }
        fiber = fiber.return;
      }
      return null;
    };

    const projectForThread = (thread, index) => {
      // Expanded projects already have one shared project background.
      if (thread.closest("[data-sidebar-project-kind][data-sidebar-project-container-id], [data-app-action-sidebar-project-row], [data-app-action-sidebar-project-list-id], .group\\/cwd")) return null;
      const nestedProject = thread.closest(PROJECT_SELECTOR);
      const nestedInfo = projectInfo(nestedProject);
      if (nestedInfo) return nestedInfo;

      const directId = attrValue(thread, PROJECT_ID_ATTRS);
      if (directId) return index.byId.get(normalize(directId)) || { id: directId, label: "", key: `id:${normalize(directId)}` };

      const list = thread.closest(PROJECT_LIST_SELECTOR);
      const listId = attrValue(list, ["data-app-action-sidebar-project-list-id"]);
      if (listId) return index.byList.get(normalize(listId)) || null;

      const directLabel = attrValue(thread, PROJECT_LABEL_ATTRS);
      if (directLabel) {
        const label = normalize(directLabel);
        return { id: "", label, key: `label:${label}` };
      }

      const assigned = pinnedProjectInfo(thread, index);
      if (assigned === false) return null;
      if (assigned) return assigned;
      const reactInfo = reactProjectInfo(thread);
      if (reactInfo === false) return null;
      if (reactInfo) return index.byId.get(normalize(reactInfo.id)) || reactInfo;

      // Newer Codex builds render the project as a folder-marked secondary
      // title inside each thread row instead of exposing project row nodes.
      return secondaryProjectInfo(thread);
    };

    const readColorPrefs = () => api.storage.get(COLOR_STORAGE_KEY, {});

    colorPrefs = readColorPrefs();

    const storedColorFor = (info) =>
      (info.id && colorPrefs[`id:${normalize(info.id)}`]) || colorPrefs[normalize(info.label)];

    const paletteFor = (info) => {
      const palette = Array.isArray(window[PALETTE_CACHE_KEY]) && window[PALETTE_CACHE_KEY].length
        ? window[PALETTE_CACHE_KEY]
        : PALETTE_FALLBACK;
      const storedId = storedColorFor(info);
      const selected = palette.find((item) => item.id === storedId);
      if (selected) return selected;
      const seed = normalize(info.label || info.id);
      let hash = 0;
      for (let i = 0; i < seed.length; i += 1) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
      return palette[hash % Math.min(4, palette.length)];
    };

    const clearRow = (row) => {
      row.removeAttribute(ATTR);
      row.style.removeProperty("--codexpp-project-tint");
    };

    const apply = () => {
      if (disposed) return;
      const sidebar = mainSidebar();
      activeSidebar = sidebar;
      if (!sidebar) return;
      const index = projectIndex(sidebar);
      const active = new Set();
      for (const thread of sidebar.querySelectorAll(THREAD_SELECTOR)) {
        if (!(thread instanceof HTMLElement)) continue;
        const info = projectForThread(thread, index);
        if (!info) {
          clearRow(thread);
          continue;
        }
        if (storedColorFor(info) === "none") {
          clearRow(thread);
          continue;
        }
        const palette = paletteFor(info);
        if (thread.getAttribute(ATTR) !== "row") thread.setAttribute(ATTR, "row");
        if (thread.style.getPropertyValue("--codexpp-project-tint") !== palette.value) {
          thread.style.setProperty("--codexpp-project-tint", palette.value);
        }
        active.add(thread);
      }
      sidebar.querySelectorAll(`[${ATTR}="row"]`).forEach((row) => {
        if (row instanceof HTMLElement && !active.has(row)) clearRow(row);
      });
    };

    const scheduleApply = (delay = 100) => {
      if (disposed || applyTimer) return;
      applyTimer = window.setTimeout(() => {
        applyTimer = 0;
        apply();
      }, delay);
    };

    const observer = new MutationObserver((records) => {
      const sidebar = activeSidebar?.isConnected ? activeSidebar : mainSidebar();
      if (!sidebar) return scheduleApply();
      const relevant = records.some((record) => {
        const target = record.target instanceof Element ? record.target : record.target?.parentElement;
        if (target instanceof Element && (target === sidebar || sidebar.contains(target))) return true;
        return [...record.addedNodes, ...record.removedNodes].some((node) =>
          node instanceof Element && (node.matches?.(ASIDE_SELECTOR) || node.querySelector?.(THREAD_SELECTOR) || node.querySelector?.(PROJECT_SELECTOR)),
        );
      });
      if (relevant) scheduleApply();
    });

    colorEventHandler = () => {
      colorPrefs = readColorPrefs();
      scheduleApply(0);
    };
    const unsubscribeColors = api.projectColors.subscribe(colorEventHandler);
    window.addEventListener(COLOR_EVENT, colorEventHandler);
    apply();
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: [
      "data-app-action-sidebar-project-id",
      "data-app-action-sidebar-project-label",
      "data-app-action-sidebar-project-list-id",
      "data-project-id",
      "data-project-name",
      "data-app-action-sidebar-thread-row",
      "data-app-action-sidebar-thread-id",
      "data-app-action-sidebar-thread-pinned",
      "data-thread-title",
    ] });

    return () => {
      disposed = true;
      observer.disconnect();
      if (applyTimer) window.clearTimeout(applyTimer);
      unsubscribeColors();
      if (colorEventHandler) window.removeEventListener(COLOR_EVENT, colorEventHandler);
      unsubscribeMembership?.();
      activeSidebar?.querySelectorAll(`[${ATTR}="row"]`).forEach((row) => {
        if (row instanceof HTMLElement) clearRow(row);
      });
      style.remove();
    };
  },

};

// ─────────────────────────────────────────────────────────────── helpers ──

function writeSnapshot(api, snap) {
  api.storage.set("usage:snapshot", snap);
}

function formatCreditAmount(value) {
  if (value == null) return null;
  const text = String(value).trim();
  if (!text) return null;
  const numeric = Number(text);
  return Number.isFinite(numeric) ? numeric.toFixed(1) : text;
}

function styleSidebarControl(button) {
  button.className = "cursor-interaction rounded-lg bg-token-foreground/5 text-token-text-primary hover:bg-primary-ghost-hover transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring";
  button.style.cssText = "display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;width:36px;height:40px;padding:3px 0;border:0;line-height:1.2;flex:none";
}

// Fixed artwork only. Quota values and account data always use textContent.
const USAGE_ICONS = {
  "5h": '<circle cx="10" cy="10" r="7.5"/><path d="M10 5.5V10l2.25 3.5"/>',
  weekly: '<rect x="2.75" y="4.25" width="14.5" height="13" rx="2.5"/><path d="M6.25 2.5V6m7.5-3.5V6M3 8.25h14M8.25 11h3.5l-2.1 4"/>',
  points: '<circle cx="12.25" cy="12.25" r="5.75"/><path d="M12.25 10v4.5M5 12.8a5.75 5.75 0 1 1 7.8-7.8"/>',
  reset: '<path d="M3 8a7.25 7.25 0 1 1 .75 5M3 3.5V8h4.5"/>',
};

// Click cycles the saved quota period. Hover shows its next reset without changing selection.
function renderUsageBox(api, snapshot, compact = false) {
  const zh = isUiChinese();
  const BASE_ORDER = ["5h", "weekly"];
  let order = [...BASE_ORDER];
  let kind = api.storage.get("usage:visible-kind", "5h");
  const syncOrder = (snap) => {
    const hasPoints = !!(
      snap?.points &&
      snap.points.value != null &&
      String(snap.points.value).trim() !== ""
    );
    order = hasPoints ? [...BASE_ORDER, "points"] : BASE_ORDER;
    if (![...BASE_ORDER, "points"].includes(kind)) {
      kind = "5h";
      api.storage.set("usage:visible-kind", kind);
    }
  };
  syncOrder(snapshot);

  const btn = document.createElement("button");
  btn.type = "button";
  // Leave enough room for the widest short reset label (Wed 00:00).
  btn.className =
    "flex w-auto min-w-0 shrink-0 items-center justify-center gap-1 rounded-md border border-token-border " +
    "px-2 py-1 text-xs cursor-interaction transition-colors " +
    "hover:bg-token-foreground/10";

  const left = document.createElement("span");
  left.className = "min-w-0 truncate";
  const right = document.createElement("span");
  right.className = "shrink-0 tabular-nums flex items-center gap-1";

  if (compact) {
    styleSidebarControl(btn);
    left.style.cssText = "font-size:9px;color:var(--color-text-tertiary,inherit)";
    right.style.cssText = "font-size:12px;font-weight:600;letter-spacing:-.3px";
  }

  btn.append(left, right);
  const showIcon = (name) => {
    if (left.dataset.usageIcon === name) return;
    btn.style.gap = compact ? "2px" : "6px";
    left.dataset.usageIcon = name;
    left.className = "flex shrink-0 items-center justify-center";
    left.innerHTML = `<svg aria-hidden="true" width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">${USAGE_ICONS[name]}</svg>`;
  };
  const showLabel = (text) => {
    btn.style.gap = compact ? "1px" : "4px";
    delete left.dataset.usageIcon;
    left.className = "truncate";
    setText(left, text);
  };

  const setText = (node, text) => {
    if (node.textContent !== text) node.textContent = text;
  };
  const setClass = (node, className) => {
    if (node.className !== className) node.className = className;
  };
  const singleRightSpan = () => {
    let child = right.firstElementChild;
    if (!(child instanceof HTMLSpanElement)) {
      child = document.createElement("span");
      right.replaceChildren(child);
      return child;
    }
    while (child.nextSibling) child.nextSibling.remove();
    return child;
  };

  /** Pull the entry for `kind` out of the live snapshot. */
  const entryFor = (snap, k) => {
    if (k === "5h") return snap.fiveHour;
    if (k === "weekly") return snap.weekly;
    return snap.points;
  };
  const isApiSnapshot = (snap) => !!snap?.apiMode || !!snap?.fiveHour?.apiMode;

  /** Apply colors + text for the *value* state (i.e. not hover). */
  const applyValueState = (snap) => {
    if (isApiSnapshot(snap)) {
      btn.classList.remove("bg-token-charts-red/10", "text-token-charts-red");
      btn.classList.add("bg-token-foreground/5", "text-token-text-primary");
      btn.classList.remove("text-danger");
      showLabel("API");
      right.replaceChildren();
      btn.title = "API";
      btn.setAttribute("aria-label", "API");
      return;
    }
    const entry = entryFor(snap, kind);
    const pct = entry?.pct;
    const remaining = typeof pct === "number" ? pct : null;
    const lowEnergy = typeof remaining === "number" && remaining < 15;

    btn.classList.toggle("bg-token-charts-red/10", lowEnergy);
    btn.classList.toggle("text-token-charts-red", lowEnergy);
    btn.classList.toggle("bg-token-foreground/5", !lowEnergy);
    btn.classList.toggle("text-token-text-primary", !lowEnergy);
    if (compact) btn.classList.toggle("text-danger", lowEnergy);

    const value = kind === "points" ? formatCreditAmount(entry?.value) || "—"
      : remaining == null ? "—" : `${remaining}%`;
    const label = kind === "5h" ? (zh ? "5 小时剩余额度" : "5-hour remaining")
      : kind === "weekly" ? (zh ? "每周剩余额度" : "Weekly remaining") : (zh ? "剩余点数" : "Credits");
    const reset = kind === "points" ? "" : ` · ${zh ? "重置" : "Resets"}: ${entry?.resetAt || "—"}`;
    btn.title = `${label}: ${value}${reset}\n${zh ? "点击切换额度类型" : "Click to switch usage type"}`;
    btn.setAttribute("aria-label", btn.title);

    showIcon(kind);
    const pctEl = singleRightSpan();
    const unlimited = kind === "points" && (value === "无限" || value === "Unlimited");
    setText(pctEl, unlimited ? "∞" : value);
    setClass(pctEl, lowEnergy ? "font-medium" : "text-token-text-secondary");
    if (compact) pctEl.style.fontSize = value.length > 5 && !unlimited ? "9px" : "";
  };

  const applyHoverState = (snap) => {
    if (isApiSnapshot(snap) || kind === "points") return;
    const reset = entryFor(snap, kind)?.resetAt || "—";
    const parts = reset.match(/^(.*?)(\d{1,2}:\d{2})(.*)$/u);
    const day = parts ? `${parts[1].replace(/[,，]/g, "").trim()} ${parts[3].trim()}`.trim() : "";
    if (day) showLabel(day);
    else showIcon("reset");
    const t = singleRightSpan();
    setClass(t, "tabular-nums");
    setText(t, parts ? parts[2] : reset);
  };

  // Bind hover with a snapshot getter so handlers always see the latest.
  let currentSnap = snapshot;
  // While true, the cursor is *inside* the box but the user has clicked
  // since their last mouseleave — we suppress hover state until they
  // physically leave the element so the click's value state is sticky.
  let suppressHover = false;

  btn.addEventListener("mouseenter", () => {
    suppressHover = false;
    applyHoverState(currentSnap);
  });
  btn.addEventListener("mouseleave", () => {
    suppressHover = false;
    applyValueState(currentSnap);
  });
  btn.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    const i = order.indexOf(kind);
    kind = order[(i + 1) % order.length];
    api.storage.set("usage:visible-kind", kind);
    // Per the design: clicking shows the OTHER kind's value, even if the
    // cursor is still over the box.
    suppressHover = true;
    applyValueState(currentSnap);
  });

  // Initial paint.
  applyValueState(currentSnap);

  // Allow the parent to push fresh data without remounting us. We honour
  // the click-guard so refreshes don't reintroduce hover state mid-click.
  btn._refresh = (next) => {
    if (next === currentSnap) return;
    currentSnap = next;
    syncOrder(next);
    applyValueState(currentSnap);
    if (btn.matches(":hover") && !suppressHover) applyHoverState(currentSnap);
  };

  return btn;
}

function readFlag(api, id, fallback) {
  const v = api.storage.get(`feature:${id}`, undefined);
  return typeof v === "boolean" ? v : !!fallback;
}
function writeFlag(api, id, on) {
  api.storage.set(`feature:${id}`, !!on);
}

  const tweak = module.exports;
  const loaderApi = typeof api === "object" && api ? api : null;
  const baseApi = loaderApi || createBigPizzaRendererApi();
  const compatibleApi = createProjectColorCompatibleApi(baseApi);
  const codexSidebar = createCodexSidebarAdapter(compatibleApi);
  const rendererApi = Object.freeze({ ...compatibleApi, codexSidebar });
  installPinnedThreadIconStyle();
  if (!tweak || typeof tweak.start !== "function") {
    throw new Error("Better UI Imropvement entrypoint was not found");
  }

  if (loaderApi?.storage) {
    for (const id of FEATURE_IDS) {
      const key = `feature:${id}`;
      if (loaderApi.storage.get(key, undefined) !== undefined) continue;
      try {
        const legacy = localStorage.getItem(`better-ui-imropvement-ui-improvements:${key}`);
        if (legacy !== null) loaderApi.storage.set(key, JSON.parse(legacy));
      } catch {}
    }
  }

  let nativeChoicesPromise = null;
  let nativeChoicesStopped = false;
  let nativeChoiceFocus = null;
  const nativeChoiceRoots = new Map();
  const loadNativeChoices = () => nativeChoicesPromise ||= (async () => {
    for (const runtime of await currentAppRuntimes()) {
      const choices = cachedNativeChoices(runtime);
      if (choices) return choices;
    }
    const url = [...document.querySelectorAll('script[src], link[rel="modulepreload"]')]
      .map(node => node.src || node.href).find(value => /^app:\/\/[-]\/assets\/app-shared-[\w-]+\.js$/.test(value));
    if (!url) throw new Error("Codex UI module is unavailable");
    const source = await fetch(url).then(response => {
      if (!response.ok) throw new Error("Codex UI module could not be read");
      return response.text();
    });
    const module = await import(url);
    const React = module[nativeFactoryExport(source, ".createElement=function")]();
    const ReactDOM = module[nativeFactoryExport(source, ".createRoot=function")]();
    const { Menu, Dropdown } = choiceComponents(module);
    if (!React?.createElement || !ReactDOM?.createRoot || !Dropdown || !Menu) throw new Error("Codex dropdown components are unavailable");
    return { React, ReactDOM, Dropdown, Menu };
  })().catch(error => { nativeChoicesPromise = null; throw error; });

  function unmountNativeChoices(container) {
    for (const [select, record] of nativeChoiceRoots) {
      if (!container || container.contains(select)) {
        record.root.unmount();
        record.host.remove();
        select.hidden = false;
        nativeChoiceRoots.delete(select);
      }
    }
  }

  function mountNativeChoices(container) {
    for (const select of container.querySelectorAll("select")) {
      const current = nativeChoiceRoots.get(select);
      if (current) { current.render(); continue; }
      if (select.hidden) continue;
      select.hidden = true;
      const host = document.createElement("span");
      host.dataset.buiNativeChoice = "true";
      host.textContent = uiText("正在加载 Codex 选项…");
      select.before(host);
      void loadNativeChoices().then(runtime => {
        if (nativeChoicesStopped || !host.isConnected || !select.isConnected) return;
        const fail = error => {
          rendererApi.log.warn("Native Codex dropdown unavailable", error);
          queueMicrotask(() => {
            const record = nativeChoiceRoots.get(select);
            record?.root.unmount();
            nativeChoiceRoots.delete(select);
            host.remove();
            select.hidden = false;
          });
        };
        const root = runtime.ReactDOM.createRoot(host, { onUncaughtError: fail });
        const scope = select.closest("[data-bui-theme-editor], .better-ui-title-model-control");
        const label = select.getAttribute("aria-label");
        const focus = {
          beforeChange() { nativeChoiceFocus = { scope, label }; },
          onMount(node) {
            if (node && nativeChoiceFocus?.scope === scope && nativeChoiceFocus.label === label) {
              nativeChoiceFocus = null;
              node.focus({ preventScroll: true });
            }
          },
        };
        const record = { host, root, render: () => root.render(nativeChoiceElement(runtime, select, focus)) };
        nativeChoiceRoots.set(select, record);
        record.render();
      }).catch(error => {
        rendererApi.log.warn("Native Codex dropdown unavailable", error);
        host.remove();
        select.hidden = false;
      });
    }
  }

  let projectTheme;
  try { projectTheme = validateProjectTheme(rendererApi.storage.get(PROJECT_THEME_STORAGE_KEY, createProjectTheme())); }
  catch (error) { rendererApi.log.warn("Invalid saved project theme; using Codex preset", error); projectTheme = createProjectTheme(); }
  const projectThemeStyle = document.createElement("style");
  projectThemeStyle.id = PROJECT_THEME_STYLE_ID;
  document.getElementById(PROJECT_THEME_STYLE_ID)?.remove();
  document.head.appendChild(projectThemeStyle);
  const applyProjectTheme = () => { projectThemeStyle.textContent = `:root { ${projectThemeVariables(projectTheme)} }`; };
  applyProjectTheme();
  tweak.start.call(tweak, rendererApi);
  const features = FEATURE_IDS;
  const featureInfo = FEATURE_DEFINITIONS;
  const titleModelSettings = createTitleModelSettings({
    storage: rendererApi.storage,
    loadModels: () => sessionThreadActions.listTitleModels(),
    onChange: () => refreshTitleModelControls(),
    setTimer: (callback, delay) => window.setTimeout(callback, delay),
    clearTimer: (timer) => window.clearTimeout(timer),
  });
  let settingsScanTimer = 0;
  let nativeSettingsActive = false;
  let settingsObserver = null;
  let settingsPageHandle = null;
  const scheduleSettingsPanelInstall = () => {
    if (settingsScanTimer) return;
    settingsScanTimer = window.setTimeout(() => {
      settingsScanTimer = 0;
      installSettingsPanel();
    }, 100);
  };
  const handleSidecarSettingsSelect = (event) => {
    if (event?.detail?.id !== "better-ui-imropvement-ui") deactivateNativeSettingsPanel();
  };
  const handleNativeSettingsNavigation = (event) => {
    const target = event.target instanceof Element ? event.target.closest("button[data-settings-panel-slug]") : null;
    if (target && target.id !== "better-ui-imropvement-ui-native-settings-nav") deactivateNativeSettingsPanel();
  };
  if (loaderApi?.settings?.registerPage) {
    let languageDraft;
    settingsPageHandle = loaderApi.settings.registerPage({
      id: "main",
      title: uiText("界面增强"),
      titles: { zh: "界面增强", en: "Interface enhancements" },
      onLanguageChange: setUiLanguage,
      description: "",
      iconSvg: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg" class="icon-sm inline-block align-middle" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M9 3v18M9 9h12"/></svg>',
      render(root) {
        root.dataset.betterUiImropvementUiSettingsRoot = "true";
        root.innerHTML = settingsPanelHtml();
        const captureDraft = bindSettingsPanel(root, languageDraft);
        languageDraft = null;
        ensureSettingsStyle();
        refreshSettingsPanel(root);
        return (reason) => {
          if (reason?.languageChange) languageDraft = captureDraft?.();
          unmountNativeChoices(root);
          delete root.dataset.betterUiImropvementUiSettingsRoot;
          root.innerHTML = "";
        };
      },
    });
  } else {
    window.addEventListener("codex-sidecar-settings-select", handleSidecarSettingsSelect);
    document.addEventListener("click", handleNativeSettingsNavigation, true);
    settingsObserver = new MutationObserver(scheduleSettingsPanelInstall);
    settingsObserver.observe(document.documentElement, { childList: true, subtree: true });
    installSettingsPanel();
  }

  function featureDefault(id) {
    return featureInfo.find((item) => item.id === id)?.defaultEnabled ?? false;
  }

  function featureEnabled(id) {
    const meta = featureInfo.find((item) => item.id === id);
    if (meta?.disabled) return false;
    return !!rendererApi.storage.get(`feature:${id}`, featureDefault(id));
  }

  function setFeatureEnabled(id, enabled) {
    if (!features.includes(id)) {
      throw new Error(`Unknown Better UI Imropvement feature: ${id}`);
    }
    rendererApi.storage.set(`feature:${id}`, !!enabled);
    const state = tweak._state;
    if (state && typeof activateFeature === "function" && typeof deactivateFeature === "function") {
      if (enabled) activateFeature(state, id);
      else deactivateFeature(state, id);
    }
    refreshSettingsPanel();
  }

  function installSettingsPanel() {
    const modal = document.querySelector(".codex-plus-modal-content");
    if (!modal) {
      installNativeSettingsPanel();
      return;
    }
    document.getElementById("better-ui-imropvement-ui-settings-launcher")?.remove();
    document.getElementById("better-ui-imropvement-ui-settings-dialog")?.remove();
    const tabs = modal.querySelector(".codex-plus-tabs");
    const body = modal.querySelector(".codex-plus-modal-body");
    if (!tabs || !body) return;
    const currentTab = tabs.querySelector('[data-codex-plus-tab="betterUiImropvement"]');
    const currentPanel = body.querySelector('[data-codex-plus-panel="betterUiImropvement"]');
    if (
      modal.dataset.betterUiImropvementSettingsLoadId === SCRIPT_LOAD_ID &&
      currentTab &&
      currentPanel
    ) {
      return;
    }
    modal.dataset.betterUiImropvementSettingsVersion = VERSION;
    modal.dataset.betterUiImropvementSettingsLoadId = SCRIPT_LOAD_ID;

    tabs.querySelectorAll('[data-codex-plus-tab="betterUiImropvement"]').forEach((node) => node.remove());
    body.querySelectorAll('[data-codex-plus-panel="betterUiImropvement"]').forEach((node) => node.remove());

    const tab = document.createElement("button");
    tab.type = "button";
    tab.className = "codex-plus-tab-button";
    tab.dataset.codexPlusTab = "betterUiImropvement";
    tab.dataset.active = "false";
    tab.textContent = uiText("界面增强");
    tabs.appendChild(tab);

    const panel = document.createElement("div");
    panel.className = "codex-plus-panel";
    panel.dataset.codexPlusPanel = "betterUiImropvement";
    panel.hidden = true;
    panel.innerHTML = settingsPanelHtml();
    bindSettingsPanel(panel);
    body.appendChild(panel);
    ensureSettingsStyle();
    refreshSettingsPanel();
  }

  function bindProjectThemeEditor(panel, previous) {
    const root = panel.querySelector("[data-bui-theme-editor]");
    if (!root) return;
    let draft = previous?.draft ?? structuredClone(projectTheme);
    let selectedColor = previous?.selectedColor ?? "blue";
    let editMode = previous?.editMode ?? (draft.mode === "auto" ? (getComputedStyle(document.documentElement).colorScheme.includes("dark") ? "dark" : "light") : draft.mode);
    let busy = false;
    let pending = previous?.pending ?? false;
    const message = text => {
      root.querySelector("[data-theme-status]").textContent = text;
      const dialogStatus = root.querySelector("[data-theme-import-status]");
      if (root.querySelector("dialog")?.open) dialogStatus.textContent = text;
    };
    const markCustom = () => { draft.preset = "custom"; const select = root.querySelector("[data-theme-preset]"); select.value = "custom"; nativeChoiceRoots.get(select)?.render(); };
    const preview = () => {
      const node = root.querySelector("[data-theme-preview]");
      node.style.cssText = `${projectThemeVariables(draft)};color-scheme:${editMode};background:${draft.variants[editMode].surface}`;
      node.innerHTML = [selectedColor, selectedColor === "purple" ? "blue" : "purple"].map((id, index) => `
        <div class="bui-theme-preview-project" style="--preview-accent:var(--codexpp-project-${id}-tint);--preview-text:var(--codexpp-project-${id}-text);--preview-bg:var(--codexpp-project-${id}-background);--preview-border:var(--codexpp-project-${id}-border)">
          <div class="bui-theme-preview-title">${uiText(index ? "另一个项目" : "项目示例")}</div>
          ${index ? "" : `<div class="bui-theme-preview-project-chat">${uiText("项目内会话")}</div>`}
        </div>
        ${index ? "" : `<div style="--preview-accent:var(--codexpp-project-${id}-tint)"><div class="bui-theme-preview-thread">${uiText("普通会话")}</div><div class="bui-theme-preview-thread" data-active>${uiText("当前会话")}</div></div>`}`).join("");
      const badge = root.querySelector("[data-theme-badge]");
      badge.style.cssText = `background:${draft.variants[editMode].surface};color:${draft.variants[editMode].colors[selectedColor].text}`;
      root.querySelector("[data-theme-pending]").hidden = !pending;
    };
    const row = (label, control) => `<div class="bui-theme-row"><span class="bui-theme-label">${uiText(label)}</span><div class="bui-theme-control">${control}</div></div>`;
    const colorInput = (path, value, label) => `<span class="bui-theme-color-pair">
      <input type="color" value="${value}" data-theme-path="${path}" aria-label="${uiText(label)}${uiText("取色器")}" title="${uiText(label)}">
      <input type="text" value="${value}" data-theme-path="${path}" pattern="#[0-9a-fA-F]{6}" maxlength="7" required spellcheck="false" aria-label="${uiText(label)}${uiText("十六进制颜色")}">
    </span>`;
    const render = () => {
      const customOpen = root.querySelector("[data-theme-custom]")?.open;
      const advancedOpen = root.querySelector("[data-theme-advanced]")?.open;
      const previewOpen = root.querySelector("[data-theme-preview-details]")?.open ?? true;
      unmountNativeChoices(root);
      root.innerHTML = `<fieldset class="bui-theme-fieldset" aria-label="${uiText("插件项目与会话配色")}">
        <div class="bui-theme-card">
          ${row("配色预设", `<div class="bui-theme-tools"><button type="button" class="bui-theme-quiet" data-theme-action="open-import" aria-haspopup="dialog">${uiText("导入")}</button><button type="button" class="bui-theme-quiet" data-theme-action="export">${uiText("导出")}</button><span class="bui-theme-preset"><span data-theme-badge aria-hidden="true">Aa</span><select data-theme-preset aria-label="${uiText("主题预设")}"><option value="codex">${uiText("Codex 默认")}</option><option value="github">GitHub</option><option value="vscode">VS Code</option><option value="custom">${uiText("自定义")}</option></select></span></div>`)}
          ${row("配色模式", `<select data-theme-mode aria-label="${uiText("插件明暗模式")}"><option value="auto">${uiText("跟随 Codex")}</option><option value="light">${uiText("浅色")}</option><option value="dark">${uiText("深色")}</option></select>`)}
        </div>
        <details class="bui-theme-details bui-theme-card" data-theme-custom ${customOpen ? "open" : ""}><summary>${uiText("自定义配色")}</summary>
          <div class="bui-theme-editor-grid"><div class="bui-theme-fields">
          ${row("编辑配色", `<select data-theme-edit-mode aria-label="${uiText("编辑明暗配色")}"><option value="light">${uiText("浅色")}</option><option value="dark">${uiText("深色")}</option></select>`)}
          ${row("项目颜色", `<select data-theme-color aria-label="${uiText("编辑颜色槽位")}">${Object.entries(PROJECT_THEME_COLORS).map(([id, name]) => `<option value="${id}">${uiText(name)}</option>`).join("")}</select>`)}
          ${Object.entries({ accent: "强调色", background: "背景", text: "前景", border: "边框" }).map(([field, label]) => row(label, colorInput(`variants.${editMode}.colors.${selectedColor}.${field}`, draft.variants[editMode].colors[selectedColor][field], `${uiText(editMode === "dark" ? "深色" : "浅色")}${isUiChinese() ? "" : " "}${uiText(label)}`))).join("")}
        <details class="bui-theme-details bui-theme-advanced" data-theme-advanced ${advancedOpen ? "open" : ""}><summary>${uiText("布局与名称")}</summary>
          ${row("主题名称", `<input data-theme-name aria-label="${uiText("主题名称")}" value="${escapeAttr(draft.preset === "codex" ? uiText(draft.name) : draft.name)}" maxlength="60" required>`)}
          ${row("预览画布底色", colorInput(`variants.${editMode}.surface`, draft.variants[editMode].surface, "预览画布底色"))}
          ${Object.entries(PROJECT_THEME_STYLE_FIELDS).filter(([key]) => key !== "stripeWidth").map(([key, [label, min, max]]) => row(label, `<input type="number" aria-label="${uiText(label)}" data-theme-style="${key}" min="${min}" max="${max}" step="1" required value="${draft.styles[key]}">`)).join("")}
        </details>
          </div><details class="bui-theme-details bui-theme-preview-pane" data-theme-preview-details ${previewOpen ? "open" : ""}><summary>${uiText("预览")}</summary><div data-theme-preview aria-label="${uiText("项目主题预览")}"></div></details></div>
        </details>
        <div class="bui-theme-pending" data-theme-pending ${pending ? "" : "hidden"}><span>${uiText("当前预览尚未应用")}</span><div class="bui-theme-actions"><button type="button" data-theme-action="reset">${uiText("取消修改")}</button><button type="button" data-theme-action="save">${uiText("应用主题")}</button></div></div>
      </fieldset>
      <div class="bui-theme-status" data-theme-status role="status" aria-live="polite"></div>
      <dialog class="bui-theme-import-dialog" aria-label="${uiText("导入主题")}">
        <h3>${uiText("导入主题")}</h3><p class="bui-theme-import-warning">${uiText("导入会替换当前编辑草稿；应用后才保存。")}</p>
        <label class="bui-theme-file">${uiText("选择主题文件")}<input type="file" accept=".json,application/json" data-theme-file></label>
        <details class="bui-theme-paste"><summary>${uiText("粘贴主题内容")}</summary><label class="bui-theme-json-label"><textarea data-theme-json aria-label="${uiText("主题内容")}" rows="7" maxlength="65536" spellcheck="false" placeholder="${uiText("粘贴 Better UI 导出的主题内容")}"></textarea></label></details>
        <div data-theme-import-status class="bui-theme-status" role="status"></div>
        <div class="bui-theme-actions"><button type="button" data-theme-action="close-import">${uiText("取消")}</button><button type="button" data-theme-action="import">${uiText("导入并预览")}</button></div>
      </dialog>`;
      root.querySelector("[data-theme-preset]").value = draft.preset;
      root.querySelector("[data-theme-color]").value = selectedColor;
      root.querySelector("[data-theme-mode]").value = draft.mode;
      root.querySelector("[data-theme-edit-mode]").value = editMode;
      preview();
      mountNativeChoices(root);
    };
    const validInputs = () => [...root.querySelectorAll("fieldset input")].every(input => input.reportValidity());
    const save = async () => {
      if (!validInputs()) return;
      busy = true;
      root.querySelector("fieldset").disabled = true;
      try {
        const next = validateProjectTheme(draft);
        await rendererApi.storage.set(PROJECT_THEME_STORAGE_KEY, next);
        if (!projectThemeStyle.isConnected) return;
        projectTheme = next;
        applyProjectTheme();
        pending = false;
        preview();
        message(uiText("已保存"));
      } catch (error) {
        pending = true; preview(); message(`${isUiChinese() ? "保存失败：" : "Could not save: "}${error.message}`);
      } finally { busy = false; root.querySelector("fieldset").disabled = false; }
    };
    const importTheme = text => {
      if (text.length > 65536) throw new Error(uiText("主题文件不能超过 64 KB"));
      const imported = validateProjectTheme(JSON.parse(text));
      imported.preset = "custom";
      draft = imported;
      pending = true;
      render();
      root.querySelector("[data-theme-custom]").open = true;
      root.querySelector("[data-theme-preview-details]").open = true;
      message(uiText("导入成功。检查预览后点击“应用主题”。"));
    };
    root.addEventListener("input", event => {
      const input = event.target;
      if (busy || !input.checkValidity()) return;
      if (input.matches("[data-theme-name]")) { draft.name = input.value; markCustom(); }
      else if (input.matches("[data-theme-style]")) { draft.styles[input.dataset.themeStyle] = Number(input.value); markCustom(); }
      else if (input.matches("[data-theme-path]")) {
        const path = input.dataset.themePath.split(".");
        const key = path.pop();
        path.reduce((value, part) => value[part], draft)[key] = input.value.toLowerCase();
        for (const peer of root.querySelectorAll("[data-theme-path]")) if (peer !== input && peer.dataset.themePath === input.dataset.themePath) peer.value = input.value;
        markCustom();
      } else return;
      preview();
    });
    root.addEventListener("keydown", event => {
      if (event.key === "Enter" && event.target.matches('input:not([type="file"]):not([type="color"])')) { event.preventDefault(); event.target.blur(); }
    });
    root.addEventListener("focusout", event => {
      if (!busy && !pending && event.target.matches('[data-theme-path][type="text"], [data-theme-style], [data-theme-name]')) void save();
    });
    root.addEventListener("change", async event => {
      const input = event.target;
      if (busy) return;
      try {
        if (input.matches("[data-theme-preset]")) {
          if (input.value === "custom") draft.preset = "custom";
          else { const mode = draft.mode; draft = createProjectTheme(input.value); draft.mode = mode; }
          render(); if (!pending) await save();
        } else if (input.matches("[data-theme-mode]")) {
          draft.mode = input.value;
          editMode = draft.mode === "auto" ? (getComputedStyle(document.documentElement).colorScheme.includes("dark") ? "dark" : "light") : draft.mode;
          render(); if (!pending) await save();
        } else if (input.matches("[data-theme-edit-mode]")) { editMode = input.value; render(); }
        else if (input.matches("[data-theme-color]")) { selectedColor = input.value; render(); }
        else if (input.matches("[data-theme-file]") && input.files[0]) {
          if (input.files[0].size > 65536) throw new Error(uiText("主题文件不能超过 64 KB"));
          busy = true;
          root.querySelector("fieldset").disabled = true;
          const text = await input.files[0].text();
          if (root.isConnected && projectThemeStyle.isConnected) importTheme(text);
        } else if (input.matches('[data-theme-path][type="color"]')) { if (!pending) await save(); }
      } catch (error) { message(`${isUiChinese() ? "未导入：" : "Import failed: "}${error.message}`); }
      finally { busy = false; root.querySelector("fieldset").disabled = false; }
    });
    root.addEventListener("click", async event => {
      const button = event.target.closest?.("button");
      if (!button || busy) return;
      try {
        const action = button.dataset.themeAction;
        if (action === "open-import") { root.querySelector("dialog").showModal(); return; }
        if (action === "close-import") { root.querySelector("dialog").close(); return; }
        if (action === "reset") { draft = structuredClone(projectTheme); pending = false; render(); message(uiText("已取消修改。")); return; }
        if (action === "import") { importTheme(root.querySelector("[data-theme-json]").value); return; }
        if (action === "save") { await save(); return; }
        if (action === "export") {
          if (!validInputs()) return;
          const url = URL.createObjectURL(new Blob([JSON.stringify(validateProjectTheme(draft), null, 2) + "\n"], { type: "application/json" }));
          const link = document.createElement("a"); link.href = url; link.download = "better-ui-theme.json"; link.click();
          window.setTimeout(() => URL.revokeObjectURL(url), 1000);
          message(uiText("已导出主题。"));
        }
      } catch (error) { message(`${isUiChinese() ? "未应用：" : "Could not apply theme: "}${error.message}`); }
    });
    render();
    const disclosure = ["custom", "advanced", "preview-details"];
    if (previous) {
      for (const key of disclosure) root.querySelector(`[data-theme-${key}]`).open = previous.open[key];
      root.querySelector("[data-theme-json]").value = previous.json;
      if (previous.dialog) root.querySelector("dialog").showModal();
    }
    return () => ({
      draft, selectedColor, editMode, pending,
      open: Object.fromEntries(disclosure.map(key => [key, root.querySelector(`[data-theme-${key}]`).open])),
      json: root.querySelector("[data-theme-json]").value,
      dialog: root.querySelector("dialog").open,
    });
  }

  function bindSettingsPanel(panel, previous) {
    const captureDraft = bindProjectThemeEditor(panel, previous);
    panel.addEventListener("change", (event) => {
      if (event.target?.matches?.("[data-better-ui-title-model]")) {
        titleModelSettings.select(event.target.value);
      }
    });
    panel.addEventListener("click", (event) => {
      const target = event.target instanceof Element ? event.target : event.target?.parentElement;
      if (target?.closest("[data-better-ui-title-model-retry]")) {
        event.preventDefault();
        void titleModelSettings.refresh();
        return;
      }
      const toggle = target?.closest("[data-better-ui-imropvement-ui-feature]");
      if (!toggle) return;
      event.preventDefault();
      event.stopPropagation();
      const id = toggle.getAttribute("data-better-ui-imropvement-ui-feature");
      const meta = featureInfo.find((item) => item.id === id);
      if (!id || meta?.disabled) return;
      setFeatureEnabled(id, !featureEnabled(id));
    }, true);
    return captureDraft;
  }

  function nativeSettingsParts() {
    const nav = document.querySelector("nav[aria-label='设置'], nav[aria-label='Settings']");
    const aside = nav?.closest("aside");
    const shell = aside?.parentElement;
    const main = shell
      ? Array.from(shell.children).find((node) => node !== aside && node instanceof HTMLElement)
      : null;
    return { nav, main };
  }

  function deactivateNativeSettingsPanel() {
    nativeSettingsActive = false;
    const panel = document.getElementById("better-ui-imropvement-ui-native-settings-panel");
    const button = document.getElementById("better-ui-imropvement-ui-native-settings-nav");
    if (panel) panel.hidden = true;
    button?.removeAttribute("aria-current");
    const { main } = nativeSettingsParts();
    if (!main) return;
    for (const child of main.children) {
      if (!(child instanceof HTMLElement) || child === panel || child.hasAttribute("data-sidecar-settings-panel")) continue;
      if (child.dataset.sidecarPreviousDisplay !== undefined) {
        child.style.display = child.dataset.sidecarPreviousDisplay;
        delete child.dataset.sidecarPreviousDisplay;
      }
    }
  }

  function activateNativeSettingsPanel() {
    const { nav, main } = nativeSettingsParts();
    const panel = document.getElementById("better-ui-imropvement-ui-native-settings-panel");
    const button = document.getElementById("better-ui-imropvement-ui-native-settings-nav");
    if (!nav || !main || !panel || !button) return;
    window.dispatchEvent(new CustomEvent("codex-sidecar-settings-select", { detail: { id: "better-ui-imropvement-ui" } }));
    nativeSettingsActive = true;
    nav.querySelectorAll("[aria-current='page']").forEach((node) => node.removeAttribute("aria-current"));
    button.setAttribute("aria-current", "page");
    for (const child of main.children) {
      if (!(child instanceof HTMLElement) || child === panel || child.hasAttribute("data-sidecar-settings-panel")) continue;
      if (child.dataset.sidecarPreviousDisplay === undefined) child.dataset.sidecarPreviousDisplay = child.style.display || "";
      child.style.display = "none";
    }
    panel.hidden = false;
    refreshSettingsPanel();
  }

  function installNativeSettingsPanel() {
    document.getElementById("better-ui-imropvement-ui-settings-launcher")?.remove();
    document.getElementById("better-ui-imropvement-ui-settings-dialog")?.remove();
    const { nav, main } = nativeSettingsParts();
    if (!nav || !main) return;
    const existingNav = document.getElementById("better-ui-imropvement-ui-native-settings-nav");
    const existingPanel = document.getElementById("better-ui-imropvement-ui-native-settings-panel");
    if (existingNav?.isConnected && existingPanel?.isConnected && existingPanel.parentElement === main) return;

    let navButton = document.getElementById("better-ui-imropvement-ui-native-settings-nav");
    if (!navButton) {
      const template = nav.querySelector("button[data-settings-panel-slug]");
      if (!template) return;
      navButton = template.cloneNode(false);
      navButton.id = "better-ui-imropvement-ui-native-settings-nav";
      navButton.type = "button";
      navButton.dataset.settingsPanelSlug = "better-ui-imropvement-ui";
      navButton.removeAttribute("aria-current");
      navButton.setAttribute("aria-label", uiText("界面增强"));
      navButton.innerHTML = '<div class="flex min-w-0 items-center text-base gap-2 flex-1 text-default"><span class="flex w-4 shrink-0 items-center justify-center" aria-hidden="true">◈</span><span class="text-fade-truncate"></span></div>';
      navButton.querySelector(".text-fade-truncate").textContent = uiText("界面增强");
      navButton.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        activateNativeSettingsPanel();
      }, true);
      const anchor = nav.querySelector("button[data-settings-panel-slug='plugins']") || template;
      const wrapper = document.createElement("div");
      wrapper.className = "contents";
      wrapper.dataset.sidecarSettingsNav = "better-ui-imropvement-ui";
      wrapper.appendChild(navButton);
      anchor.parentElement?.after(wrapper);
    }

    let panel = document.getElementById("better-ui-imropvement-ui-native-settings-panel");
    if (!panel) {
      panel = document.createElement("div");
      panel.id = "better-ui-imropvement-ui-native-settings-panel";
      panel.className = "codex-plus-panel better-ui-imropvement-ui-native-settings-panel";
      panel.dataset.codexPlusPanel = "betterUiImropvement";
      panel.dataset.sidecarSettingsPanel = "better-ui-imropvement-ui";
      panel.hidden = true;
      panel.innerHTML = settingsPanelHtml();
      bindSettingsPanel(panel);
      main.appendChild(panel);
    }
    ensureSettingsStyle();
    if (nativeSettingsActive) activateNativeSettingsPanel();
    refreshSettingsPanel();
  }

  function settingsPanelHtml() {
    const groups = [
      {
        id: "usage",
        title: "侧栏",
        features: ["project-thread-collapse", "show-usage-in-sidebar", "hide-native-usage", "app-theme-toggle", "hide-usage-alert", "hide-upgrade-prompts"],
      },
      {
        id: "sidebar",
        title: "项目配色",
        features: ["sidebar-project-backgrounds", "sidebar-conversation-colors"],
      },
      {
        id: "editor",
        title: "编辑与会话",
        features: ["render-markdown-preview-math", "slash-menu-polish", "thread-title-regeneration", "thread-markdown-export", "thread-permanent-delete"],
      },
    ];
    return `
      <div class="better-ui-imropvement-ui-settings-page">
        ${groups.map((group) => `
          <section class="better-ui-imropvement-ui-settings-section" data-better-ui-imropvement-ui-section="${escapeAttr(group.id)}">
            <h2 class="better-ui-imropvement-ui-section-title">${escapeHtmlLocal(uiText(group.title))}</h2>
            <div class="better-ui-imropvement-ui-settings-group">
              ${group.features.map((id) => featureInfo.find((item) => item.id === id)).filter(Boolean).map(translatedFeature).map((item) => `
                <div class="codex-plus-row better-ui-imropvement-ui-feature-row" data-better-ui-imropvement-ui-row="${escapeAttr(item.id)}">
                  <div class="better-ui-imropvement-ui-feature-copy">
                    <div class="better-ui-imropvement-ui-feature-title-line">
                      <span class="codex-plus-row-title">${escapeHtmlLocal(item.title)}</span>
                      ${item.id === "thread-permanent-delete" ? `<span class="better-ui-imropvement-ui-feature-warning">${uiText("不可撤销")}</span>` : ""}
                    </div>
                    ${item.hint ? `<div id="bui-help-${escapeAttr(item.id)}" class="better-ui-imropvement-ui-feature-hint">${escapeHtmlLocal(item.hint)}</div>` : ""}
                    ${item.id === "thread-title-regeneration" ? `
                      <div class="better-ui-title-model-control">
                        <label>${uiText("备用模型")}
                          <select data-better-ui-title-model aria-label="${uiText("标题生成备用模型")}" disabled></select>
                        </label>
                        <span class="better-ui-title-model-status" data-better-ui-title-model-status role="status" aria-live="polite"></span>
                        <button type="button" data-better-ui-title-model-retry aria-label="${uiText("重新读取模型列表")}" hidden>${uiText("重试")}</button>
                      </div>
                    ` : ""}
                  </div>
                  <button type="button" role="switch" aria-label="${escapeAttr(item.title)}" ${item.hint ? `aria-describedby="bui-help-${escapeAttr(item.id)}"` : ""} aria-checked="false" class="codex-plus-toggle better-ui-imropvement-ui-toggle" data-better-ui-imropvement-ui-feature="${escapeAttr(item.id)}" ${item.disabled ? "disabled" : ""}><span></span></button>
                </div>
              `).join("")}
            </div>
            ${group.id === "sidebar" ? '<div data-bui-theme-editor></div>' : ""}
          </section>
        `).join("")}
        <div class="better-ui-imropvement-ui-settings-footer">Better UI Imropvement · ${escapeHtmlLocal(VERSION)}</div>
      </div>
    `;
  }

  function refreshSettingsPanel(root = document) {
    refreshTitleModelControls(root);
    for (const item of featureInfo) {
      const row = root.querySelector(`[data-better-ui-imropvement-ui-row="${cssEscape(item.id)}"]`);
      const toggle = row?.querySelector("[data-better-ui-imropvement-ui-feature]");
      if (!toggle) continue;
      toggle.dataset.enabled = String(featureEnabled(item.id));
      toggle.dataset.support = item.disabled ? "unsupported" : "supported";
      toggle.setAttribute("aria-checked", String(featureEnabled(item.id)));
      row.dataset.enabled = String(featureEnabled(item.id));
    }
  }

  function refreshTitleModelControls(root = document) {
    const state = titleModelSettings.snapshot();
    for (const select of root.querySelectorAll("[data-better-ui-title-model]")) {
      const available = state.models.some((entry) => entry.model === state.selectedModel);
      select.innerHTML = (available ? "" : `<option value="${escapeAttr(state.selectedModel)}">${escapeHtmlLocal(state.selectedModel)}${state.status === "ready" ? uiText("（当前不可用）") : ""}</option>`) +
        state.models.map((entry) => `<option value="${escapeAttr(entry.model)}">${escapeHtmlLocal(entry.displayName)}</option>`).join("");
      select.value = state.selectedModel;
      select.disabled = state.status !== "ready" || state.models.length === 0;
      const control = select.closest(".better-ui-title-model-control");
      const status = control.querySelector("[data-better-ui-title-model-status]");
      status.textContent = state.status === "loading" ? uiText("正在读取模型…") :
        state.status === "error" ? `${isUiChinese() ? "读取失败：" : "Could not load models: "}${state.error}` :
          !available ? uiText("当前模型不可用，请选择其他模型。") : "";
      const retry = control.querySelector("[data-better-ui-title-model-retry]");
      retry.hidden = state.status !== "error";
      mountNativeChoices(control);
    }
  }

  function ensureSettingsStyle() {
    if (document.getElementById("better-ui-imropvement-ui-settings-style")) return;
    const style = document.createElement("style");
    style.id = "better-ui-imropvement-ui-settings-style";
    style.textContent = `
      [data-bui-theme-editor] { min-width: 0; margin-top: 12px; }
      .better-ui-imropvement-ui-feature-hint { margin-top: 4px; color: var(--color-text-secondary, inherit); font-size: 12px; line-height: 1.5; }
      .bui-theme-fieldset { display: flex; flex-direction: column; gap: 8px; border: 0; padding: 0; margin: 0; min-width: 0; }
      .bui-theme-card { background: var(--color-background-panel, var(--color-background-primary-soft-alpha, color-mix(in srgb, currentColor 3%, transparent))); border: 1px solid var(--color-border, color-mix(in srgb, currentColor 8%, transparent)); border-radius: 16px; overflow: hidden; }
      .bui-theme-row { position: relative; display: flex; min-height: 44px; align-items: center; justify-content: space-between; gap: 16px; padding: 8px 16px; box-sizing: border-box; }
      .bui-theme-row:not(:last-child)::after { content: ""; position: absolute; inset: auto 16px 0; height: .5px; background: var(--color-border, color-mix(in srgb, currentColor 8%, transparent)); pointer-events: none; }
      .bui-theme-label { min-width: 0; font-size: 13px; font-weight: 500; line-height: 18px; }
      .bui-theme-control { display: flex; align-items: center; justify-content: end; gap: 8px; min-width: 0; max-width: 75%; }
      .bui-theme-tools { display: flex; align-items: center; justify-content: end; gap: 6px; flex-wrap: wrap; }
      [data-bui-theme-editor] :is(select,input,textarea,button) { font: inherit; color: inherit; box-sizing: border-box; }
      [data-bui-theme-editor] :is(select,button) { cursor: pointer; }
      [data-bui-theme-editor] :is(select,input,textarea,button,summary):focus-visible { outline: 2px solid var(--color-focus-ring, var(--color-text-info-surface, #58a6ff)); outline-offset: 2px; }
      [data-bui-theme-editor] :is(select,button), .bui-theme-row input:not([type=color]) { font-size: 12px; line-height: 16px; }
      [data-bui-theme-editor] select, .bui-theme-row input:not([type=color]), .bui-theme-actions button { min-height: 28px; max-width: 100%; padding: 4px 10px; border: 1px solid var(--color-border, color-mix(in srgb, currentColor 10%, transparent)); border-radius: 999px; background: var(--color-surface, Canvas); }
      [data-bui-theme-editor] button { border: 0; padding: 5px 9px; background: transparent; border-radius: 999px; }
      [data-bui-theme-editor] button:hover { background: var(--color-background-primary-ghost-hover, color-mix(in srgb, currentColor 7%, transparent)); }
      [data-bui-theme-editor] .bui-theme-quiet { color: var(--color-text-tertiary, inherit); padding-inline: 6px; }
      .bui-theme-preset { display: inline-flex; align-items: center; gap: 6px; border-radius: 999px; border: 1px solid var(--color-border, color-mix(in srgb, currentColor 10%, transparent)); background: var(--color-surface, Canvas); padding-left: 5px; }
      .bui-theme-preset [data-theme-badge] { display: grid; place-items: center; height: 20px; width: 20px; border-radius: 50%; font-size: 11px; font-weight: 600; }
      [data-bui-theme-editor] button.bui-native-choice, .better-ui-title-model-control button.bui-native-choice { min-height: 28px; padding: 4px 10px; border: 1px solid var(--color-border, #80808040); border-radius: 999px; background: var(--color-surface, Canvas); color: inherit; font: inherit; font-size: 12px; }
      [data-bui-theme-editor] .bui-theme-preset button.bui-native-choice { border: 0; width: 143px; text-align: start; }
      [data-bui-native-choice] { display: inline-flex; min-width: 0; }
      .bui-theme-color-pair { box-sizing: border-box; display: inline-flex; height: 28px; width: 96px; align-items: center; gap: 8px; border-radius: 999px; padding: 0 8px; border: 1px solid var(--color-border, color-mix(in srgb, currentColor 10%, transparent)); }
      .bui-theme-color-pair:focus-within { outline: 2px solid var(--color-focus-ring, #58a6ff); outline-offset: 1px; }
      .bui-theme-color-pair input[type=color] { appearance: none; flex: 0 0 14px; width: 14px; height: 14px; padding: 0; border: 0; border-radius: 50%; overflow: hidden; background: transparent; cursor: pointer; }
      .bui-theme-color-pair input[type=color]::-webkit-color-swatch-wrapper { padding: 0; }
      .bui-theme-color-pair input[type=color]::-webkit-color-swatch { border-radius: 50%; border: 1px solid var(--color-border, transparent); }
      [data-bui-theme-editor] .bui-theme-color-pair input[type=text] { padding: 0; min-height: 0; min-width: 0; width: 100%; border: 0; border-radius: 0; background: transparent; outline: 0; text-transform: uppercase; font-size: 11px; font-variant-numeric: tabular-nums; }
      .bui-theme-row input[type=number] { width: 76px; text-align: right; }
      [data-theme-name] { width: 180px; }
      .bui-theme-details { margin: 0; }
      .bui-theme-details summary { min-height: 44px; line-height: 44px; padding: 0 16px; cursor: pointer; color: var(--color-text-primary, inherit); font-size: 13px; }
      .bui-theme-details[open] > summary { border-bottom: 1px solid var(--color-border, color-mix(in srgb, currentColor 8%, transparent)); }
      .bui-theme-editor-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(200px, .85fr); gap: 12px; padding: 12px; }
      .bui-theme-fields { min-width: 0; }
      .bui-theme-fields .bui-theme-row { padding-inline: 4px; }
      .bui-theme-advanced { border-top: 1px solid var(--color-border, color-mix(in srgb, currentColor 8%, transparent)); }
      .bui-theme-advanced > summary { padding-inline: 4px; }
      .bui-theme-preview-pane { align-self: start; position: sticky; top: 12px; border: 1px solid var(--color-border, color-mix(in srgb, currentColor 8%, transparent)); border-radius: 10px; overflow: hidden; }
      .bui-theme-paste { margin-top: 12px; }
      .bui-theme-paste > summary { cursor: pointer; font-size: 13px; padding-block: 8px; }
      @media (max-width: 1100px) { .bui-theme-editor-grid { grid-template-columns: minmax(0, 1fr); } .bui-theme-preview-pane { position: static; } }
      .bui-theme-status { margin-top: 8px; color: var(--color-text-secondary, inherit); font-size: 12px; overflow-wrap: anywhere; }
      .bui-theme-status:empty { display: none; }
      .bui-theme-pending { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; padding: 12px 0; font-size: 12px; }
      [data-bui-theme-editor] [hidden] { display: none !important; }
      .bui-theme-actions { display: flex; align-items: center; justify-content: flex-end; gap: 8px; }
      [data-bui-theme-editor] .bui-theme-actions button { padding-inline: 14px; }
      .bui-theme-import-dialog { box-sizing: border-box; width: min(480px, calc(100vw - 32px)); max-height: calc(100vh - 40px); padding: 24px; border: 1px solid var(--color-border, #80808040); border-radius: 20px; color: var(--color-text-primary, CanvasText); background: var(--color-background-panel, Canvas); }
      .bui-theme-import-dialog::backdrop { background: #0006; }
      .bui-theme-import-dialog h3 { margin: 0; font-size: 18px; font-weight: 600; }
      .bui-theme-import-warning { margin: 8px 0 0; color: var(--color-text-secondary, inherit); font-size: 13px; line-height: 1.5; }
      .bui-theme-file, .bui-theme-json-label { display: flex; flex-direction: column; gap: 8px; margin-top: 12px; font-size: 12px; }
      [data-theme-file] { width: 100%; font-size: 12px !important; }
      [data-theme-json] { width: 100%; resize: vertical; border-radius: 10px; padding: 10px; border: 1px solid var(--color-border, #80808040); background: var(--color-surface, Canvas); font: 12px/1.5 ui-monospace, monospace !important; }
      [data-theme-preview] { margin: 12px 16px 16px; padding: 16px; border: 1px solid var(--color-border, #80808040); border-radius: 16px; max-width: 340px; }
      .bui-theme-preview-project { border-radius: var(--bui-theme-radius); box-shadow: inset 0 0 0 var(--bui-theme-borderWidth) var(--preview-border); background: var(--preview-bg); padding: 6px; margin-bottom: 8px; }
      .bui-theme-preview-project:hover { background: color-mix(in srgb, var(--preview-accent) var(--bui-theme-hoverOpacity), var(--preview-bg)); }
      .bui-theme-preview-title { color: var(--preview-text); padding: 3px 5px 7px; font-size: 13px; }
      .bui-theme-preview-project-chat { color: light-dark(#24292f, #e6edf3); font-size: 12px; padding: 5px 8px; }
      .bui-theme-preview-thread { color: light-dark(#24292f, #e6edf3); border-radius: max(8px, var(--bui-theme-radius, 8px)); background: color-mix(in srgb, var(--preview-accent) var(--bui-theme-conversationOpacity), transparent); font-size: 12px; padding: 5px 8px; margin: 2px 0; }
      .bui-theme-preview-thread:hover { background: color-mix(in srgb, var(--preview-accent) var(--bui-theme-conversationHoverOpacity), transparent); }
      .bui-theme-preview-thread[data-active] { background: color-mix(in srgb, var(--preview-accent) var(--bui-theme-conversationActiveOpacity), transparent); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--preview-accent) 24%, transparent); }
      @media (max-width: 520px) { .bui-theme-row { padding-inline: 12px; gap: 8px; } .bui-theme-control { max-width: 78%; } [data-bui-theme-editor] .bui-theme-preset button.bui-native-choice { width: 100px; } }

      .better-ui-title-model-control { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 4px; }
      .better-ui-title-model-control label { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; color: var(--color-text-secondary, inherit); font-size: 12px; }
      .better-ui-title-model-control select[hidden] { display: none !important; }
      .better-ui-title-model-control button.bui-native-choice { max-width: 240px; text-align: start; }
      .better-ui-title-model-control button.bui-native-choice:focus-visible,
      .better-ui-title-model-control button[data-better-ui-title-model-retry]:focus-visible { outline: 2px solid var(--color-focus-ring, #3998f6); outline-offset: 2px; }
      .better-ui-title-model-status { color: var(--color-text-secondary, inherit); font-size: 12px; }
      .better-ui-title-model-status:empty,
      .better-ui-title-model-control [hidden] { display: none !important; }
      .better-ui-title-model-control button[data-better-ui-title-model-retry] { padding: 4px 8px; border: 0; border-radius: 8px; background: transparent; color: var(--color-text-secondary, inherit); font: inherit; font-size: 12px; cursor: pointer; }
      .better-ui-title-model-control button[data-better-ui-title-model-retry]:hover { background: var(--color-background-primary-ghost-hover, color-mix(in srgb, currentColor 7%, transparent)); }
      [data-better-ui-imropvement-ui-settings-root="true"] {
        display: block;
        width: 100%;
        color: var(--color-text-primary, var(--color-token-text-primary, #1a1c1f));
      }
      .better-ui-imropvement-ui-settings-page {
        display: flex;
        flex-direction: column;
        gap: 24px;
      }
      .better-ui-imropvement-ui-settings-section {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .better-ui-imropvement-ui-section-title {
        margin: 0;
        color: var(--color-text-primary, currentColor);
        font-size: 12px;
        font-weight: 500;
        line-height: 1.5;
      }
      .better-ui-imropvement-ui-settings-group {
        overflow: hidden;
        border: 1px solid var(--color-border-default, color-mix(in srgb, currentColor 8%, transparent));
        border-radius: 16px;
        background: var(--color-background-primary, transparent);
      }
      .better-ui-imropvement-ui-feature-row {
        position: relative;
        box-sizing: border-box;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        min-height: 44px;
        padding: 8px 16px;
      }
      .better-ui-imropvement-ui-feature-row:not(:last-child)::after {
        content: "";
        position: absolute;
        inset: auto 16px 0;
        height: .5px;
        background: var(--color-border-default, color-mix(in srgb, currentColor 8%, transparent));
        pointer-events: none;
      }
      .better-ui-imropvement-ui-feature-copy {
        min-width: 0;
        flex: 1;
      }
      .better-ui-imropvement-ui-feature-title-line {
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
      }
      .better-ui-imropvement-ui-feature-row .codex-plus-row-title {
        color: var(--color-text-primary, currentColor);
        font-size: 13px;
        font-weight: 500;
        line-height: 1.43;
      }
      .better-ui-imropvement-ui-feature-warning {
        flex: 0 0 auto;
        color: var(--color-text-danger, #c24141);
        font-size: 12px;
        font-weight: 500;
      }
      [data-better-ui-imropvement-ui-settings-root="true"] .better-ui-imropvement-ui-toggle,
      .better-ui-imropvement-ui-native-settings-panel .better-ui-imropvement-ui-toggle,
      #better-ui-imropvement-ui-settings-dialog .better-ui-imropvement-ui-toggle {
        flex: 0 0 auto;
        width: 34px;
        height: 20px;
        padding: 2px;
        border: 0;
        border-radius: 999px;
        background: color-mix(in srgb, currentColor 18%, transparent);
        cursor: pointer;
      }
      [data-better-ui-imropvement-ui-settings-root="true"] .better-ui-imropvement-ui-toggle[data-enabled="true"],
      .better-ui-imropvement-ui-native-settings-panel .better-ui-imropvement-ui-toggle[data-enabled="true"],
      #better-ui-imropvement-ui-settings-dialog .better-ui-imropvement-ui-toggle[data-enabled="true"] {
        background: var(--color-chart-blue, #3b82f6);
      }
      [data-better-ui-imropvement-ui-settings-root="true"] .better-ui-imropvement-ui-toggle span,
      .better-ui-imropvement-ui-native-settings-panel .better-ui-imropvement-ui-toggle span,
      #better-ui-imropvement-ui-settings-dialog .better-ui-imropvement-ui-toggle span {
        display: block;
        width: 16px;
        height: 16px;
        border-radius: 50%;
        background: white;
        box-shadow: 0 1px 2px rgba(0, 0, 0, .16);
        transition: transform .15s ease;
      }
      [data-better-ui-imropvement-ui-settings-root="true"] .better-ui-imropvement-ui-toggle:focus-visible,
      .better-ui-imropvement-ui-native-settings-panel .better-ui-imropvement-ui-toggle:focus-visible,
      #better-ui-imropvement-ui-settings-dialog .better-ui-imropvement-ui-toggle:focus-visible {
        outline: 2px solid var(--color-focus-ring, #3998f6);
        outline-offset: 2px;
      }
      .better-ui-imropvement-ui-settings-footer {
        padding-top: 2px;
        color: var(--color-text-tertiary, var(--color-text-secondary, #8f96a3));
        font-size: 12px;
        line-height: 1.4;
      }
      .better-ui-imropvement-ui-native-settings-panel {
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        width: 100%;
        height: 100%;
        overflow: auto;
        padding: 32px clamp(24px, 5vw, 72px) 64px;
        background: var(--color-background-primary, #11141a);
        color: var(--color-text-primary, #f3f4f6);
      }
      .better-ui-imropvement-ui-native-settings-panel[hidden] { display: none !important; }
      [data-codex-plus-panel="betterUiImropvement"] {
        color: #f3f4f6 !important;
        color-scheme: dark;
      }
      [data-codex-plus-panel="betterUiImropvement"] .codex-plus-row-title {
        color: #f3f4f6 !important;
      }
      .better-ui-imropvement-ui-toggle[disabled] {
        cursor: not-allowed;
        opacity: 0.45;
      }
      .better-ui-imropvement-ui-toggle[data-enabled="true"] span {
        transform: translateX(14px);
      }
      #better-ui-imropvement-ui-settings-launcher {
        position: fixed;
        right: 92px;
        bottom: 18px;
        z-index: 2147482999;
        border: 1px solid rgba(255, 255, 255, 0.16);
        border-radius: 10px;
        padding: 9px 12px;
        background: #171b22;
        color: #f3f4f6;
        font: 600 12px/1.2 system-ui, sans-serif;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        cursor: pointer;
      }
      #better-ui-imropvement-ui-settings-dialog {
        width: min(720px, 92vw);
        max-height: min(820px, 88vh);
        padding: 0;
        border: 1px solid rgba(255, 255, 255, 0.14);
        border-radius: 14px;
        background: #11141a;
        color: #f3f4f6;
      }
      #better-ui-imropvement-ui-settings-dialog::backdrop {
        background: rgba(0, 0, 0, 0.58);
      }
      #better-ui-imropvement-ui-settings-dialog [data-codex-plus-panel="betterUiImropvement"] {
        display: grid;
        max-height: min(820px, 88vh);
        overflow: auto;
        padding: 10px 18px 18px;
      }
      #better-ui-imropvement-ui-settings-dialog .codex-plus-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        padding: 8px 16px;
      }
      #better-ui-imropvement-ui-settings-dialog .codex-plus-row-title {
        font-weight: 650;
      }
    `;
    document.head.appendChild(style);
  }

  function escapeHtmlLocal(value) {
    return String(value ?? "").replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    })[ch]);
  }

  function escapeAttr(value) {
    return escapeHtmlLocal(value);
  }

  function cssEscape(value) {
    if (window.CSS && typeof window.CSS.escape === "function") return window.CSS.escape(value);
    return String(value).replace(/["\\]/g, "\\$&");
  }

  window[INSTALL_KEY] = {
    version: VERSION,
    scriptLoadId: SCRIPT_LOAD_ID,
    api: rendererApi,
    features,
    get featureInfo() { return featureInfo.map(translatedFeature); },
    threadActionsStatus() {
      return { ...sessionThreadActions.status(), titleModels: titleModelSettings.snapshot() };
    },
    regenerateLocalThreadTitle(threadId, options) {
      return sessionThreadActions.regenerateLocalThreadTitle(threadId, options);
    },
    setFeature(id, enabled, reload = false) {
      setFeatureEnabled(id, enabled);
      if (reload) window.location.reload();
    },
    stop() {
      nativeChoicesStopped = true;
      nativeChoiceFocus = null;
      unmountNativeChoices();
      titleModelSettings.stop();
      projectThemeStyle.remove();
      for (const timer of lifecycleTimers) window.clearTimeout(timer);
      lifecycleTimers.clear();
      settingsObserver?.disconnect();
      settingsPageHandle?.unregister?.();
      settingsPageHandle = null;
      if (settingsScanTimer) window.clearTimeout(settingsScanTimer);
      window.removeEventListener("codex-sidecar-settings-select", handleSidecarSettingsSelect);
      document.removeEventListener("click", handleNativeSettingsNavigation, true);
      deactivateNativeSettingsPanel();
      document.querySelectorAll('[data-codex-plus-tab="betterUiImropvement"]').forEach((node) => node.remove());
      document.querySelectorAll('[data-codex-plus-panel="betterUiImropvement"]').forEach((node) => node.remove());
      document.querySelectorAll('[data-sidecar-settings-nav="better-ui-imropvement-ui"]').forEach((node) => node.remove());
      document.getElementById("better-ui-imropvement-ui-settings-launcher")?.remove();
      document.getElementById("better-ui-imropvement-ui-settings-dialog")?.remove();
      const settingsModal = document.querySelector(".codex-plus-modal-content");
      if (settingsModal?.dataset.betterUiImropvementSettingsLoadId === SCRIPT_LOAD_ID) {
        delete settingsModal.dataset.betterUiImropvementSettingsLoadId;
        delete settingsModal.dataset.betterUiImropvementSettingsVersion;
      }
      document.getElementById("better-ui-imropvement-ui-settings-style")?.remove();
      document.getElementById(PINNED_THREAD_ICON_STYLE_ID)?.remove();
      try {
        if (typeof tweak.stop === "function") tweak.stop.call(tweak);
      } finally {
        codexSidebar.stop();
      }
    },
  };

  titleModelSettings.start();
  reportLifecycle("script-loaded", {
    readyState: document.readyState,
    activeFeatures: Array.from(tweak._state?.features?.keys?.() || []),
  });
  scheduleLifecycle(() => {
    const usageBox = document.querySelector('[data-codexpp="usage-box"], [data-codexpp="usage-boxes"]');
    reportLifecycle("script-settled", {
      activeFeatures: Array.from(tweak._state?.features?.keys?.() || []),
      usageMounted: Boolean(usageBox),
      usageSlotMode: usageBox?.parentElement?.dataset?.codexppUsageSlot || "",
      asideCount: document.querySelectorAll("aside").length,
    });
  }, 1500);

  function createProjectColorCompatibleApi(baseApi) {
    const baseStorage = baseApi.storage;
    const legacyKey = `${LEGACY_STORAGE_PREFIX}${PROJECT_COLOR_STORAGE_KEY}`;
    const loaderKey = `${LOADER_STORAGE_PREFIX}${PROJECT_COLOR_STORAGE_KEY}`;
    const legacyLoaderKey = `${LEGACY_LOADER_STORAGE_PREFIX}${PROJECT_COLOR_STORAGE_KEY}`;

    const readRecord = (key) => {
      const raw = window.localStorage.getItem(key);
      if (raw == null) return null;
      const value = JSON.parse(raw);
      if (!value || typeof value !== "object" || Array.isArray(value)) {
        throw new Error("Invalid project color preferences");
      }
      return value;
    };

    // An empty current map is an explicit reset. Never merge a stale window
    // cache or an older namespace back into it, and never write during a read.
    const readLatest = () => {
      const current = readRecord(loaderKey);
      if (current) return current;
      const legacy = readRecord(legacyKey);
      const oldLoader = readRecord(legacyLoaderKey);
      return { ...legacy, ...oldLoader, ...baseStorage.get(PROJECT_COLOR_STORAGE_KEY, null) };
    };

    const writeColors = (colors) => {
      const serialized = JSON.stringify(colors);
      const store = window.localStorage;
      store.setItem(loaderKey, serialized);
      if (store.getItem(loaderKey) !== serialized) throw new Error("Project color write not confirmed");
      try {
        store.setItem(legacyKey, serialized);
      } catch {
        baseApi.log.warn("Could not update the legacy project color copy");
      }
      return colors;
    };

    const projectColors = Object.freeze({
      update(edit) {
        const commit = () => {
          const latest = Object.assign(Object.create(null), readLatest());
          edit(latest);
          return writeColors(latest);
        };
        // Web Locks serialize concurrent edits across same-origin renderers.
        // Older hosts still re-read storage immediately before each write.
        const locks = window.navigator?.locks;
        return locks?.request ? locks.request(loaderKey, commit) : commit();
      },
      subscribe(refresh) {
        const onStorage = (event) => {
          if (event.key === loaderKey || event.key === null) refresh();
        };
        window.addEventListener("storage", onStorage);
        return () => window.removeEventListener("storage", onStorage);
      },
    });

    const storage = Object.freeze({
      get(key, fallback = null) {
        if (String(key) !== PROJECT_COLOR_STORAGE_KEY) return baseStorage.get(key, fallback);
        try {
          return readLatest();
        } catch {
          baseApi.log.warn("Could not read project colors");
          return fallback;
        }
      },
      set(key, value) {
        return String(key) === PROJECT_COLOR_STORAGE_KEY
          ? writeColors(value)
          : baseStorage.set(key, value);
      },
      delete(key) {
        if (String(key) !== PROJECT_COLOR_STORAGE_KEY) return baseStorage.delete(key);
        writeColors({});
      },
    });

    return Object.freeze({ ...baseApi, storage, projectColors });
  }

  function installPinnedThreadIconStyle() {
    document.getElementById(PINNED_THREAD_ICON_STYLE_ID)?.remove();
    const style = document.createElement("style");
    style.id = PINNED_THREAD_ICON_STYLE_ID;
    style.textContent = `
      [data-app-action-sidebar-thread-row][data-app-action-sidebar-thread-pinned="true"] .icon-leading-slot {
        display: none !important;
      }
    `;
    document.head.appendChild(style);
  }

  function createBigPizzaRendererApi() {
    const storagePrefix = "better-ui-imropvement-ui-improvements:";
    const blockedFeatureKeys = new Set([
    ]);
    const noop = () => {};
    const logWith = (level) => (...args) => {
      const fn = console[level] || console.log || noop;
      fn.call(console, "[Better UI Imropvement]", ...args);
    };

    const storage = {
      get(key, fallback) {
        if (blockedFeatureKeys.has(key)) return false;
        try {
          const raw = window.localStorage.getItem(storagePrefix + key);
          return raw == null ? fallback : JSON.parse(raw);
        } catch {
          return fallback;
        }
      },
      set(key, value) {
        try {
          window.localStorage.setItem(storagePrefix + key, JSON.stringify(value));
        } catch {
          // localStorage can be disabled; UI tweaks should still run.
        }
        return value;
      },
      delete(key) {
        try {
          window.localStorage.removeItem(storagePrefix + key);
        } catch {
          // Ignore storage failures.
        }
      },
    };

    return {
      storage,
      log: {
        debug: logWith("debug"),
        info: logWith("info"),
        warn: logWith("warn"),
        error: logWith("error"),
      },
      ipc: {
        invoke(channel) {
          return Promise.reject(
            new Error(`BigPizza Codex++ user scripts do not expose b-nnett IPC channel: ${channel}`),
          );
        },
      },
    };
  }
  if (loaderApi) module.exports = {};
})();
