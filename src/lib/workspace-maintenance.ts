// Temporary fail-closed release until account/credit permissions, variable-cost
// generation and external publishing can be validated against isolated staging.
// Do not flip this by deploying a branch with unverified database/provider keys.
export const WORKSPACE_MAINTENANCE = true;
export const WORKSPACE_PAUSED = "New AI generation, voice training and external publishing are temporarily paused. Existing accounts can access saved content; try the free Release Draft Desk.";
export function isPausedWorkspaceRequest(path: string, method: string) {
  return WORKSPACE_MAINTENANCE && method === "POST" && ["/api/generate", "/api/voice-profile", "/api/publish/discord"].includes(path.replace(/\/$/, ""));
}
