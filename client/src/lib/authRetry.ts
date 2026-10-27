/**
 * Retry rule for the sign in check (GET /api/auth/user).
 *
 * A 401 is not an error here: fetchUser turns it into `null`, signed out. What
 * reaches this rule is a network failure (status 0), a server error, or a
 * refusal. The first two are often transient, so try again; a refusal (403)
 * will answer the same way every time.
 *
 * Before this, useAuth had `retry: false` and one dropped request showed a
 * signed in player the signed out landing.
 */
export const AUTH_CHECK_RETRIES = 2;

const FORBIDDEN = 403;

export function shouldRetryAuthCheck(
  failureCount: number,
  error: { status?: number } | null | undefined,
): boolean {
  if (failureCount >= AUTH_CHECK_RETRIES) return false;
  return error?.status !== FORBIDDEN;
}
