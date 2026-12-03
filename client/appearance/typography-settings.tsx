import { useState } from "react";
import { defineTranslations, useTranslation } from "@getpaseo/plugin/client";
import { SettingsCard, SettingsSection, SettingsSelect, useToast } from "@getpaseo/plugin/client/ui";
import { fontSizes, strokeWidths, type addChatTypography, type ChatTypography } from "./web";

const strings = defineTranslations({
  resources: {
    en: {
      title: "Interface typography",
      font: "Reply style",
      reading: "Reading",
      terminal: "Terminal",
      size: "Interface font size",
      weight: "Font weight",
      regular: "Regular",
      medium: "Medium",
      bold: "Bold",
      heavier: "Extra bold",
      saveFailed: "Could not save typography settings on this device.",
    },
    "zh-CN": {
      title: "界面排版",
      font: "回复排版",
      reading: "阅读",
      terminal: "终端",
      size: "统一字号",
      weight: "统一字重",
      regular: "常规",
      medium: "略粗",
      bold: "加粗",
      heavier: "更粗",
      saveFailed: "无法在此设备上保存排版设置。",
    },
  },
});

type Typography = NonNullable<ReturnType<typeof addChatTypography>>;
const weights = Object.keys(strokeWidths) as ChatTypography["weight"][];

export function TypographySettings({ typography }: { typography: Typography }) {
  const { t } = useTranslation(strings);
  const toast = useToast();
  const [values, setValues] = useState(typography.read);

  function save(next: ChatTypography) {
    try {
      typography.save(next);
      setValues(next);
    } catch {
      toast.error(t("saveFailed"));
    }
  }

  return (
    <SettingsSection title={t("title")}>
      <SettingsCard>
        <SettingsSelect<ChatTypography["font"]>
          label={t("font")}
          value={values.font}
          options={[
            { value: "reading", label: t("reading") },
            { value: "terminal", label: t("terminal") },
          ]}
          onValueChange={(font) => save({ ...typography.read(), font })}
        />
        <SettingsSelect
          label={t("size")}
          value={values.size}
          options={fontSizes.map((value) => ({ value, label: `${value} px` }))}
          onValueChange={(size) => save({ ...typography.read(), size })}
        />
        <SettingsSelect
          label={t("weight")}
          value={values.weight}
          options={weights.map((value) => ({ value, label: t(value) }))}
          onValueChange={(weight) => save({ ...typography.read(), weight })}
        />
      </SettingsCard>
    </SettingsSection>
  );
}
