import { panelStyles } from "./panels";

declare function require(name: "react-native"): { Platform: { OS: string } };

export const fontSizes = ["12", "13.5", "15", "16.5", "18", "20"] as const;
export const strokeWidths = { regular: 0, medium: 0.16, bold: 0.3, heavier: 0.45 } as const;
const textWeights = { regular: 400, medium: 500, bold: 600, heavier: 700 } as const;

export type ChatTypography = {
  size: (typeof fontSizes)[number];
  weight: keyof typeof strokeWidths;
  font: "reading" | "terminal";
};

const defaultTypography: ChatTypography = { size: "15", weight: "bold", font: "reading" };
const storageKey = "graphite-desk.chat-typography";
const previousStorageKey = "paseo-local-ui.chat-typography";
const themeStorageKey = "graphite-blue-theme.chat-typography";
const stylesheetId = "graphite-desk-appearance";
const previousStylesheetId = "paseo-local-ui-appearance";
const terminalFont = '"MesloLGS Nerd Font Mono", Menlo, "PingFang SC", monospace';

export function addChatTypography(raised: string, control: string) {
  const { Platform } = require("react-native");
  if (Platform.OS !== "web" || typeof document === "undefined") return null;
  if (document.getElementById(stylesheetId) || document.getElementById(previousStylesheetId)) return null;

  const stylesheet = document.createElement("style");
  stylesheet.id = stylesheetId;
  const staticPanelStyles = panelStyles(raised, control);
  const message = '[data-testid="assistant-message"] .enrm-text';
  const markdownLinks = `:is(${message}, [data-testid="markdown-preview-frame"] .enrm-text)`;
  const userMessage = '[data-testid="user-message"]';
  const userBubble = `${userMessage} > div > div:has([data-message-text="true"])`;
  const input = '[data-testid="message-input-root"]';
  const stopButton = `${input} [role="button"]:is(
    [aria-label="Stop agent" i], [aria-label="Canceling agent" i],
    [aria-label="停止 Agent"], [aria-label="正在取消 Agent"])`;
  const fastControl = ':is([data-testid="agent-feature-fast_mode"], [data-testid="agent-feature-service_tier"])';
  const fastStroke = ':is([stroke="#fbbf24" i], [stroke*="yellow" i], [stroke^="rgb(251, 191, 36"], [stroke^="rgba(251, 191, 36"], [stroke^="rgb(251,191,36"], [stroke^="rgba(251,191,36"])';
  const fullscreenComposer = '[data-testid="composer-fullscreen"]';
  const inputLane = '[data-chat-rail-lane="true"]';
  // The inline presentation and its body each wrap the actual card once.
  const inputCard = `${inputLane} ${input}:not(:has(${fullscreenComposer})) > div > div > div:has([data-composer-input], [data-testid="composer-readonly-content"])`;
  const newWorkspaceProject = '[data-testid="new-workspace-project-picker-trigger"]';
  const newWorkspaceRow = '[data-testid="new-workspace-ref-picker-row"]';
  const newWorkspaceOptions = `${newWorkspaceRow}:has(> div > ${newWorkspaceProject})`;
  const newWorkspaceLaunch = '[data-testid="new-workspace-launch-trigger"]';
  const newWorkspaceImport = '[data-testid="new-workspace-import-session"]';
  const newWorkspaceFooter = `div:has(${input}) > div:has(> ${newWorkspaceImport})`;
  // Matching inline style attributes here would invalidate the app on every animation frame.
  const sidebar = 'div:has(> div > [data-testid="left-sidebar-resize-handle"])';
  const sidebarNavigation = ':is([data-testid="sidebar-search"], [data-testid="sidebar-sessions"], [data-testid="sidebar-schedules"])';
  const settingsSidebar = '[data-testid="settings-sidebar"]';
  const settingsSection = ':is([data-testid^="settings-section-"], [data-testid^="settings-host-section-"])';
  const settingsNavigation = `${settingsSidebar} :is(${settingsSection}, [data-testid="settings-back-to-workspace"], [data-testid="settings-enable-built-in-daemon"])`;
  const timelineDisclosure = ':is([data-testid="turn-summary"], [data-testid="tool-call-group"], [data-testid="tool-call-badge"])';
  const timelineGlyph = `${timelineDisclosure} > div:first-child > :first-child > :first-child svg`;
  const outlineRail = '[data-testid="chat-outline-rail"]';
  const outlineTick = `${outlineRail} [data-testid^="chat-outline-tick-"]`;
  const workingSlot = '[data-testid="turn-working-indicator"] > div > :first-child';
  const tabRing = '[role="progressbar"][aria-label="Agent running"]';
  const subagentRow = '[data-testid^="subagents-track-row-"][role="menuitem"]';
  // Running segments wrap the native ring frame. The other states are plain dots.
  const subagentPillRing = '[data-testid^="subagents-track-header-segment-"] > :first-child:has(> div > div:nth-child(3))';
  const slowRing = `:is([data-testid="tree-sidebar-running"], [data-testid="background-work-segment-0"] > :first-child, ${subagentPillRing}, ${subagentRow} ${tabRing})`;
  const runningRing = `:is(${workingSlot}, ${slowRing}, ${tabRing})`;
  const workspaceTabs = '[data-testid="workspace-tabs-row"]';
  const timeline = '[data-testid="agent-chat-scroll"]';
  const activitySpinner = '[role="progressbar"]:not([aria-valuenow])';
  const timelineSpinner = `${timeline} ${activitySpinner} > div`;
  const workspaceTab = `${workspaceTabs} [data-testid^="workspace-tab-"][aria-selected]`;
  const agentIconRow = `:is(${workspaceTab}, ${subagentRow})`;
  const tabScroll = '[data-testid="workspace-tabs-scroll"]';
  const tabItem = '[data-testid^="workspace-tab-"][aria-selected]';
  const hiddenTab = ':is([data-testid^="workspace-tab-agent_"], [data-testid^="workspace-tab-provider_subagent_"], [data-testid^="workspace-tab-draft_"], [data-testid^="workspace-tab-tab_"])';
  const tabRowControls = ':is([data-testid="workspace-exit-focus-mode"], [data-testid="workspace-split-pane-menu"], [data-testid="workspace-maximize-pane"], [data-testid="workspace-restore-pane"])';
  let values = defaultTypography;
  try {
    const saved: Partial<ChatTypography> | null = JSON.parse(
      localStorage.getItem(storageKey) ??
        localStorage.getItem(previousStorageKey) ??
        localStorage.getItem(themeStorageKey) ??
        "null",
    );
    values = {
      size: fontSizes.find((size) => size === saved?.size) ?? defaultTypography.size,
      weight: saved?.weight && Object.hasOwn(strokeWidths, saved.weight) ? saved.weight : defaultTypography.weight,
      font: saved?.font === "terminal" ? "terminal" : defaultTypography.font,
    };
  } catch {
    // Use the theme defaults if this device's stored preferences cannot be read.
  }

  // Paseo exposes its active palette as Unistyles variables on desktop and web.
  const css = ({ size, weight, font }: ChatTypography) => {
    const terminal = font === "terminal";
    const textWeight = textWeights[weight];
    return `
    :root {
      --graphite-text-size: ${size}px;
      --graphite-text-weight: ${textWeight};
      --graphite-chat-column-width: 740px;
      --graphite-divider-width: 0.5px;
      --graphite-divider-color: #2e2e2e;
      --graphite-ring-size: 12px;
      --graphite-ring-width: 2px;
    }

    @keyframes graphite-spin {
      to { transform: rotate(1turn); }
    }

    [data-testid="composer-diff-stat-pill"] {
      display: none !important;
    }

    /* Each sortable tab has its own wrapper inside the scroll content, including its close button. */
    ${workspaceTabs} [data-testid="workspace-new-tab-button"],
    ${tabScroll} > div > div:has(${tabItem}${hiddenTab}),
    ${tabScroll} ${tabItem}${hiddenTab},
    ${workspaceTabs}:has(${tabScroll} ${tabItem}${hiddenTab}):not(:has(${tabScroll} ${tabItem}:not(${hiddenTab}), ${tabRowControls})) {
      display: none !important;
    }

    /* Loading indicators also render in overlays outside the theme container. */
    ${runningRing} {
      width: 14px !important;
      height: 14px !important;
      min-width: 14px !important;
      flex: none !important;
      margin-left: 0 !important;
      display: grid !important;
      place-items: center;
    }

    ${runningRing} > * {
      display: none !important;
    }

    ${runningRing}::before {
      content: "";
      box-sizing: border-box;
      width: var(--graphite-ring-size);
      height: var(--graphite-ring-size);
      border: var(--graphite-ring-width) solid color-mix(in srgb, var(--colors-foreground-muted, #b3b3b3) 26%, transparent);
      border-top-color: var(--colors-foreground-muted, #b3b3b3);
      border-radius: 50%;
      animation: graphite-spin 2s linear infinite;
    }

    ${slowRing}::before {
      animation-duration: 3s;
    }

    ${agentIconRow} ${tabRing} {
      inset: 0 !important;
      width: 100% !important;
      height: 100% !important;
    }

    ${agentIconRow} :has(> ${tabRing}) > :first-child:not(${tabRing}) {
      visibility: hidden;
    }

    @media (prefers-reduced-motion: reduce) {
      ${runningRing}::before {
        animation: none;
      }
      ${timelineSpinner} {
        animation: none !important;
      }
    }

    ${activitySpinner} svg circle:first-child:not(:only-child) {
      stroke-opacity: 0.26;
    }

    ${timelineSpinner} {
      width: var(--graphite-ring-size) !important;
      height: var(--graphite-ring-size) !important;
      animation-duration: 2s !important;
    }

    :is(${timeline}, ${input}) ${activitySpinner} svg {
      overflow: visible;
    }

    ${activitySpinner} svg circle, svg${activitySpinner} circle {
      stroke: var(--colors-foreground-muted, #b3b3b3) !important;
      stroke-width: var(--graphite-ring-width);
      vector-effect: non-scaling-stroke;
    }

    ${activitySpinner} svg, svg${activitySpinner} {
      color: var(--colors-foreground-muted, #b3b3b3) !important;
    }

    @container style(--colors-surface1: ${raised}) and style(--colors-surface2: ${control}) {
      /* Keep Git actions in the command palette and Changes panel, outside the workspace header. */
      [data-testid="composer-dock-header"]:has([data-testid="workspace-header-title"])
        :is(div:has(> div > [data-testid="changes-primary-cta"]),
            div:has(> div > [data-testid="workspace-open-in-editor-primary"][aria-label*="GitHub" i])) {
        display: none !important;
      }

      /* React Native Web renders Text as a direction-aware div or link, with nested spans. */
      :is(div[dir="auto"], a[dir="auto"], [dir="auto"] span, input, textarea,
        [data-composer-input], [data-message-text="true"], .enrm-text,
        .enrm-text :is(p, li, a, h1, h2, h3, h4, h5, h6, blockquote, table, td, th, pre, code, strong, b, em)):not(
        :where(.katex, .katex *, .cm-editor *, .xterm *, .shiki span, svg *)) {
        font-size: var(--graphite-text-size) !important;
        font-weight: var(--graphite-text-weight) !important;
      }

      :is(div[dir="auto"], a[dir="auto"], [dir="auto"] span):not(:where(.enrm-text *, .cm-editor *, .xterm *, svg *)) {
        line-height: 1.4 !important;
      }

      [data-testid="tree-sidebar-project-overflow-label"] {
        --graphite-text-weight: 400;
      }

      ${input} {
        --graphite-text-weight: ${Math.max(400, textWeight - 100)};
      }

      ${input} [data-composer-input] {
        --graphite-text-weight: ${textWeight};
      }

      ${input} [data-composer-input] + :is(div, span) {
        font-size: var(--graphite-text-size) !important;
        font-weight: var(--graphite-text-weight) !important;
      }

      /* Codex exposes the selected tier in the button label. Claude exposes its active highlight on the glyph. */
      ${input} [data-testid="agent-feature-service_tier"][aria-label="Speed: Fast" i] svg :is(path, polygon),
      ${input} ${fastControl} :is(svg${fastStroke}, svg:has(${fastStroke})) :is(path, polygon) {
        fill: var(--colors-foreground) !important;
        stroke: var(--colors-foreground) !important;
      }

      [data-testid="agent-chat-scroll"] {
        background-color: var(--colors-surface0) !important;
      }

      ${sidebar} {
        border-right-width: var(--graphite-divider-width) !important;
        border-right-color: var(--graphite-divider-color) !important;
      }

      ${sidebar} :is([data-testid="sidebar-nav-separator"], [data-testid="sidebar-footer-separator"]),
      [data-testid="composer-dock-header"] > div > div:has([data-testid="workspace-header-title"]) {
        border-bottom-width: var(--graphite-divider-width) !important;
        border-bottom-color: var(--graphite-divider-color) !important;
      }

      ${sidebar} [data-testid="sidebar-footer"] {
        border-top-width: var(--graphite-divider-width) !important;
        border-top-color: var(--graphite-divider-color) !important;
      }

      ${settingsNavigation} [dir="auto"] {
        color: var(--colors-foreground) !important;
      }

      ${settingsNavigation} svg,
      ${settingsNavigation} svg [stroke]:not([stroke="none"]) {
        stroke: var(--colors-foreground) !important;
        stroke-width: 1.9 !important;
      }

      ${settingsSidebar} ${settingsSection}[aria-selected="true"] {
        background-color: var(--colors-surface-sidebar-selected, #303030) !important;
      }

      ${settingsSidebar} div[dir="auto"]:first-child:has(+ div ${settingsSection}) {
        color: #929292 !important;
      }

      ${inputLane}:has(${input}) {
        padding-bottom: 10px;
      }

      ${stopButton} > div {
        background-color: #d6d6d6 !important;
      }

      ${stopButton}:hover > div {
        background-color: #e3e3e3 !important;
      }

      ${stopButton} svg :is(rect, path):not([fill="none"]) {
        fill: #292929 !important;
      }

      ${stopButton} svg :is(rect, path):not([stroke="none"]) {
        stroke: #292929 !important;
      }

      ${inputCard} {
        background-color: #343434 !important;
        border-radius: 20px !important;
        border-width: 0.75px !important;
        border-color: #3e3e3e !important;
        box-shadow: none;
      }

      @media (pointer: fine) {
        div:has(> [dir="auto"]):has(+ ${newWorkspaceRow}),
        ${newWorkspaceOptions} ${newWorkspaceProject} > div > :first-child:has(+ [dir="auto"]) {
          display: none !important;
        }

        ${newWorkspaceOptions},
        ${newWorkspaceFooter} {
          width: min(calc(100% - 32px), var(--graphite-chat-column-width));
          margin-inline: auto;
          padding-inline: 0 !important;
        }

        ${newWorkspaceOptions} ${newWorkspaceProject} {
          padding-left: 0 !important;
        }

        ${newWorkspaceOptions} ${newWorkspaceLaunch} {
          padding-right: 0 !important;
        }

        [data-testid="agent-chat-scroll"] [data-history-row-id] {
          width: 100%;
          margin-inline: auto;
        }

        [data-testid="agent-chat-scroll"] [data-history-row-id],
        [data-testid="turn-footer"],
        ${inputLane} > div:not(:has(${fullscreenComposer}, [data-testid="scroll-to-bottom-button"])) {
          max-width: min(100%, var(--graphite-chat-column-width)) !important;
        }

        ${inputCard} {
          gap: 6px !important;
          padding: 12px 13px 8px !important;
        }
      }

      ${sidebarNavigation} [dir="auto"] {
        color: var(--colors-foreground-muted) !important;
      }

      ${sidebarNavigation}:is(:hover, :focus-visible) [dir="auto"] {
        color: var(--colors-foreground) !important;
      }

      [data-testid="tree-sidebar-provider"] {
        filter: grayscale(1);
      }

      ${input} [data-composer-input]::placeholder {
        color: transparent !important;
      }

      ${inputCard} [data-testid="composer-attachment-tray"] {
        gap: 8px !important;
      }

      [data-testid="scroll-to-bottom-button"] {
        width: 40px !important;
        height: 40px !important;
        border: 1px solid var(--colors-border);
        box-shadow: 0 3px 9px rgb(0 0 0 / 20%);
      }

      ${timelineDisclosure} {
        border-radius: 8px !important;
      }

      [data-testid="turn-footer"] {
        margin-top: 8px !important;
      }

      ${timelineDisclosure} > div:first-child [dir="auto"] {
        animation: none !important;
        background-image: none !important;
      }

      :is([data-testid="turn-summary"], [data-testid="tool-call-group"]):not(:hover, :focus-within)
        > div:first-child > [role="button"]:first-child {
        opacity: 0.78;
      }

      :is([data-testid="turn-working-elapsed"], [data-testid="turn-footer-timing-label"]) {
        color: #8e8e8e !important;
      }

      :is(${sidebar}, ${inputCard}, ${sidebarNavigation}, ${workspaceTabs},
        [data-testid="turn-footer"], [data-testid="user-message-trailing-row"],
        [data-testid="workspace-explorer-toggle"]) :is(svg, svg [stroke-width]) {
        stroke-width: 2.1 !important;
      }

      ${timelineGlyph} {
        width: 15px;
        height: 15px;
      }

      ${timelineGlyph}, ${timelineGlyph} :is(path, line, polyline, rect, circle) {
        stroke-width: 2 !important;
        stroke-linecap: round;
        stroke-linejoin: round;
      }

      ${outlineRail} > div {
        flex-basis: 11px !important;
      }

      ${outlineTick} > :first-child {
        width: 7px !important;
        height: 2.5px !important;
        border-radius: 0.5px !important;
        background-color: #444444 !important;
      }

      ${outlineTick}[aria-selected="true"] > :first-child {
        background-color: #909090 !important;
      }

      ${outlineTick}:is(:hover, :focus-visible) > :first-child {
        background-color: var(--colors-foreground-muted) !important;
      }

      [data-testid="user-message-trailing-row"]:focus-within {
        opacity: 1 !important;
      }

      :is(${inputCard}, [data-testid="turn-footer"], [data-testid="user-message-trailing-row"])
        :is(button, [role="button"], a):focus-visible,
      ${timelineDisclosure} :is(button, [role="button"]):focus-visible,
      ${sidebarNavigation}:focus-visible,
      [data-testid="scroll-to-bottom-button"]:focus-visible,
      ${markdownLinks} a:focus-visible {
        outline: 2px solid var(--colors-ring) !important;
        outline-offset: 2px;
      }

      ${workspaceTab}[aria-selected="false"] [data-status-bucket] > :nth-child(2):not(:empty) {
        color: var(--colors-foreground-muted) !important;
      }

      [data-testid="workspace-header-subtitle"] {
        color: var(--colors-foreground-extra-muted) !important;
      }

      ${workspaceTab}[aria-selected="true"] [data-status-bucket] > :nth-child(2):not(:empty) {
        color: var(--colors-foreground) !important;
      }

      ${workspaceTabs} {
        border-bottom-color: transparent !important;
      }

      ${workspaceTab}[aria-selected="true"] {
        background-color: #282828 !important;
        box-shadow: none !important;
      }

      @media (pointer: fine) {
        ${workspaceTabs} {
          height: max(32px, calc(var(--graphite-text-size) * 1.4 + 7px)) !important;
        }
        ${workspaceTab} {
          height: max(25px, calc(var(--graphite-text-size) * 1.4)) !important;
        }
      }

      :is([data-testid="files-pane-header"],
        [data-testid="changes-header"], [data-testid="changes-repository-header"],
        [data-testid="commit-diff-toolbar"]) {
        border-bottom-color: var(--colors-border) !important;
      }

      [data-testid="command-center-panel"] {
        border-color: rgb(255 255 255 / 9%) !important;
        box-shadow: 0 16px 40px rgb(0 0 0 / 32%);
      }

      ${message} {
        --graphite-chat-text: var(--colors-foreground);
      }

      ${message} {
        ${terminal ? `font-family: ${terminalFont} !important;` : ""}
        font-size: var(--graphite-text-size) !important;
        line-height: ${terminal ? 1.5 : 1.62} !important;
        color: var(--graphite-chat-text) !important;
      }

      ${message} :where(p, ul, ol, li, li > span, a, table, td, th, blockquote, strong, b, em):not(pre *) {
        ${terminal ? `font-family: ${terminalFont} !important;` : ""}
        font-size: inherit !important;
        line-height: inherit !important;
        color: var(--graphite-chat-text) !important;
      }

      ${message},
      ${message} :where(p, li, li > span, td, blockquote):not(pre *) {
        -webkit-text-stroke-width: ${terminal ? strokeWidths[weight] : 0}px;
      }

      ${message} :is(pre, .katex) {
        -webkit-text-stroke-width: 0;
      }

      ${message} pre {
        border-radius: 9px !important;
      }

      ${message} > p:not(:last-child) {
        margin-bottom: ${terminal ? 1.5 : 0.88}em !important;
      }

      ${message} :is(h1, h2, h3, h4, h5, h6, strong, b):not(pre *),
      ${message} :is(h1, h2, h3, h4, h5, h6, strong, b) :is(a, code):not(pre *) {
        color: var(--graphite-chat-text) !important;
        font-weight: ${Math.max(600, textWeight + 50)} !important;
      }

      ${message} :is(h1, h2, h3, h4, h5, h6):not(pre *) {
        ${terminal ? `font-family: ${terminalFont} !important;` : ""}
        line-height: 1.4 !important;
      }

      ${message} > :is(h1, h2, h3, h4, h5, h6):not(:last-child) {
        margin-bottom: ${terminal ? 1.5 : 0.72}em !important;
      }

      ${message} code:not(pre *) {
        ${terminal ? `font-family: ${terminalFont} !important;` : ""}
        background: ${terminal ? "transparent" : "rgb(255 255 255 / 7%)"} !important;
        border-radius: 5px !important;
        padding: ${terminal ? "0" : "0.1em 0.32em"} !important;
      }

      ${terminal ? "" : `
      ${message} code:not(pre *) {
        display: inline-block;
        max-width: 100%;
        overflow-wrap: anywhere;
        white-space: pre-wrap;
        line-height: 1.32;
      }

      ${message} hr {
        border: 0 !important;
        border-top: 1px solid #333333 !important;
      }
      `}

      ${markdownLinks} a:not(pre *) {
        color: #a9cbe0 !important;
        text-decoration-line: none !important;
        text-decoration-thickness: 0.06em;
        text-underline-offset: 0.18em;
      }

      ${markdownLinks} a:is(:hover, :focus-visible):not(pre *) {
        text-decoration-line: underline !important;
      }

      ${markdownLinks} :is(a code, code:has(> a)):not(pre *) {
        display: inline;
        background: transparent !important;
        padding: 0 !important;
        font-family: inherit !important;
        line-height: inherit;
      }

      ${markdownLinks} a code:not(pre *) {
        color: inherit !important;
      }

      ${userBubble} {
        background-color: #292929 !important;
        border-radius: 16px 9px 16px 16px !important;
        padding-block: 10px !important;
        box-shadow: none;
      }

      ${userMessage} [data-message-text="true"] {
        line-height: 1.55 !important;
      }
    }
  `;
  };
  stylesheet.textContent = css(values) + staticPanelStyles;
  document.head.appendChild(stylesheet);

  return {
    read: () => values,
    save(next: ChatTypography) {
      localStorage.setItem(storageKey, JSON.stringify(next));
      values = next;
      stylesheet.textContent = css(values) + staticPanelStyles;
    },
    remove: () => stylesheet.remove(),
  };
}
