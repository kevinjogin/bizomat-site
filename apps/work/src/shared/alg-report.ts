// The role is resolved from the authenticated session on the server.
export function canUseAlgReport(email: string, platformRole: string | null | undefined) {
  return email.trim().toLowerCase() === 'kevin@kevos.com' && (platformRole === 'admin' || platformRole === 'founder');
}
