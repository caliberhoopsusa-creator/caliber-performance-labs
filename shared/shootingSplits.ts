/**
 * Made versus attempted for the three basketball shooting splits.
 *
 * The Log form used to clamp made down to attempted in an effect. Made is the
 * left hand input, so a player who typed 7 made before 15 attempted had it
 * reset to 0, and the game saved as 0/15. This reports the problem instead of
 * changing the number. POST /api/games enforces the same rule on the server.
 *
 * Note: on this platform fgMade is two point field goals only. Threes are
 * counted separately (points = fgMade * 2 + threeMade * 3 + ftMade), so there
 * is no "threes cannot exceed field goals" rule.
 */

const SPLITS = [
  { made: "fgMade", attempted: "fgAttempted", label: "Field goals" },
  { made: "threeMade", attempted: "threeAttempted", label: "Threes" },
  { made: "ftMade", attempted: "ftAttempted", label: "Free throws" },
] as const;

export type ShootingMadeField = (typeof SPLITS)[number]["made"];

type ShootingInput = Partial<Record<string, unknown>>;

function count(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

/** Errors keyed by the made field they belong to. Empty when the line is valid. */
export function shootingSplitErrors(
  stats: ShootingInput,
): Partial<Record<ShootingMadeField, string>> {
  return Object.fromEntries(
    SPLITS
      .filter(({ made, attempted }) => count(stats[made]) > count(stats[attempted]))
      .map(({ made, label }) => [made, `${label} made cannot be more than attempted.`]),
  );
}
