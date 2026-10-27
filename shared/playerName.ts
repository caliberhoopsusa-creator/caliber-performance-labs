/**
 * Player name rule, shared by the sign up form and the profile route.
 *
 * Sign up used to send `email.split("@")[0]` as the name, so real cards read
 * like `jdoe2009`. The name is the biggest type on the card, so the form now
 * asks for it, and both sides validate with this one function so the rule
 * cannot drift between them (same pattern as shared/age.ts).
 */

/** Long enough for a full name, short enough to fit the card's name slot. */
export const MAX_PLAYER_NAME_LENGTH = 60;

/** At least one letter in any script, so "1234" or "..." is not a name. */
const HAS_LETTER = /\p{L}/u;

/**
 * Returns the name trimmed with inner whitespace collapsed, or null when it is
 * empty, too long, or has no letters.
 */
export function normalizePlayerName(value: unknown): string | null {
  if (typeof value !== "string") return null;

  const name = value.trim().replace(/\s+/g, " ");
  if (!name || name.length > MAX_PLAYER_NAME_LENGTH) return null;
  if (!HAS_LETTER.test(name)) return null;

  return name;
}
