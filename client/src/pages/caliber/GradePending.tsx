/**
 * The state a player lands in immediately after sign up (pivot Section 4B).
 *
 * A brand new player has no games, so there is no grade and no stat line. The
 * honest options were a zero or a silhouette, and a zero reads as a judgement
 * on a player who has not been judged yet. So this shows the shape of the card
 * they are about to get, using their own rarity outline treatment, and says
 * plainly what produces it: logging a game.
 *
 * It used to promise film grading within 24 hours and offer a "Get notified"
 * button wired to nothing, which said "You're on the list" without saving
 * anything. Both buttons now go somewhere real.
 *
 * No fabricated grade, no placeholder numbers, no progress bar pretending to
 * know how far along the grading is.
 */
import { Link } from "wouter";
import { color, font, radius, PHOTO_ASPECT, DISPLAY_AXES } from "@/design/caliber/tokens";
import { rarityDefinition, type RarityTier } from "@shared/rarity";
import { gradePendingCopy } from "./landingCopy";

export interface GradePendingProps {
  /** A new account is Rookie for 30 days, so this is almost always "rookie". */
  tier?: RarityTier;
}

const display: React.CSSProperties = {
  fontFamily: font.display,
  fontWeight: DISPLAY_AXES.fontWeight,
  fontStretch: DISPLAY_AXES.fontStretch,
  letterSpacing: "-0.02em",
};

const micro: React.CSSProperties = {
  fontSize: 11,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  color: color.fog,
};

/** The card silhouette: real slot geometry, nothing filled in. */
function Silhouette({ tier }: { tier: RarityTier }) {
  const def = rarityDefinition(tier);
  const outline =
    tier === "rookie"
      ? `1px dashed ${color.chalkStrong}`
      : `1px solid ${color.chalkStrong}`;

  const slot = (height: number | string, label?: string) => (
    <div
      style={{
        height,
        borderRadius: radius.soft,
        background: "rgba(245,241,232,0.05)",
        display: "grid",
        placeItems: "center",
      }}
    >
      {label ? <span style={micro}>{label}</span> : null}
    </div>
  );

  return (
    <div
      data-caliber-card="pending"
      data-tier={tier}
      aria-label={gradePendingCopy.silhouetteLabel}
      style={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        gap: 16,
        padding: 24,
        border: outline,
        borderRadius: radius.card,
        background: color.court,
      }}
    >
      <span
        style={{
          ...micro,
          position: "absolute",
          top: 16,
          left: 16,
          border: `1px solid ${color.chalkStrong}`,
          borderRadius: radius.soft,
          padding: "3px 8px",
          ...display,
          fontSize: 11,
        }}
      >
        {def.label}
      </span>

      {/* Slot 2: the photo window, at the real 4:5. */}
      <div style={{ border: `1px solid ${color.chalk}`, padding: 4, marginTop: 20 }}>
        <div style={{ aspectRatio: String(PHOTO_ASPECT), background: "rgba(245,241,232,0.05)" }} />
      </div>

      {/* Slots 3 and 4. */}
      {slot(30)}
      {slot(12)}

      {/* Slot 5: where the grade will land. The only labelled slot. */}
      <div
        style={{
          borderTop: `1px solid ${color.chalk}`,
          borderBottom: `1px solid ${color.chalk}`,
          padding: "20px 0",
          display: "grid",
          placeItems: "center",
        }}
      >
        <span style={micro}>{gradePendingCopy.silhouetteLabel}</span>
      </div>

      {/* Slot 6. */}
      <div style={{ display: "flex", gap: 20 }}>
        {slot(28)}
        {slot(28)}
      </div>
    </div>
  );
}

/** Keeps the primary action on the first screen of a 390x844 phone. */
const SILHOUETTE_MAX_WIDTH = 240;

const button: React.CSSProperties = {
  display: "block",
  textAlign: "center",
  textDecoration: "none",
  color: color.bone,
  borderRadius: radius.pill,
  fontFamily: font.body,
};

export default function GradePending({ tier = "rookie" }: GradePendingProps) {
  return (
    <div
      style={{
        minHeight: "100vh",
        background: color.court,
        color: color.bone,
        fontFamily: font.body,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 20,
        padding: "20px 20px 64px",
      }}
    >
      {/* Narrower than the real card on purpose. At 360 the silhouette was
          595px tall and pushed "Log a game" below the fold on a 390x844
          phone, so a new player saw a blank card and no next step. */}
      <div style={{ width: "100%", maxWidth: SILHOUETTE_MAX_WIDTH }}>
        <Silhouette tier={tier} />
      </div>

      <div style={{ maxWidth: 360, textAlign: "center", display: "flex", flexDirection: "column", gap: 10 }}>
        <h1 style={{ ...display, fontSize: 32, margin: 0, textWrap: "balance" }}>
          {gradePendingCopy.heading}
        </h1>
        <p style={{ margin: 0, fontSize: 15, lineHeight: 1.55, color: color.fog }}>
          {gradePendingCopy.body}
        </p>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 10, width: "100%", maxWidth: 360 }}>
        {/* /analyze is the same Log page the CALIBER nav links to. */}
        <Link
          href="/analyze"
          style={{
            ...button,
            background: color.red,
            padding: "14px 24px",
            fontSize: 16,
            fontWeight: 600,
          }}
        >
          {gradePendingCopy.primaryCta}
        </Link>

        <Link
          href="/leaderboard"
          style={{
            ...button,
            border: `1px solid ${color.chalkStrong}`,
            padding: "12px 24px",
            fontSize: 15,
          }}
        >
          {gradePendingCopy.secondary}
        </Link>
      </div>
    </div>
  );
}
