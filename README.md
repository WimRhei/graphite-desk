# Graphite Desk

Graphite Desk gives Paseo a modern desktop interface with a cleaner composer, consistent typography, quieter status indicators, and the Graphite Blue dark theme. The sidebar groups projects by host and brings pinning and archiving into the chat list.

## Setup

Paseo 0.18.2 or later is required. For one desktop client, install the plugin on that client's primary daemon. Its sidebar can display projects and sessions from connected hosts.

```sh
paseo plugin install git:WimRhei/paseo-local-ui
```

Choose **Tree Sidebar (Local)** in Settings → Sidebar and **Graphite Blue** in Settings → Appearance. Font size, weight and reply font are in Settings → Plugins → Graphite Desk → Interface typography. Git on the daemon host is used for worktree badges. AI rename uses the optional Custom Title plugin on the same host.

The sidebar is derived from [Tree Sidebar](https://github.com/NightWatcher314/paseo-tree-sidebar). See the two MIT license files for attribution and [OVERVIEW.md](OVERVIEW.md) for details about data and commands.

```sh
npm ci --ignore-scripts
npm run typecheck
npm run typecheck:tests
npm test
```
