Graphite Desk modernizes the Paseo desktop interface. Graphite Blue gives the composer, chat transcript, file panels and sidebar a consistent dark palette. You can adjust interface typography, and running indicators use quiet, slow animations.

The sidebar groups projects by host and organizes related sessions together. Chats can be pinned or archived, and hidden projects can be restored in the sidebar settings.

Select **Tree Sidebar (Local)** in Settings → Sidebar and **Graphite Blue** in Settings → Appearance. The interface typography page offers font size, weight and proportional or terminal-style replies. The detailed appearance changes, including the composer and status indicators, apply on desktop and web. Paseo 0.18.2 or later is required. Git on the daemon host enables worktree badges. AI rename uses the separately installed Custom Title plugin and its configured model.

## Data and permissions

The plugin reads connected hosts, projects, workspace and session metadata through the Paseo API. It stores sidebar order, pins and project visibility on the primary daemon under `$PASEO_HOME/paseo-local-ui/`, and typography preferences in the client. It can copy existing Tree Sidebar state on first use and keeps the source data readable by Tree Sidebar.

The plugin reads the daemon configuration to check whether Custom Title is enabled. It runs read-only Git commands for worktree badges and uses the local Paseo CLI for agent rename and confirmed removal of projects from Paseo. Archive and worktree cleanup are user actions. The plugin has no direct external network requests. AI rename is handled by Custom Title, which may send data to the configured model provider.
