import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { Modal as RNModal, Platform, Pressable, ScrollView, Text, View, type ViewStyle } from "react-native";
import { Icon, Modal } from "@getpaseo/plugin/client/ui";
import type { Palette } from "../look";

export interface ContextMenuItem {
  readonly id: string;
  readonly label: string;
  readonly icon?: string;
  readonly disabled?: boolean;
  readonly disabledReason?: string;
  readonly danger?: boolean;
  readonly separatorBefore?: boolean;
  onPress(): void;
}

export interface ContextMenuState {
  readonly title: string;
  readonly x: number;
  readonly y: number;
  readonly projectKey?: string;
  readonly items: readonly ContextMenuItem[];
}

interface WebContextEvent {
  preventDefault(): void;
  stopPropagation(): void;
  clientX: number;
  clientY: number;
}

interface WebContextKeyEvent extends Pick<WebContextEvent, "preventDefault" | "stopPropagation"> {
  key: string;
  shiftKey: boolean;
  currentTarget: { getBoundingClientRect(): { left: number; bottom: number } };
}

/**
 * Wraps a sidebar row/header so right-clicking on web opens the unified context menu
 * without interfering with native press or drag gestures.
 */
export function ContextMenuArea({
  onContextMenu,
  style,
  children,
}: {
  onContextMenu?: (x: number, y: number) => void;
  style?: ViewStyle;
  children: ReactNode;
}) {
  if (Platform.OS !== "web" || !onContextMenu) {
    return style ? <View style={style}>{children}</View> : <>{children}</>;
  }
  const webProps = {
    onContextMenu: (e: WebContextEvent) => {
      e.preventDefault();
      e.stopPropagation();
      onContextMenu(e.clientX, e.clientY);
    },
    onKeyDown: (e: WebContextKeyEvent) => {
      if (e.key !== "ContextMenu" && !(e.shiftKey && e.key === "F10")) return;
      e.preventDefault();
      e.stopPropagation();
      const { left, bottom } = e.currentTarget.getBoundingClientRect();
      onContextMenu(left + 8, bottom);
    },
  } as Record<string, unknown>;
  return (
    <View style={style} {...webProps}>
      {children}
    </View>
  );
}

const MENU_WIDTH = 208;
const PROJECT_MENU_WIDTH = 160;
const ROW_HEIGHT = 29;
const VIEWPORT_PAD = 8;

function menuFrame(menu: ContextMenuState, contentHeight: number) {
  const win = typeof globalThis !== "undefined" ? (globalThis as { innerWidth?: number; innerHeight?: number }) : {};
  const vw = typeof win.innerWidth === "number" ? win.innerWidth : 1200;
  const vh = typeof win.innerHeight === "number" ? win.innerHeight : 800;
  const width = Math.min(menu.projectKey ? PROJECT_MENU_WIDTH : MENU_WIDTH, vw - VIEWPORT_PAD * 2);
  const maxHeight = vh - VIEWPORT_PAD * 2;
  const height = Math.min(contentHeight + 10, maxHeight);
  const left = Math.max(VIEWPORT_PAD, Math.min(menu.x, vw - width - VIEWPORT_PAD));
  const top = Math.max(VIEWPORT_PAD, Math.min(menu.y, vh - height - VIEWPORT_PAD));
  return { left, top, width, maxHeight };
}

type WebMenuItem = { focus(): void };
type WebMenuKeyEvent = {
  key: string;
  target: WebMenuItem;
  preventDefault(): void;
  stopPropagation(): void;
};
type WebMenuDocument = {
  addEventListener(type: "keydown", handler: (event: WebMenuKeyEvent) => void, capture: boolean): void;
  removeEventListener: WebMenuDocument["addEventListener"];
};
type WebMenuView = {
  ownerDocument: WebMenuDocument;
  querySelectorAll(selector: string): ArrayLike<WebMenuItem>;
};

function menuItems(view: WebMenuView) {
  return Array.from(view.querySelectorAll('[role="menuitem"]:not([aria-disabled="true"])'));
}

function navigateMenu(event: WebMenuKeyEvent, view: WebMenuView) {
  if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
  const items = menuItems(view);
  if (!items.length) return;
  const current = items.indexOf(event.target);
  const next = event.key === "Home" ? 0
    : event.key === "End" ? items.length - 1
    : event.key === "ArrowDown" ? (current + 1) % items.length
    : current <= 0 ? items.length - 1 : current - 1;
  event.preventDefault();
  event.stopPropagation();
  items[next].focus();
}

/**
 * Renders the active context menu:
 * - On desktop web: floating popover at the cursor position with click-away and Escape dismissal.
 * - On compact/mobile layouts: Paseo's native Modal sheet with touch-sized rows.
 */
export function ContextMenuHost({
  menu,
  compact,
  onClose,
  p,
}: {
  menu: ContextMenuState | null;
  compact: boolean;
  onClose(): void;
  p: Palette;
}) {
  const popover = useRef<View>(null);
  const removeDesktopListeners = useRef<(() => void) | null>(null);
  const [measured, setMeasured] = useState<{ menu: ContextMenuState; height: number } | null>(null);
  useEffect(() => () => {
    removeDesktopListeners.current?.();
    removeDesktopListeners.current = null;
  }, [menu, compact]);
  useEffect(() => {
    if (!menu || Platform.OS !== "web" || compact) return;
    const target = globalThis as unknown as {
      addEventListener?: (type: string, fn: (e: { key?: string }) => void) => void;
      removeEventListener?: (type: string, fn: (e: { key?: string }) => void) => void;
    };
    const onDismiss = () => onClose();
    target.addEventListener?.("resize", onDismiss);
    target.addEventListener?.("blur", onDismiss);
    return () => {
      target.removeEventListener?.("resize", onDismiss);
      target.removeEventListener?.("blur", onDismiss);
    };
  }, [menu, compact, onClose]);

  if (!menu) return null;

  if (compact || Platform.OS !== "web") {
    return (
      <Modal title={menu.title} open onOpenChange={(open) => { if (!open) onClose(); }}>
        <Modal.Content>
          <View style={{ gap: 4 }}>
            {menu.items.map((item) => (
              <Fragment key={item.id}>
                {item.separatorBefore ? (
                  <View style={{ height: 1, backgroundColor: p.guide, marginVertical: 4 }} />
                ) : null}
                <MenuItemRow item={item} compact onClose={onClose} p={p} />
              </Fragment>
            ))}
          </View>
        </Modal.Content>
      </Modal>
    );
  }

  const estimatedHeight = menu.items.length * ROW_HEIGHT + menu.items.filter((item) => item.separatorBefore).length * 7;
  const frame = menuFrame(menu, measured?.menu === menu ? measured.height : estimatedHeight);
  const rootStyle = {
    flex: 1,
    width: "100%",
    height: "100%",
  } as ViewStyle;
  const backdropStyle = {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  } as ViewStyle;
  const popoverStyle = {
    position: "absolute",
    ...frame,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: p.guide,
    backgroundColor: p.hover,
    padding: 4,
    shadowColor: "#000000",
    shadowOpacity: 0.28,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    elevation: 16,
  } as unknown as ViewStyle;

  const stopBackdropContext = {
    onContextMenu: (e: WebContextEvent) => {
      e.preventDefault();
      onClose();
    },
  } as Record<string, unknown>;

  return (
    <RNModal transparent visible animationType="none" onRequestClose={onClose} onShow={() => {
      const view = popover.current as unknown as WebMenuView | null;
      if (!view) return;
      const document = view.ownerDocument;
      const onKey = (event: WebMenuKeyEvent) => {
        if (event.key !== "Escape") {
          navigateMenu(event, view);
          return;
        }
        event.preventDefault();
        event.stopPropagation();
        onClose();
      };
      removeDesktopListeners.current?.();
      document.addEventListener("keydown", onKey, true);
      removeDesktopListeners.current = () => {
        document.removeEventListener("keydown", onKey, true);
      };
      menuItems(view)[0]?.focus();
    }}>
      <View style={rootStyle}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close menu"
          onPress={onClose}
          style={backdropStyle}
          {...stopBackdropContext}
        />
        <View
          ref={popover}
          testID="tree-sidebar-context-menu"
          accessibilityRole="menu"
          accessibilityLabel={menu.title}
          style={popoverStyle}
        >
          <ScrollView
            onContentSizeChange={(_width, height) =>
              setMeasured((previous) => previous?.menu === menu && previous.height === height ? previous : { menu, height })}
          >
            {menu.items.map((item) => (
              <Fragment key={item.id}>
                {item.separatorBefore ? (
                  <View style={{ height: 1, backgroundColor: p.guide, marginVertical: 3, marginHorizontal: 6 }} />
                ) : null}
                <MenuItemRow item={item} compact={false} onClose={onClose} p={p} />
              </Fragment>
            ))}
          </ScrollView>
        </View>
      </View>
    </RNModal>
  );
}

function MenuItemRow({
  item,
  compact,
  onClose,
  p,
}: {
  item: ContextMenuItem;
  compact: boolean;
  onClose(): void;
  p: Palette;
}) {
  const row = useRef<View>(null);
  const [focused, setFocused] = useState(false);
  const color = item.disabled ? p.muted : item.danger ? p.danger : p.foreground;
  return (
    <Pressable
      ref={row}
      accessibilityRole={compact ? "button" : "menuitem"}
      accessibilityLabel={item.label}
      accessibilityHint={item.disabledReason}
      accessibilityState={{ disabled: !!item.disabled }}
      disabled={item.disabled}
      onPress={() => {
        if (item.disabled) return;
        onClose();
        item.onPress();
      }}
      onPointerEnter={() => { if (!compact && !item.disabled) row.current?.focus(); }}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={({ pressed }) => ({
        minHeight: compact ? 44 : ROW_HEIGHT,
        paddingHorizontal: compact ? 12 : 8,
        paddingVertical: compact ? 10 : 4,
        borderRadius: 7,
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        opacity: item.disabled ? 0.5 : 1,
        backgroundColor: !item.disabled && pressed
          ? p.pressed
          : !item.disabled && focused
            ? p.accentTintStrong
            : "transparent",
      })}
    >
      <View style={{ width: 16, alignItems: "center" }}>
        {item.icon ? <Icon name={item.icon} size={15} color={item.danger && !item.disabled ? p.danger : p.muted} /> : null}
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text numberOfLines={1} style={{ color, fontSize: compact ? 14 : 13, fontWeight: "500" }}>
          {item.label}
        </Text>
        {compact && item.disabled && item.disabledReason ? (
          <Text numberOfLines={1} style={{ color: p.muted, fontSize: 11, marginTop: 1 }}>
            {item.disabledReason}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}
