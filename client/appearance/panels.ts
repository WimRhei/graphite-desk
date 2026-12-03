export function panelStyles(raised: string, control: string) {
  const explorer = '[data-testid="workspace-explorer-sidebar"]';
  const explorerTabs = `${explorer} [data-testid="workspace-tabs-row"]`;
  const explorerTab = `${explorerTabs} [data-testid^="workspace-tab-"][aria-selected]`;
  const fileRow = ':is([data-testid^="file-explorer-row-"], [data-testid^="file-filter-row-"])[aria-selected]';
  return `
    @container style(--colors-surface1: ${raised}) and style(--colors-surface2: ${control}) {
      [data-testid="tree-sidebar-context-menu"] [role="menuitem"] [dir="auto"] {
        font-size: 13px !important;
        font-weight: 500 !important;
      }

      @media (pointer: fine) {
        ${explorerTabs} {
          height: 30px !important;
        }

        ${explorerTabs} [dir="auto"] {
          font-size: 13.5px !important;
          font-weight: 550 !important;
        }

        ${explorerTab} {
          height: 24px !important;
          border-radius: 6px !important;
          box-shadow: none !important;
        }

        ${explorerTab}[aria-selected="true"] {
          background-color: var(--colors-surface-sidebar-selected, #303030) !important;
        }

        ${explorerTab}[aria-selected="true"] [dir="auto"] {
          color: var(--colors-foreground) !important;
        }

        ${explorerTab}:focus-visible {
          outline: 1px solid var(--colors-ring);
          outline-offset: -1px;
        }
      }

      [data-testid="files-pane-header"] {
        border-bottom-color: var(--colors-border) !important;
        min-height: 30px !important;
        padding-block: 2px !important;
      }

      :is([data-testid="files-sort-label"], [data-testid="files-filter-input"], ${fileRow} [data-testid$="-name"]) {
        font-size: max(12px, calc(var(--graphite-text-size, 15px) - 1px)) !important;
        font-weight: 450 !important;
      }

      ${fileRow} {
        min-height: max(26px, calc(var(--graphite-text-size, 15px) * 1.4 + 6px)) !important;
        padding-block: 3px !important;
        border-radius: 6px !important;
      }

      ${fileRow}[aria-selected="true"] {
        background-color: var(--colors-surface-sidebar-selected, #303030) !important;
        box-shadow: inset 2px 0 var(--colors-accent);
      }

      ${fileRow}[aria-selected="true"] [data-testid$="-name"] {
        color: var(--colors-foreground) !important;
      }

      ${fileRow}:focus-visible {
        outline: 1px solid var(--colors-ring);
        outline-offset: -1px;
      }
    }
  `;
}
