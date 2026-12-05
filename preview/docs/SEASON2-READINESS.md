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
- Season 1 ran May 1 to October 1: pod matches in May and June, quarterfinals in
  July, semifinals in August, the final in September. If Season 2 follows the
  same calendar, the field and pods need to be final by about mid-April 2027.

## Decisions only the commissioner can make

Each item is a placeholder until Jason confirms it. Do not infer any of them
from the fictional preview.

1. **Dates:** season start and end, and the deadline for each round.
   _Placeholder: TBD._
2. **Field and format:** number of teams, pods, matches per team, playoff size.
   Season 1 was 18 teams, six pods of three, two pod matches, eight-team playoff.
   _Placeholder: TBD._
3. **Roster:** the confirmed pairs and the pod draw. _Placeholder: TBD._
4. **Money:** buy-in, payout amounts and how prizes split. Preview amounts are
   illustrative only. _Placeholder: TBD._
5. **Open rules:** unresolved-tie procedure, any extension procedure for
   unplayed matches, optional early (April) play. Already confirmed on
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

## Done in this pass

- Patched the two open npm advisories (`cross-spawn`, a development-only
  `minimatch` copy) with `npm audit fix`. `npm audit` reports 0 vulnerabilities.
