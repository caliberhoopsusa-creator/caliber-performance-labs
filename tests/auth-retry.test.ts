/**
 * When the sign in check fails for a reason other than "not signed in".
 *
 * useAuth had `retry: false`, and MainRouter treated any failed check as
 * signed out, so one dropped request showed a signed in player the signed out
 * landing (seen four times in the 2026-10-27 platform sweep).
 */
import { describe, it, expect } from "vitest";
import { shouldRetryAuthCheck, AUTH_CHECK_RETRIES } from "@/lib/authRetry";

describe("shouldRetryAuthCheck", () => {
  it("retries a network failure", () => {
    expect(shouldRetryAuthCheck(0, { status: 0 })).toBe(true);
  });

  it("retries a server error", () => {
    expect(shouldRetryAuthCheck(0, { status: 500 })).toBe(true);
    expect(shouldRetryAuthCheck(0, { status: 503 })).toBe(true);
  });

  it("does not retry a refusal, which will not change on a second try", () => {
    expect(shouldRetryAuthCheck(0, { status: 403 })).toBe(false);
  });

  it("stops after the retry limit", () => {
    expect(shouldRetryAuthCheck(AUTH_CHECK_RETRIES - 1, { status: 0 })).toBe(true);
    expect(shouldRetryAuthCheck(AUTH_CHECK_RETRIES, { status: 0 })).toBe(false);
  });

  it("retries an error with no status, since it is not a known refusal", () => {
    expect(shouldRetryAuthCheck(0, undefined)).toBe(true);
  });
});
