# Handoff

- Goal: Keep the offseason site usable while signups determine Season 2.
- Last agent: Claude Code, Dec 12, 2026. "Clubhouse Board" redesign on branch
  `redesign/clubhouse` (draft PR, not merged, not deployed to production).
- Done: Rewrote the public interface (home, results, standings, connected
  bracket, match board, scorecard styling, history, records, profiles) and
  replaced the 5,179-line stylesheet with a ~3,100-line one. See
  `preview/DESIGN.md` and `preview/UX-CONTRACT.md` (December 12 sections).
- Verified: unit tests, typecheck, lint, format, artifact check, archive hash,
  offseason and demo browser suites, and all seven simulation stages passed.
- Preview: `redesign/clubhouse-demo` only repoints vercel.json at the demo
  build for a protected preview. Never merge it or promote it.
- Next: Owner review of both previews; then merge `redesign/clubhouse` only.
- Open: field, qualification, deadlines, payouts, ties and fee visibility.
- Ticket: Collect the remaining Season 2 launch decisions in Personal Agent Lab.
