// A project block: its header and menu, its rows, pointer rows and the folded groups at its end.
import { memo, useContext, useMemo, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useAgent, useHosts, useProject, useTranslation, useWorkspace, type AgentRef, type ProjectRef } from "@getpaseo/plugin/client";
import { Icon, copyText, useToast } from "@getpaseo/plugin/client/ui";
import { type ProjectTree, type TreeNode, type TreePointer } from "../../shared/tree";
import { projectOverflowKey } from "../../shared/sidebar-logic";
import { ProviderMark, StatusMark, agentBucket } from "../marks";
import { hostColor, ROW, SESSION_ICON_SLOT, type Bucket } from "../look";
import { chatText } from "../chat-strings";
import { DeleteProjectModal, HideProjectModal, useDeleteProject, useHideProject } from "../hide-project";
import { sidebarText } from "../sidebar-strings";
import { useKeyed } from "../keyed-store";
import { ContextMenuArea, type ContextMenuItem } from "../sidebar/context-menu";
import { extText } from "../sidebar/ext-strings";
import { workspaceCustomTitle } from "../workspace-naming";
import {
  EMPTY_LAST_TRAIL,
  TrailContext,
  DragTargetContext,
  type Ctx,
  NO_POINTERS,
  IDLE_CONTINUES,
  EMPTY_MID_TRAIL,
} from "./context";
import { ProjectName, DragItem, Row, titleStyle, Glyph, useDragSource } from "./row";
import { Node } from "./node";

// Filled paths keep the globe legible at badge size, independent of the theme's icon stroke width.
const remoteGlobe = {
  svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10" fill="currentColor">
    <path fill-rule="evenodd" d="M5 .35a4.65 4.65 0 1 0 0 9.3 4.65 4.65 0 0 0 0-9.3Zm0 1.3a3.35 3.35 0 1 1 0 6.7 3.35 3.35 0 0 1 0-6.7Z"/>
    <path fill-rule="evenodd" d="M5 .8c-1.2 0-2.2 1.88-2.2 4.2s1 4.2 2.2 4.2 2.2-1.88 2.2-4.2S6.2.8 5 .8Zm0 1.15c.4 0 1 1.2 1 3.05s-.6 3.05-1 3.05-1-1.2-1-3.05.6-3.05 1-3.05Z"/>
    <path d="M1.1 4.4h7.8v1.2H1.1z"/>
  </svg>`,
};

/** The head of one host's section, shown when more than one host is configured. */
export const HostHeader = memo(function HostHeader({ hostId, first, ctx }: { hostId: string; first: boolean; ctx: Ctx }) {
  const status = useHosts().find((h) => h.serverId === hostId)?.status;
  const label = ctx.hostLabel(hostId) ?? hostId;
  const { p, g } = ctx;
  return (
    <View
      accessibilityRole="header"
      accessibilityLabel={label}
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        paddingLeft: 8,
        paddingRight: 8,
        marginTop: first ? 6 : g.projectBlockGap,
        marginBottom: 4,
        opacity: status === "online" ? 1 : 0.6,
      }}
    >
      <Icon name="Server" size={12} color={p.muted} />
      <Text numberOfLines={1} selectable={false} style={{ flex: 1, color: p.hostLabel, fontSize: 11, fontWeight: "600", letterSpacing: 0.4 }}>
        {label}
      </Text>
    </View>
  );
});

/** A project header and its aligned session rows. */
export const ProjectBlock = memo(function ProjectBlock({ project, primary, overflow, inactive, latestSession, ctx }: {
  project: ProjectTree;
  primary: readonly TreeNode[];
  overflow: readonly TreeNode[];
  inactive: readonly TreeNode[];
  latestSession?: AgentRef;
  ctx: Ctx;
}) {
  const ref = ctx.projectRefs.get(project.projectKey);
  const open = ctx.isProjectOpen(project.projectKey);
  const { g } = ctx;
  const { t } = useTranslation(sidebarText);
  const pointers = open ? (project.pointers ?? NO_POINTERS) : NO_POINTERS;
  const moreKey = projectOverflowKey(project.projectKey);
  const moreOpen = ctx.isGroupOpen(moreKey);
  const canExpand = overflow.length > 0;
  // The key the idle-workspaces group used, so a group someone opened stays open.
  const inactiveKey = `idle:${project.projectKey}`;
  const foldInactive = ctx.settings.olderSessions !== "off";
  const inactiveOpen = !foldInactive || ctx.isGroupOpen(inactiveKey);
  const hasVisibleBody = primary.length > 0 || pointers.length > 0 || inactive.length > 0;
  const projectsGroup = ctx.projectsGroup(project.projectKey);
  const target = useMemo(() => ({ group: projectsGroup, key: project.projectKey }), [projectsGroup, project.projectKey]);
  const group = ctx.rootGroup(project.projectKey);
  const projectPending = useKeyed(ctx.projectPendingPermissions, project.projectKey) ?? false;
  const hasPendingPermission = !open && projectPending;
  if (!ref) return null;
  const renderRoot = (node: TreeNode, last: boolean) => (
    <Node
      key={node.key}
      node={node}
      group={group}
      depth={0}
      place={null}
      trailContinues={EMPTY_LAST_TRAIL.continues}
      trailLast={last}
      ctx={ctx}
    />
  );
  const isLastSection = pointers.length === 0 && inactive.length === 0;
  const moreLabel = t(moreOpen ? "collapseProjectSessions" : "expandProjectSessions");
  return (
    <DragItem target={target} inset={0} paddingBottom={hasVisibleBody ? g.projectBlockGap : 2} ctx={ctx}>
      <DragTargetContext.Provider value={target}>
        <ProjectRow reference={ref} latestSession={latestSession} open={open} hasPendingPermission={hasPendingPermission} ctx={ctx} />
      </DragTargetContext.Provider>
      {primary.map((node, i) => renderRoot(node, i === primary.length - 1 && !canExpand && isLastSection))}
      {canExpand ? (
        <Row depth={0} active={false} expanded={moreOpen} label={moreLabel} onPress={() => ctx.toggleGroup(moreKey)} ctx={ctx}>
          {(hovered) => (
            <>
              <View pointerEvents="none" style={{ width: SESSION_ICON_SLOT }} />
              <Text
                testID="tree-sidebar-project-overflow-label"
                numberOfLines={1}
                style={{
                  ...titleStyle(ctx, false),
                  fontWeight: "400",
                  opacity: hovered ? 0.9 : 0.64,
                }}
              >
                {moreLabel}
              </Text>
            </>
          )}
        </Row>
      ) : null}
      {moreOpen ? overflow.map((node, i) => renderRoot(node, i === overflow.length - 1 && isLastSection)) : null}
      {pointers.map((pointer, i) => (
        <TrailContext.Provider key={pointer.key} value={i === pointers.length - 1 && inactive.length === 0 ? EMPTY_LAST_TRAIL : EMPTY_MID_TRAIL}>
          <PointerRow pointer={pointer} projectKey={project.projectKey} ctx={ctx} />
        </TrailContext.Provider>
      ))}
      {foldInactive && inactive.length > 0 ? (
        <TrailContext.Provider value={EMPTY_LAST_TRAIL}>
          <FoldGroupRow label={t("inactiveGroup", { n: inactive.length })} open={inactiveOpen} onPress={() => ctx.toggleGroup(inactiveKey)} ctx={ctx} />
        </TrailContext.Provider>
      ) : null}
      {inactive.length > 0 && inactiveOpen
        ? inactive.map((node, i) => (
            <Node
              key={node.key}
              node={node}
              group={inactiveKey}
              depth={foldInactive ? 1 : 0}
              place={null}
              trailContinues={foldInactive ? IDLE_CONTINUES : EMPTY_LAST_TRAIL.continues}
              trailLast={i === inactive.length - 1}
              ctx={ctx}
            />
          ))
        : null}
    </DragItem>
  );
});

/** The project's "Inactive" group, closed by default: quiet sessions and empty workspaces. */
export function FoldGroupRow({ label, open, onPress, ctx }: { label: string; open: boolean; onPress(): void; ctx: Ctx }) {
  const { p } = ctx;
  return (
    <Row depth={0} active={false} label={label} onPress={onPress} ctx={ctx}>
      {(hovered) => (
        <>
          <Glyph name={open ? "ChevronDown" : "ChevronRight"} ctx={ctx} />
          <Text numberOfLines={1} style={{ ...titleStyle(ctx, hovered), color: hovered ? p.foreground : p.muted }}>
            {label}
          </Text>
        </>
      )}
    </Row>
  );
}

/**
 * Stands in a project for its sessions that sit under another project's row (they follow the
 * session that started them). Pressing it jumps to that row; its chevron lists the sessions here.
 */
export function PointerRow({ pointer, projectKey, ctx }: { pointer: TreePointer; projectKey: string; ctx: Ctx }) {
  const { t } = useTranslation(sidebarText);
  const { p } = ctx;
  const rootRef = pointer.rootAgent ? ctx.agentRefs.get(pointer.rootAgent) : undefined;
  const agentLabel = useAgent(rootRef ?? pointer.rootAgent ?? "", (a) => a.title ?? a.provider) ?? "";
  // Named as its row shows it: a workspace row reads its workspace title first.
  const rootWorkspace = ctx.workspaceRefs.get(pointer.rootKey);
  const workspaceTitle = useWorkspace(rootWorkspace ?? "", (w) => workspaceCustomTitle(w)) ?? null;
  const rootLabel = workspaceTitle || agentLabel;
  const projectRef = ctx.projectRefs.get(pointer.rootProject);
  const label = t("pointerRow", { n: pointer.agents.length, root: rootLabel });
  const listKey = `${pointer.key}\u0000${projectKey}`;
  const open = ctx.isGroupOpen(listKey);
  const trail = useContext(TrailContext);
  return (
    <>
      <Row depth={0} active={false} label={label} onPress={() => ctx.reveal(pointer.rootProject, pointer.rootKey)} ctx={ctx}>
        {(hovered) => (
          <>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: open }}
              accessibilityLabel={t(open ? "pointerHide" : "pointerShow")}
              hitSlop={6}
              onPress={(e) => {
                e.stopPropagation();
                ctx.guard(() => ctx.toggleGroup(listKey))();
              }}
            >
              <Glyph name={open ? "ChevronDown" : "CornerUpRight"} ctx={ctx} />
            </Pressable>
            <Text numberOfLines={1} style={{ ...titleStyle(ctx, hovered), color: hovered ? p.foreground : p.muted }}>
              {t("pointerCount", { n: pointer.agents.length })}
              {projectRef ? <ProjectName reference={projectRef} /> : null}
              {rootLabel ? ` · ${rootLabel}` : ""}
            </Text>
          </>
        )}
      </Row>
      {open
        ? pointer.agents.map((agentKey, i) => (
            <TrailContext.Provider
              key={agentKey}
              value={{ continues: [...trail.continues, !trail.last], last: i === pointer.agents.length - 1 }}
            >
              <PointedAgentRow agentKey={agentKey} ctx={ctx} />
            </TrailContext.Provider>
          ))
        : null}
    </>
  );
}

/** One session a pointer row lists: opens it, which also shows it under its root. */
export function PointedAgentRow({ agentKey, ctx }: { agentKey: string; ctx: Ctx }) {
  const { p } = ctx;
  const reference = ctx.agentRefs.get(agentKey);
  const agent = useAgent(reference ?? agentKey, (a) => ({
    title: a.title,
    provider: a.provider,
    status: a.status,
    requiresAttention: a.requiresAttention,
    attentionReason: a.attentionReason,
  }));
  const title = agent?.title || agent?.provider || agentKey;
  const active = ctx.view.active.agent?.key === agentKey;
  return (
    <Row depth={1} active={active} label={title} onPress={() => (reference ? ctx.view.navigation.openAgent(reference) : undefined)} ctx={ctx}>
      {(hovered) => (
        <>
          {agent ? <ProviderMark provider={agent.provider} p={p} /> : null}
          <Text numberOfLines={1} style={titleStyle(ctx, hovered, active)}>
            {title}
          </Text>
          {agent && reference ? <StatusMark bucket={agentBucket(agent, ctx.hasPendingPermission(reference))} p={p} /> : null}
        </>
      )}
    </Row>
  );
}

/** Project header shares its icon and title columns with first-level sessions. */
export const ProjectRow = memo(function ProjectRow({
  reference,
  latestSession,
  open,
  hasPendingPermission,
  ctx,
}: {
  reference: ProjectRef;
  latestSession?: AgentRef;
  open: boolean;
  hasPendingPermission: boolean;
  ctx: Ctx;
}) {
  const toast = useToast();
  const { t } = useTranslation(sidebarText);
  const { t: te } = useTranslation(extText);
  const { t: tc } = useTranslation(chatText);
  const project = useProject(reference, (pr) => ({ displayName: pr.displayName, rootPath: pr.rootPath }));
  const chat = ctx.isChatProject(reference.key);
  const displayName = chat ? tc("title") : project?.displayName;
  const host = ctx.hostLabel(reference.hostId);
  const connection = useHosts().find((entry) => entry.serverId === reference.hostId);
  const remote = ctx.ownHost !== null && reference.hostId !== ctx.ownHost;
  const showRemoteHost = !ctx.settings.showHostHeaders && remote;
  const remoteLabel = connection?.label || host || reference.hostId;
  // Menus and the hide dialog name the host too, so the right one of two same-named projects is meant.
  const name = displayName && host ? `${displayName} · ${host}` : displayName;
  const [hovered, setHovered] = useState(false);
  const [newActionFocused, setNewActionFocused] = useState(false);
  const hide = useHideProject(reference);
  const removal = useDeleteProject(reference);
  const dragTarget = useContext(DragTargetContext);
  const dragSource = useDragSource(dragTarget, ctx);
  // Folded, the header stands in for its rows: it shows the most urgent state among them.
  const projectUrgency = useKeyed(ctx.projectUrgent, reference.key);
  const workspaceUrgency: Bucket = !open ? (projectUrgency ?? "done") : "done";
  const urgent = hasPendingPermission ? "needs_input" : workspaceUrgency;
  // Folded over the workspace that is open right now: the header is the only place left to show it.
  const activeKey = ctx.view.active.workspace?.key ?? null;
  const holdsActive = !open && activeKey !== null && ctx.workspaceProject.get(activeKey) === reference.key;
  const { p, g } = ctx;
  const remoteColor = showRemoteHost ? hostColor(p, reference.hostId) : p.muted;
  if (!name || !project) return null;

  const buildMenuItems = (): ContextMenuItem[] => [
    {
      id: "new-session",
      label: chat ? tc("newChat") : te("newSession"),
      icon: "SquarePen",
      onPress: () => ctx.view.navigation.openProject(reference),
    },
    ...(latestSession && connection?.status === "online" ? [{
      id: "resume-latest-session",
      label: t("resumeLatestSession"),
      icon: "History",
      onPress: () => ctx.view.navigation.openAgent(latestSession),
    }] : []),
    {
      id: "copy-path",
      label: te("copyPath"),
      icon: "Folder",
      onPress: () => {
        copyText(project.rootPath).then(() => toast.show(te("copiedPath"))).catch(() => toast.error(te("copyFailed")));
      },
    },
    {
      id: "hide",
      label: t("hide"),
      icon: "EyeOff",
      separatorBefore: true,
      onPress: hide.begin,
    },
    // General's folder holds every free chat; removing it from Paseo would archive them all.
    ...(chat || !removal.available
      ? []
      : [
          {
            id: "remove-project",
            label: t("removeFromPaseo"),
            icon: "Trash2",
            danger: true,
            onPress: removal.begin,
          },
        ]),
  ];

  const actionTop = Math.max(2, Math.round((g.rowMinHeight - 24) / 2));
  const menuActive = ctx.contextMenuProjectKey === reference.key;
  const showNewAction = hovered || newActionFocused || menuActive;
  const hostStatus = showRemoteHost ? (connection?.status === "online" ? "online" : "offline") : undefined;
  const showStatus = urgent !== "done" || hostStatus !== undefined;
  const keepHostPosition = showRemoteHost && !ctx.compact;
  const trailingWidth = keepHostPosition ? 64 : 12 + 28 * (Number(showNewAction) + Number(showStatus));
  const openProjectMenu = (x: number, y: number) => ctx.openContextMenu(name, x, y, buildMenuItems(), reference.key);

  return (
    <>
    <HideProjectModal name={name} state={hide} p={p} />
    <DeleteProjectModal
      name={name}
      state={removal}
      inProject={(workspaceKey) => ctx.workspaceProject.get(workspaceKey) === reference.key}
      p={p}
    />
    <ContextMenuArea onContextMenu={openProjectMenu}>
    {/* Hover is tracked on the whole header so moving onto its buttons keeps them shown. */}
    <View
      {...dragSource}
      style={{ marginBottom: g.projectGapBelow }}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open, selected: holdsActive }}
        accessibilityLabel={name}
        onPress={ctx.guard(() => ctx.toggleProject(reference.key))}
        onLongPress={ctx.compact ? () => openProjectMenu(16, 16) : undefined}
        style={({ pressed }) => ({
          minHeight: g.rowMinHeight,
          paddingVertical: g.rowPaddingY,
          paddingLeft: g.slotX(0),
          paddingRight: trailingWidth,
          borderRadius: ROW.radius,
          flexDirection: "row",
          alignItems: "center",
          gap: 7,
          backgroundColor: pressed || menuActive ? p.selected : hovered ? p.hover : "transparent",
        })}
      >
        <View style={{ width: 16, height: 16, alignItems: "center", justifyContent: "center" }}>
          <Icon
            name={open && !showRemoteHost ? "FolderOpen" : "FolderClosed"}
            size={showRemoteHost ? 17 : 16}
            color={p.muted}
          />
          {showRemoteHost ? (
            <View
              pointerEvents="none"
              style={{
                position: "absolute",
                right: -2,
                bottom: -1,
                width: 11,
                height: 11,
                borderRadius: 6,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: menuActive ? p.selected : hovered ? p.hover : p.background,
              }}
            >
              <Icon icon={remoteGlobe} size={8} color={remoteColor} />
            </View>
          ) : null}
        </View>
        {/* Not selectable, so dragging the header never selects its name. */}
        <Text
          numberOfLines={1}
          selectable={false}
          style={{
            flex: 1,
            color: holdsActive || hovered || menuActive ? p.foreground : p.muted,
            fontSize: g.titleFontSize,
            fontWeight: holdsActive ? "600" : "500",
            textAlign: "left",
          }}
        >
          {displayName}
        </Text>
        {showRemoteHost ? (
          <Text numberOfLines={1} selectable={false} style={{ flexShrink: 1, maxWidth: "42%", color: p.hostLabel, fontSize: g.titleFontSize - 1 }}>
            {remoteLabel}
          </Text>
        ) : null}
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={chat ? tc("newChat") : t("newWorkspaceIn", { name })}
        hitSlop={6}
        pointerEvents={showNewAction ? "auto" : "none"}
        onFocus={() => setNewActionFocused(true)}
        onBlur={() => setNewActionFocused(false)}
        onPress={ctx.guard(() => ctx.view.navigation.openProject(reference))}
        style={({ pressed }) => ({
          position: "absolute",
          right: showStatus ? 34 : 6,
          top: actionTop,
          width: 24,
          height: 24,
          borderRadius: 6,
          alignItems: "center",
          justifyContent: "center",
          opacity: showNewAction ? 1 : 0,
          backgroundColor: pressed ? p.pressed : "transparent",
        })}
      >
        <Icon name="SquarePen" size={14} color={p.muted} />
      </Pressable>
      {showStatus ? (
        <View pointerEvents="none" style={{ position: "absolute", right: ROW.paddingRight, top: 0, bottom: 0, justifyContent: "center" }}>
          <StatusMark bucket={urgent} connection={hostStatus} p={p} />
        </View>
      ) : null}
    </View>
    </ContextMenuArea>
    </>
  );
});
