-- A board treated as a project: its overview (summary, client, the client's coordinator, team, goal, dates, health,
-- other details) and scope (each item agreed or not agreed), one record per board (src/shared/project.ts,
-- src/worker/routes/project.ts). Milestones are the board's own tasks marked as milestones (task_schedules.milestone).
-- version guards against two people saving over each other.
CREATE TABLE board_projects (
  board_id TEXT PRIMARY KEY REFERENCES boards(id) ON DELETE CASCADE,
  workspace_id TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  data_json TEXT NOT NULL DEFAULT '{}',
  version INTEGER NOT NULL DEFAULT 1,
  updated_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  updated_at INTEGER NOT NULL
);
