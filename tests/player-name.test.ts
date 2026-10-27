/**
 * Player name rule, shared by the sign up form and the profile route.
 *
 * Sign up used to send `email.split("@")[0]` as the name, so real cards read
 * like `jdoe2009`. The form now asks for a name, and both sides validate it
 * with the same function.
 */
import { describe, it, expect } from "vitest";
import { normalizePlayerName, MAX_PLAYER_NAME_LENGTH } from "@shared/playerName";

describe("normalizePlayerName", () => {
  it("returns a plain name unchanged", () => {
    expect(normalizePlayerName("Jordan Reyes")).toBe("Jordan Reyes");
  });

  it("trims the ends and collapses inner whitespace", () => {
    expect(normalizePlayerName("  Jordan   Reyes \t")).toBe("Jordan Reyes");
  });

  it("returns null for an empty or whitespace only name", () => {
    expect(normalizePlayerName("")).toBeNull();
    expect(normalizePlayerName("   ")).toBeNull();
  });

  it("returns null for a name longer than the limit", () => {
    expect(normalizePlayerName("a".repeat(MAX_PLAYER_NAME_LENGTH + 1))).toBeNull();
  });

  it("accepts a name exactly at the limit", () => {
    const name = "a".repeat(MAX_PLAYER_NAME_LENGTH);
    expect(normalizePlayerName(name)).toBe(name);
  });

  it("returns null for a name with no letters", () => {
    expect(normalizePlayerName("1234")).toBeNull();
    expect(normalizePlayerName("...")).toBeNull();
  });

  it("accepts accented letters, hyphens and apostrophes", () => {
    expect(normalizePlayerName("José O'Neil-Ávila")).toBe("José O'Neil-Ávila");
  });

  it("returns null for non string input", () => {
    expect(normalizePlayerName(undefined)).toBeNull();
    expect(normalizePlayerName(42)).toBeNull();
  });
});
