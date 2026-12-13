# Handoff

- Goal: Keep the offseason site usable while signups determine Season 2.
- Last agent: Claude Code, Dec 12, 2026. "Clubhouse Board" redesign merged
  (PR #32, merge 856590f) and live in production at www.thetwoman.site.
- Done: Rewrote the public interface (home, results, standings, connected
  bracket, match board, scorecard styling, history, records, profiles) and
  replaced the 5,179-line stylesheet with a 3,216-line one. See
  `preview/DESIGN.md` and `preview/UX-CONTRACT.md` (December 12 sections).
- Verified: unit tests, typecheck, lint, format, artifact check, archive hash,
  offseason and demo browser suites, and all seven simulation stages passed.
  After deploy: production pages load at 320/390/1440 with no overflow or
  script errors, no demo controls, and the offseason redirects work.
- Rollback: previous production deployment is dpl_Vkj79vczteqQDwrjdqHSuwUdXCC2.
- Preview: `redesign/clubhouse-demo` only repoints vercel.json at the demo
  build for a protected preview. Never merge it or promote it.
- Next: Delete `redesign/clubhouse-demo` once the owner is done with that preview.
- Open: field, qualification, deadlines, payouts, ties and fee visibility.
- Ticket: Collect the remaining Season 2 launch decisions in Personal Agent Lab.
