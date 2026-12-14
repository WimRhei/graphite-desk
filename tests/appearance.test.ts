import assert from "node:assert/strict";
import { test } from "node:test";
import type { addChatTypography } from "../client/appearance/web.ts";
import { loadClient } from "./helpers/client-sandbox.ts";

interface Stylesheet {
  id: string;
  textContent: string;
  remove(): void;
}

test("one stylesheet covers the chat and panels and is removed on unload", () => {
  const styles = new Map<string, Stylesheet>();
  const storage = new Map<string, string>();
  storage.set("paseo-local-ui.chat-typography", JSON.stringify({ size: "16.5", weight: "medium", font: "reading" }));
  const document = {
    getElementById: (id: string) => styles.get(id),
    createElement() {
      return { id: "", textContent: "", remove() { styles.delete(this.id); } };
    },
    head: { appendChild: (style: Stylesheet) => styles.set(style.id, style) },
  };
  const panels = loadClient("client/appearance/panels.ts");
  const appearance = loadClient<{ addChatTypography: typeof addChatTypography }>("client/appearance/web.ts", [], {
    modules: { "./panels": panels, "react-native": { Platform: { OS: "web" } } },
    globals: {
      document,
      localStorage: { getItem: (key: string) => storage.get(key) ?? null, setItem: (key: string, value: string) => storage.set(key, value) },
    },
  });

  const first = appearance.addChatTypography("#292929", "#2e2e2e");
  assert.ok(first);
  assert.equal(first.read().size, "16.5");
  const [stylesheet] = styles.values();
  assert.ok(stylesheet);
  assert.match(stylesheet.textContent, /workspace-explorer-sidebar/);
  assert.match(stylesheet.textContent, /--graphite-ring-width: 2px;/);
  assert.match(stylesheet.textContent, /--graphite-ring-size: 12px;/);
  assert.match(stylesheet.textContent, /width: var\(--graphite-ring-size\) !important;\s*height: var\(--graphite-ring-size\) !important;/);
  assert.match(stylesheet.textContent, /border: var\(--graphite-ring-width\) solid/);
  assert.match(stylesheet.textContent, /stroke-width: var\(--graphite-ring-width\);\s*vector-effect: non-scaling-stroke/);
  assert.match(stylesheet.textContent, /animation-duration: 3s/);
  assert.match(stylesheet.textContent, /stroke: var\(--colors-foreground-muted, #b3b3b3\) !important/);
  assert.doesNotMatch(stylesheet.textContent, /data-pl-/);
  assert.doesNotMatch(stylesheet.textContent, /\[\s*style\b/i);
  assert.equal(appearance.addChatTypography("#292929", "#2e2e2e"), null);
  assert.equal(styles.size, 1);

  first.save({ ...first.read(), size: "18" });
  assert.match(stylesheet.textContent, /--graphite-text-size: 18px/);
  assert.match(stylesheet.textContent, /workspace-explorer-sidebar/);
  assert.equal(styles.size, 1);
  first.remove();
  assert.equal(styles.size, 0);

  const reloaded = appearance.addChatTypography("#292929", "#2e2e2e");
  assert.ok(reloaded);
  assert.equal(reloaded.read().size, "18");
  reloaded.remove();
  assert.equal(styles.size, 0);
});
