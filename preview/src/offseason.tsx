import Link from "next/link";
import { dateLabel, money } from "./data";
import { archive2026, entryName, seasonStandings } from "./history-data";
import { bracketMatches, teamPath } from "./bracket-model";
import { season2 } from "./season2";
import { Icon, PageHeading, SectionTitle } from "./ui";

export function OffseasonHome() {
  const s = archive2026;
  const final = s.games.find((g) => g.round === "Final")!;
  const nodes = bracketMatches([], s.games);
  // The champions' recorded playoff path, quarterfinal to final.
  const road = teamPath(nodes, s.champion!).map(
    (id) => s.games.find((g) => g.id === id)!,
  );
  const rows = seasonStandings(s);
  const podWinners = s.awards.filter((a) => a.kind === "pod");
  const regular = s.games.filter((g) => g.phase === "regular").length;
  return (
    <div className="offseason-home">
      <section className="home-band" aria-labelledby="home-title">
        <h1 id="home-title" className="band-title">
          The Two-Man
        </h1>
        <p className="band-kicker">Between seasons · Season 1 complete</p>
        <p className="band-ribbon">2026 Champions</p>
        <h2 className="band-headline champion-name">
          {entryName(s, s.champion!)}
        </h2>
        <p className="band-line">
          Defeated {entryName(s, s.runnerUp!)} <b>{final.score}</b> in the final
          {final.date ? ` · ${dateLabel(final.date)}` : ""}
        </p>
        <div className="band-links">
          <Link href={final.href}>
            Revisit the final <Icon name="arrow" size={15} />
          </Link>
          <Link href={`/records/teams/${s.champion}`}>
            Champions’ record <Icon name="arrow" size={15} />
          </Link>
        </div>
      </section>
      <div className="clubhouse-columns">
        <div>
          <section aria-labelledby="road-heading">
            <SectionTitle id="road-heading" title="Road to the title" />
            <ol className="road">
              {road.map((g) => {
                const opponent = g.a === s.champion ? g.b : g.a;
                return (
                  <li key={g.id}>
                    <Link href={g.href}>
                      <span className="road-round">{g.round}</span>
                      <span className="road-opponent">
                        def. {entryName(s, opponent)}
                      </span>
                      <strong>{g.score}</strong>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </section>
          <section aria-labelledby="explore-heading">
            <SectionTitle id="explore-heading" title="Explore 2026" />
            <nav className="history-season-links" aria-label="Season 1">
              <Link href="/history/2026?view=results">
                <span>Match results</span>
                <small>
                  {regular} pod matches · {s.games.length - regular} playoffs
                </small>
              </Link>
              <Link href="/history/2026?view=standings">
                <span>Final standings</span>
                <small>{s.entries.length} teams · 6 pods</small>
              </Link>
              <Link href="/history/2026?view=playoffs">
                <span>Playoff bracket</span>
                <small>8 teams · 7 matches</small>
              </Link>
            </nav>
          </section>
        </div>
        <div>
          <section aria-labelledby="pods-heading">
            <SectionTitle
              id="pods-heading"
              title="Pod winners"
              href="/history/2026?view=standings"
              label="Standings"
            />
            <ol className="pod-winners">
              {podWinners.map((a) => {
                const row = rows.find((r) => r.id === a.teamId)!;
                return (
                  <li key={a.teamId}>
                    <span>{a.label.replace(" winner", "")}</span>
                    <Link href={`/records/teams/${a.teamId}`}>
                      {entryName(s, a.teamId)}
                    </Link>
                    <span className="pod-record">
                      {row.won}–{row.lost}–{row.tied}
                    </span>
                  </li>
                );
              })}
            </ol>
          </section>
          <section className="offseason-next" aria-labelledby="next-heading">
            <p className="eyebrow">Up next · Season 2</p>
            <h2 id="next-heading">See you in April.</h2>
            <p>
              Season 2 runs {season2.window}. Entry is{" "}
              {money(season2.buyInPerTeamUsd)} per team. The field and format
              are still taking shape.
            </p>
            <Link className="text-link" href="/rules">
              Season 1 rules <Icon name="arrow" size={15} />
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}

export function OffseasonRules() {
  return (
    <>
      <PageHeading eyebrow="Season 1 · 2026" title="Rules & format" />
      <p className="offseason-rules-note">
        These are the Season 1 rules. Season 2 runs {season2.window}; its field
        and format will be announced before the season.
      </p>
      <div className="rules-list">
        {[
          [
            "Tournament format",
            "18 teams in six pods of three. Each team plays both pod opponents over 18 holes of two-man net better-ball match play. Six pod winners and two wild cards advance to the eight-team playoff.",
          ],
          [
            "Handicaps & strokes",
            "Every player must have a GHIN and an accurate handicap. At least one person in the group must have the GHIN app. Set up four-ball match play at 90%, using the correct course and each player’s tees. The lowest player plays off zero; the others receive the difference. Follow GHIN’s allocation, with the tournament’s maximum of one stroke per hole per player.",
          ],
          [
            "Pod scoring & tiebreakers",
            "A hole win earns one point; a halved hole earns half a point for each team. Rank teams by match record, total hole points, holes won, then lowest cumulative net better-ball score. A remaining tie is settled by coin flip. The same order applies to wild cards and seeding.",
          ],
          [
            "Playoffs",
            "Pod winners take seeds 1–6; wild cards take seeds 7–8. The higher seed chooses the course. If tied after 18 holes, use sudden death when feasible, then a net scorecard playoff from hole 18 backward, then a coin flip.",
          ],
          [
            "Course & scheduling",
            "Teams arrange their match together at a mutually agreed regulation course with a slope rating. Players may use different tees with the corresponding handicaps. Season 1 matches were due within the assigned month; the commissioner could award a forfeit for an unplayed match.",
          ],
          [
            "Reporting results",
            "For pod matches, send the full scorecard and the match result, hole points, holes won and net better-ball score to the commissioner. Post the match score to GHIN. For playoffs, report only the winning team and final match-play score. No scorecard or hole-by-hole scores are needed.",
          ],
          [
            "Forfeits",
            "A forfeit gives the opponent the win, 12 hole points and six holes won. No best-ball score is recorded.",
          ],
        ].map(([title, text]) => (
          <section className="offseason-rule" key={title}>
            <h2>{title}</h2>
            <p>{text}</p>
          </section>
        ))}
      </div>
    </>
  );
}
