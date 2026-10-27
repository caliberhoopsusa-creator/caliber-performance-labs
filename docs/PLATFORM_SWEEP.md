# Platform sweep, 2026-10-27

## Status (end of 2026-10-27)

Operator chose **core only**. Done and committed:

- Recruiting's five always 403 routes fixed (`24815f5`).
- Core surface behind `ENABLE_PLAYER_EXTRAS`, off by default (`8792e9b`).
  A player reaches Card, Board, Log, Recruiting (and colleges), their profile
  page (`/players/:id`, the only profile editor), grade-pending, roster,
  pricing and legal. All in the CALIBER shell; Recruiting is in the nav.
  The other 29 routes redirect home. Dead `/shop` link removed from the
  profile's inventory tab.
- Auth check retries, and shows a retry screen instead of the landing
  (`917519f`).
- Pricing error state; legal pages drop the public nav when signed in
  (`55ebb80`).

Re-swept after: 14 core routes in the CALIBER shell, 0 forbidden responses,
29 extras redirect home.

Still open:
- Recruiting, the profile page, pricing and legal are SIGNAL styled inside the
  CALIBER shell. Next: port Recruiting and build a CALIBER profile editor.
- The Log form redesign (copy and styling are coach facing).
- An unknown URL renders the SIGNAL 404 page with SIGNAL chrome.
- Server APIs behind the extras flag are still reachable directly; only the
  pages are hidden.
- The test suite's cleanup deletes every player named `Test%` in the live DB.
  Useful for test players, dangerous for a real player with that name.

---

Goal set by the operator: **a clean platform that is functional.** No
deadline (the Nike beta was dropped).

Method: signed in as a test player (`Test Sweep`, player 1349, removed by the
suite's own cleanup on the next `npx vitest run`) and loaded all 45 routes a
player can reach (`shared/roles.ts`: 16 shared, 29 player only) at 390x844 on
the dev server. Recorded the final URL, the shell, the page text, and console
errors. Screenshots were kept in the session scratchpad, not the repo.

## Broken: fix, no product decision needed

1. **NCAA eligibility and event registration are dead for every player.**
   Five routes (`server/routes.ts` around 17083 to 17277) check
   `(req.user as any).playerId`. The session user is
   `{ claims: { sub }, userId }` (`replitAuth.ts:65`), so it is always
   undefined and every request is a 403, including a player's own data.
   Visible on `/recruiting`.
2. **`/pricing` renders a blank page** when `/api/stripe/products` fails
   (locally it always does: the Stripe connector needs `X_REPLIT_TOKEN`). No
   error state. Probably works on Replit, but a failure should not blank it.
3. **A signed in player was shown the signed out landing** on `/scout`,
   `/discover/highlights`, `/players/:id/card` and `/players/:id/caliber`
   during the sweep. Not reproduced in 36 further loads. Likely cause:
   `useAuth` has `retry: false` and `MainRouter` treats any failed auth check
   as signed out. A network error should show a retry, not the landing.
4. **`/shop` 404s** (from APP_AUDIT, still true). `/settings` and `/profile`
   also 404; check whether anything links to them.

## Does not belong in front of a player: needs a decision

- **`/players`**: "Team management, player roster, Add player". Lists every
  player on the platform with View and Edit buttons. A coach page.
- **`/report-card`**: "Generate printable player reports for recruiters and
  parents", pick any player. A coach tool.
- **`/video`**: "Select player, or enter custom". Coach framed, and paid.
- **`/canvas`**: an older card designer ("Caliber Blue" accent, SIGNAL
  templates) that duplicates the CALIBER card's share.
- **`/players/:id/card`**: the SIGNAL card, next to the CALIBER card at
  `/players/:id/caliber`.
- **`/analytics?tab=leaderboard`**: a second leaderboard.

## Everything else

About 30 routes work but are SIGNAL styled and reachable only by URL or the
old menus, which the player shell no longer shows: analytics, performance,
schedule, highlights, reels, teams, leagues, recruiting, colleges,
who's watching, recruiter directory, transfer portal, community and its tabs.
They are not broken; they are a second product inside the first.

## Live database residue visible to players

- `caliber-visualcheck-1790697588` (player 1262): #1 on the board, listed on
  `/players`.
- Player 1264 (blank name).
- `Test League 1787692539206` with `Test Team ...`: on `/leagues`. From an
  older test run that did not reach its cleanup.

Operator SQL for 1262 and 1264 exists; the league needs one too.
