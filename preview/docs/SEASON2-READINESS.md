# Season 2 readiness

December 5, 2026. What stands between the offseason site and a live Season 2.
Nothing here launches a season, changes production data or deploys.

## Where things stand

- The live site (`build:live`) is the official Season 1 archive with an
  offseason homepage. Its Season 1 archive hash is unchanged.
- The Season 2 experience (standings, pods, bracket, scorecards, result
  graphics, commissioner publishing) is built and tested, but only against the
  fictional teams and fixtures in `src/data.ts`. See
  [SEASON2-PLAYER-RECHECK.md](SEASON2-PLAYER-RECHECK.md).
- Confirmed by Jason on December 5, 2026: Season 2 runs April through
  October 31, 2027 (or until the last match), with a $200 buy-in per team.
  These live in `src/season2.ts`, and the offseason homepage, rules note and
  page descriptions now show the season window. The buy-in is not shown
  publicly yet.

## Decisions only the commissioner can make

Each item is a placeholder until Jason confirms it. Do not infer any of them
from the fictional preview.

1. **Round deadlines:** the exact April start day and the deadline for each
   round inside the April to October window. _Placeholder: TBD._
2. **Field and format:** number of teams, pods, matches per team, playoff size.
   Season 1 was 18 teams, six pods of three, two pod matches, eight-team
   playoff. _Placeholder: assumed the same until confirmed._
3. **Roster:** the confirmed pairs and the pod draw. Jason will fix the roster
   later. _Placeholder: TBD._
4. **Payouts:** how the $200-per-team pot is paid out (at 18 teams, $3,600).
   The preview's sample purse still uses an illustrative $250 per team.
   _Placeholder: TBD._
5. **Open rules:** unresolved-tie procedure, any extension procedure for
   unplayed matches. Already confirmed on
   November 5, 2026: GHIN is the source of truth, 90% four-ball allowance,
   lowest player at zero, one stroke per hole maximum, full cards for pod
   matches, winner and margin only for playoffs.
6. **Publishing path:** keep the current static path (commissioner sends
   results to an AI chat, a validated JSON file is committed, the site is
   redeployed), or fund a separate authenticated publishing service. The
   static path needs no new infrastructure.

## Engineering work once those are decided

1. Add a real Season 2 roster and fixture source, kept separate from the
   fictional demo fixtures, so the demo and its tests keep working.
2. Add an in-season live build mode that reads the real roster, uses the real
   clock instead of `PREVIEW_NOW`, and drops sample wording (demo strip, sample
   awards copy, the `PREVIEW · SAMPLE DATA` graphic footer).
3. Point `npm run results` validation at the live roster. `publication.ts`
   already expects season 2027.
4. Replace the offseason homepage and the Season 1 rules page with Season 2
   copy from the confirmed decisions.
5. Extend `test:offseason`-style browser coverage to the live season build.
6. At season end, add Season 2 to History as its own immutable archive with a
   pinned hash, like Season 1.
7. Optional, before the season rather than during it: evaluate Next.js 16 and
   ESLint 10. Both are major upgrades; 15.5.29 is the newest 15.x release today.

## Done so far

- Patched the two open npm advisories (`cross-spawn`, a development-only
  `minimatch` copy) with `npm audit fix`. `npm audit` reports 0 vulnerabilities.
- Added `src/season2.ts` with the confirmed season window and buy-in, and
  replaced "details coming this winter" copy on the offseason site with the
  season window.
