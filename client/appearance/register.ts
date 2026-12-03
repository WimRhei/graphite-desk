import type { PluginClientContext } from "@getpaseo/plugin/client";
import { createElement } from "react";
import { TypographySettings } from "./typography-settings";
import { addChatTypography } from "./web";

const raised = "#292929";
const control = "#2e2e2e";

export function registerAppearance(client: PluginClientContext) {
  const removeTheme = client.addTheme({
    id: "graphite-blue",
    name: "Graphite Blue",
    appearance: "dark",
    colors: {
      background: "#1f1f1f",
      foreground: "#d6d6d6",
      raised,
      control,
      border: "#383838",
      accent: "#59636b",
      mutedForeground: "#b3b3b3",
      ring: "#a8a8a8",
      sidebar: "#232323",
      sidebarHover: "#2b2b2b",
      sidebarSelected: "#303030",
      surface3: "#303030",
      surface4: "#414141",
      foregroundExtraMuted: "#9b9b9b",
    },
  });
  const typography = addChatTypography(raised, control);
  const removeSettings = typography && client.addSettingsScreen({
    id: "typography",
    title: "Interface typography",
    icon: "SlidersHorizontal",
    Component: () => createElement(TypographySettings, { typography }),
  });

  return () => {
    removeSettings?.();
    typography?.remove();
    return removeTheme();
  };
}
