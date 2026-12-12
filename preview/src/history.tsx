"use client";
import { useQuery } from "./search-params";
import Link from "next/link";
import { useRef } from "react";
import { offseason } from "./site-mode";
import { season2 } from "./season2";
import { useRouter } from "next/navigation";
import { usePreview } from "./store";
import { money, dateLabel } from "./data";
import {
  seasons,
  entryName,
  careerRows,
  seasonStandings,
  careerGames,
  careerScore,
  compareHistoricalGames,
  resultLine,
  playoffFinish,
  qualificationRoute,
  headToHead,
  players,
  type SeasonRecord,
  type HistoricalGame,
  type CareerRow,
} from "./history-data";
import {
  PageHeading,
  Icon,
  Empty,
  SectionTitle,
  MatchBoard,
  ResultRow,
} from "./ui";
import { Scorecard } from "./workflows";
import { ConnectedBracket } from "./bracket";

function ArchiveNav({ active }: { active: string }) {
  return (
    <nav className="tabs archive-nav" aria-label="League history">
      <Link
        href="/history"
        aria-current={active === "seasons" ? "page" : undefined}
      >
        Seasons
      </Link>
      <Link
        href="/champions"
        aria-current={active === "champions" ? "page" : undefined}
      >
        Champions
      </Link>
      <Link
        href="/records"
        aria-current={active === "records" ? "page" : undefined}
      >
        All-time records
      </Link>
    </nav>
  );
}
function HistoryDisclosure({ sample = false }: { sample?: boolean }) {
  if (offseason) return null;
  if (sample)
    return (
      <p className="archive-disclosure">
        <strong>Fictional Season 2.</strong> Sample results and proposed awards.
        Player shares illustrate an equal split; Season 2 amounts and split
        policy are unconfirmed. Excluded from official all-time records.
      </p>
    );
  return (
    <p className="archive-disclosure">
      <strong>Season 1 official archive.</strong> Preserved 2026 results. Season
      2 is a separate fictional demo; sample results are excluded from all-time
      records.
    </p>
  );
}
export function HistoryHome({ champions = false }: { champions?: boolean }) {
  const { matches } = usePreview();
  const records = seasons(matches);
  const completed = records.filter((s) => s.complete && s.champion);
  return (
    <>
      <PageHeading
        eyebrow="The Two-Man · Est. 2026"
        title={champions ? "Champions" : "Season history"}
      />
      <ArchiveNav active={champions ? "champions" : "seasons"} />
      {champions ? (
        <div className="champions-roll">
          {completed.map((s) => (
            <Champion key={s.year} season={s} />
          ))}
        </div>
      ) : (
        <div className="history-library">
          {completed
            .filter((s) => !s.sample)
            .map((s) => {
              const final = s.games.find((g) => g.round === "Final");
              return (
                <article className="history-season" key={s.year}>
                  <header className="history-season-heading">
                    <h2>{s.year}</h2>
                    <p>
                      Season {s.number} · {s.entries.length} teams ·{" "}
                      {s.games.length} matches
                    </p>
                  </header>
                  <div className="history-winner">
                    <p className="band-ribbon">Champions</p>
                    <h3>
                      <Link href={`/records/teams/${s.champion}`}>
                        {entryName(s, s.champion!)}
                      </Link>
                    </h3>
                    {final && (
                      <p>
                        Defeated {entryName(s, s.runnerUp!)} · {final.score}
                      </p>
                    )}
                    {final && (
                      <Link className="text-link" href={final.href}>
                        View final result <Icon name="arrow" size={15} />
                      </Link>
                    )}
                  </div>
                  <nav
                    className="history-season-links"
                    aria-label={`${s.year} archive`}
                  >
                    {(
                      [
                        ["results", "Match results"],
                        ["standings", "Final standings"],
                        ["playoffs", "Playoff bracket"],
                      ] as const
                    ).map(([view, label]) => (
                      <Link key={view} href={`/history/${s.year}?view=${view}`}>
                        <span>{label}</span>
                      </Link>
                    ))}
                  </nav>
                </article>
              );
            })}
          {offseason && (
            <section className="next-season">
              <p className="eyebrow">Season 2 · 2027</p>
              <p>Season 2 runs {season2.window}.</p>
            </section>
          )}
        </div>
      )}
    </>
  );
}
function Champion({ season: s }: { season: SeasonRecord }) {
  const team = s.entries.find((e) => e.teamId === s.champion)!;
  const final = s.games.find((g) => g.round === "Final");
  const record = careerRows([s], "teams").find((r) => r.id === s.champion)!;
  return (
    <article className="champion-plaque">
      <div className="champion-year">
        <strong>{s.year}</strong>
        <span>Season {s.number}</span>
      </div>
      <div className="champion-copy">
        <p className="band-ribbon">Champions</p>
        <h2>
          <Link href={`/records/teams/${team.teamId}`}>{team.name}</Link>
        </h2>
        <p>
          {record.won}–{record.lost}–{record.tied} including playoffs
          {final ? ` · Won the final ${final.score}` : ""}
        </p>
        <div className="champion-players">
          {team.playerIds.map((id) => (
            <Link key={id} href={`/players/${id}`}>
              {players.find((p) => p.id === id)?.name}
            </Link>
          ))}
        </div>
        <Link href={final?.href ?? `/history/${s.year}`} className="text-link">
          {final ? `View final result · ${final.score}` : "View season"}{" "}
          <Icon name="arrow" size={15} />
        </Link>
      </div>
    </article>
  );
}
export function SeasonArchive({ year }: { year: number }) {
  const { matches } = usePreview();
  const all = seasons(matches);
  const s = all.find((s) => s.year === year);
  const params = useQuery();
  const router = useRouter();
  const view = ["standings", "results", "playoffs"].includes(
    params.get("view") ?? "",
  )
    ? params.get("view")!
    : "overview";
  if (!s)
    return (
      <Empty title="Season not found">
        <Link href="/history">Browse seasons</Link>
      </Empty>
    );
  const regularRows = seasonStandings(s);
  const titles: Record<string, string> = {
    overview: `${year} season`,
    standings: s.complete ? "Final standings" : "Standings",
    results: "Results",
    playoffs: "Playoff bracket",
  };
  return (
    <>
      <PageHeading
        eyebrow={`${year} · Season ${s.number} · ${s.complete ? "Final" : "In progress"}`}
        title={titles[view]}
        action={
          all.length > 1 && (
            <label className="archive-picker">
              <span className="sr-only">Season</span>
              <select
                aria-label="Archive season"
                value={year}
                onChange={(e) =>
                  router.push(`/history/${e.target.value}?view=${view}`)
                }
              >
                {!offseason && <option value="2027">2027 · Sample</option>}
                <option value="2026">2026</option>
              </select>
            </label>
          )
        }
      />
      <nav className="tabs" aria-label="Season sections">
        {(
          [
            ["overview", "Overview"],
            ["results", "Results"],
            ["standings", "Standings"],
            ["playoffs", "Bracket"],
          ] as const
        ).map(([tab, label]) => (
          <Link
            key={tab}
            href={`/history/${year}?view=${tab}`}
            aria-current={view === tab ? "page" : undefined}
          >
            {label}
          </Link>
        ))}
      </nav>
      <HistoryDisclosure sample={s.sample} />
      {view === "overview" && (
        <>
          {s.champion ? (
            <Champion season={s} />
          ) : (
            <div className="archive-live">
              <p className="eyebrow">Current season</p>
              <h2>Season in progress</h2>
              <p>
                {s.games.filter((g) => g.phase === "regular").length}{" "}
                regular-season results are official. Pending cards do not count
                toward career stats.
              </p>
              <Link href="/matches" className="text-link">
                Back to current matches <Icon name="arrow" size={15} />
              </Link>
            </div>
          )}
          <div className="season-stats">
            <div>
              <span className="eyebrow">Teams</span>
              <strong>{s.entries.length}</strong>
            </div>
            <div>
              <span className="eyebrow">Official matches</span>
              <strong>{s.games.length}</strong>
            </div>
            <div>
              <span className="eyebrow">Prize pool</span>
              <strong>{money(s.prizePool)}</strong>
            </div>
          </div>
          <section className="section">
            <SectionTitle title="Season payouts" />
            <div className="archive-honors">
              {s.awards.map((a) => (
                <div key={`${a.teamId}-${a.kind}`}>
                  <span className="honor-label">{a.label}</span>
                  <Link href={`/records/teams/${a.teamId}`}>
                    {entryName(s, a.teamId)}
                  </Link>
                  <span className="honor-amount">
                    {a.amount === null
                      ? "Prize amount not recorded"
                      : `${money(a.amount)} per team`}
                    {a.perPlayer !== undefined &&
                      ` · ${money(a.perPlayer)} per player`}
                  </span>
                </div>
              ))}
            </div>
            <p className="field-help">
              Pod awards stack with playoff prizes. Amounts are awards earned,
              not payment status.
            </p>
          </section>
          {s.prizePool === null && (
            <p className="fine-note">
              Season 1 prize amounts and payment status are not recorded in the
              preserved source.
            </p>
          )}
          <p className="fine-note">
            Format: three-team pods · two matches per team · eight-team
            playoffs.
          </p>
        </>
      )}
      {view === "standings" && (
        <>
          <div className="archive-pods">
            {[...new Set(s.entries.map((e) => e.pod))]
              .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
              .map((pod) => (
                <section key={pod} className="pod-panel">
                  <div className="pod-heading">
                    <h2>Pod {pod}</h2>
                  </div>
                  <div
                    className="table-scroll"
                    tabIndex={0}
                    role="region"
                    aria-label={`Season ${year} Pod ${pod} standings`}
                  >
                    <table className="archive-table standings-table">
                      <caption className="sr-only">
                        {year} Pod {pod} regular-season standings
                      </caption>
                      <thead>
                        <tr>
                          <th scope="col">Team</th>
                          <th scope="col">W–L–T</th>
                          <th scope="col">Pts</th>
                          <th scope="col" className="col-detail">
                            Holes won
                          </th>
                          <th scope="col" className="col-detail">
                            Net BB
                          </th>
                          <th scope="col" className="col-detail">
                            Playoffs
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {regularRows
                          .filter(
                            (r) =>
                              s.entries.find((e) => e.teamId === r.id)?.pod ===
                              pod,
                          )
                          .map((r, _i, podRows) => {
                            const route = qualificationRoute(s, r.id);
                            const key = (x: typeof r) =>
                              [
                                x.won + x.tied / 2,
                                x.points,
                                x.holesWon,
                                x.netTotal,
                              ].join();
                            const rank =
                              podRows.findIndex((x) => key(x) === key(r)) + 1;
                            const finish = playoffFinish(s, r.id);
                            return (
                              <tr
                                key={r.id}
                                className={
                                  route
                                    ? "qualified"
                                    : s.complete
                                      ? "eliminated"
                                      : undefined
                                }
                              >
                                <th scope="row">
                                  <span className="standing-team">
                                    <span className="rank">{rank}</span>
                                    <span>
                                      <Link href={`/records/teams/${r.id}`}>
                                        {r.name}
                                      </Link>
                                      {route && (
                                        <span className="status-tag">
                                          {route}
                                        </span>
                                      )}
                                      <span className="row-sub">
                                        {r.holesWon}{" "}
                                        {r.holesWon === 1 ? "hole" : "holes"}{" "}
                                        won · {r.netTotal} net
                                        {finish ? ` · ${finish}` : ""}
                                      </span>
                                    </span>
                                  </span>
                                </th>
                                <td>{recordLabel(r)}</td>
                                <td className="num-strong">{r.points}</td>
                                <td className="col-detail">{r.holesWon}</td>
                                <td className="col-detail">{r.netTotal}</td>
                                <td className="col-detail">{finish ?? "—"}</td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  </div>
                </section>
              ))}
          </div>
          <details className="fine-note">
            <summary>How teams are ranked</summary>
            <p>
              Regular season only: match record, hole points, holes won, then
              lowest cumulative net better-ball. Pod winners took seeds 1–6 and
              the two best remaining teams took the wild cards.
            </p>
          </details>
        </>
      )}
      {view === "results" && <ArchiveResults season={s} />}
      {view === "playoffs" &&
        (s.complete ? (
          <ConnectedBracket
            games={s.games}
            baseHref={`/history/${year}?view=playoffs`}
            label={`${year} archive`}
          />
        ) : (
          <Empty title="Playoffs not started">
            <p>No playoff result is official yet.</p>
            <Link className="text-link" href="/bracket">
              View the current playoff picture
            </Link>
          </Empty>
        ))}
    </>
  );
}
function ArchiveResults({ season: s }: { season: SeasonRecord }) {
  const params = useQuery();
  const searchInput = useRef<HTMLInputElement>(null);
  const scopeInput = useRef<HTMLSelectElement>(null);
  const q = params.get("q") ?? "";
  const phase =
    params.get("phase") === "regular"
      ? "regular"
      : params.get("phase") === "playoffs"
        ? "playoffs"
        : "all";
  const query = q.trim().toLowerCase();
  const games = s.games
    .filter((game) => {
      if (phase !== "all" && game.phase !== phase) return false;
      const names = [game.a, game.b].flatMap((id) => {
        const entry = s.entries.find((team) => team.teamId === id);
        return [entryName(s, id), ...(entry?.playerNames ?? [])];
      });
      return names.some((name) => name.toLowerCase().includes(query));
    })
    .sort(compareHistoricalGames);
  function change(key: "q" | "phase", value: string) {
    const next = new URLSearchParams(window.location.search);
    next.set("view", "results");
    if (!value || (value === "all" && key === "phase")) next.delete(key);
    else next.set(key, value);
    const href = `/history/${s.year}?${next}`;
    if (key === "q") window.history.replaceState(null, "", href);
    else window.history.pushState(null, "", href);
  }
  return (
    <>
      <div className="list-controls archive-result-controls">
        <label className="search">
          <Icon name="search" size={18} />
          <span className="sr-only">Find a player or team</span>
          <input
            ref={searchInput}
            type="search"
            value={q}
            onChange={(event) => change("q", event.target.value)}
            placeholder="Find a player or team"
            autoComplete="off"
          />
        </label>
        <label className="select-control">
          <span className="sr-only">Match scope</span>
          <select
            ref={scopeInput}
            value={phase}
            onChange={(event) => change("phase", event.target.value)}
          >
            <option value="all">All matches</option>
            <option value="regular">Regular season</option>
            <option value="playoffs">Playoffs</option>
          </select>
        </label>
      </div>
      <div className="result-count">
        <p role="status">
          {games.length} of {s.games.length} official results
        </p>
        {query && (
          <button
            className="text-link"
            onClick={() => {
              change("q", "");
              searchInput.current?.focus();
            }}
          >
            Clear search
          </button>
        )}
        {phase !== "all" && (
          <button
            className="text-link"
            onClick={() => {
              change("phase", "all");
              scopeInput.current?.focus();
            }}
          >
            Show all matches
          </button>
        )}
      </div>
      {games.length ? (
        <GameList season={s} games={games} grouped />
      ) : (
        <Empty title="No matching results">
          <p>
            Try another name or show all matches to include both the regular
            season and playoffs.
          </p>
        </Empty>
      )}
    </>
  );
}
const groupOf = (g: HistoricalGame) =>
  g.phase === "regular"
    ? "Regular season"
    : g.id === "final"
      ? "Championship"
      : /^s\d$/.test(g.id)
        ? "Semifinals"
        : "Quarterfinals";
export function GameList({
  season: s,
  games,
  from = "results",
  team,
  grouped = false,
}: {
  from?: "results" | "matches" | "team";
  team?: string;
  season: SeasonRecord;
  games: HistoricalGame[];
  grouped?: boolean;
}) {
  const params = useQuery();
  const resultQuery = new URLSearchParams(params.toString());
  resultQuery.set("from", from);
  if (team) resultQuery.set("team", team);
  const rows = (list: HistoricalGame[]) => (
    <div className="archive-games">
      {list.map((g) => (
        <ResultRow
          key={g.id}
          game={resultLine(s, g, `${g.href}?${resultQuery}`)}
        />
      ))}
    </div>
  );
  if (!grouped) return rows(games);
  const groups = [...new Set(games.map(groupOf))];
  return (
    <>
      {groups.map((name) => (
        <section className="list-group" key={name} aria-label={name}>
          <h2 className="group-heading">{name}</h2>
          {rows(games.filter((g) => groupOf(g) === name))}
        </section>
      ))}
    </>
  );
}
function recordLabel(r: CareerRow) {
  return `${r.won}–${r.lost}–${r.tied}`;
}
export function RecordBook() {
  const { matches } = usePreview();
  const searchInput = useRef<HTMLInputElement>(null);
  const scopeInput = useRef<HTMLSelectElement>(null);
  const params = useQuery();
  const kind = params.get("kind") === "players" ? "players" : "teams";
  const phase =
    params.get("phase") === "regular"
      ? "regular"
      : params.get("phase") === "playoffs"
        ? "playoffs"
        : "all";
  const sort = ["titles", "rate"].includes(params.get("sort") ?? "")
    ? params.get("sort")!
    : "wins";
  const year = (offseason ? ["2026"] : ["2026", "2027"]).includes(
    params.get("season") ?? "",
  )
    ? params.get("season")!
    : "all";
  const q = params.get("q") ?? "";
  const records = seasons(matches).filter((s) =>
    year === "all" ? !s.sample : String(s.year) === year,
  );
  const metric = (r: CareerRow) =>
    sort === "titles"
      ? r.titles
      : sort === "rate"
        ? r.played
          ? r.won / r.played
          : -1
        : r.won;
  const all = careerRows(records, kind, phase)
    .filter((r) => phase === "all" || r.played > 0)
    .sort((a, b) => metric(b) - metric(a) || a.name.localeCompare(b.name));
  const ranked = all.map((r, i) => ({
    row: r,
    rank: all.findIndex((x) => metric(x) === metric(r)) + 1,
    i,
  }));
  const profileQuery = new URLSearchParams(params.toString());
  profileQuery.set("from", "records");
  const query = q.trim().toLowerCase();
  const rows = ranked.filter(
    ({ row }) =>
      row.name.toLowerCase().includes(query) ||
      (kind === "teams" &&
        records.some((season) =>
          season.entries.some(
            (entry) =>
              entry.teamId === row.id &&
              entry.playerNames.some((name) =>
                name.toLowerCase().includes(query),
              ),
          ),
        )),
  );
  function change(key: string, value: string) {
    const next = new URLSearchParams(window.location.search);
    next.set(key, value);
    if (key === "q") window.history.replaceState(null, "", `/records?${next}`);
    else window.history.pushState(null, "", `/records?${next}`);
  }
  return (
    <>
      <PageHeading eyebrow="The record book" title="All-time records" />
      <ArchiveNav active="records" />
      <HistoryDisclosure />
      <div className="record-controls">
        <label className="search record-search">
          <Icon name="search" size={18} />
          <span className="sr-only">
            Find a {kind === "teams" ? "team" : "player"}
          </span>
          <input
            ref={searchInput}
            type="search"
            value={q}
            onChange={(e) => change("q", e.target.value)}
            placeholder={
              kind === "teams" ? "Find a team or player" : "Find a player"
            }
            autoComplete="off"
          />
        </label>
        <label>
          <span>Records for</span>
          <select value={kind} onChange={(e) => change("kind", e.target.value)}>
            <option value="teams">Teams</option>
            <option value="players">Players</option>
          </select>
        </label>
        <label>
          <span>Season</span>
          <select
            value={year}
            onChange={(e) => change("season", e.target.value)}
          >
            <option value="all">All seasons</option>
            {!offseason && <option value="2027">2027 · Sample season</option>}
            <option value="2026">2026</option>
          </select>
        </label>
        <label>
          <span>Match scope</span>
          <select
            ref={scopeInput}
            value={phase}
            onChange={(e) => change("phase", e.target.value)}
          >
            <option value="all">All matches</option>
            <option value="regular">Regular season</option>
            <option value="playoffs">Playoffs</option>
          </select>
        </label>
        <label>
          <span>Rank by</span>
          <select value={sort} onChange={(e) => change("sort", e.target.value)}>
            <option value="wins">Match wins</option>
            <option value="titles">Championships</option>
            <option value="rate">Win percentage</option>
          </select>
        </label>
      </div>
      <p className="result-count" role="status">
        {rows.length} of {all.length} {kind} ·{" "}
        {year === "all" ? records.map((s) => s.year).join(", ") : year} ·{" "}
        {phase === "all"
          ? "Regular season + playoffs"
          : phase === "regular"
            ? "Regular season only"
            : "Playoffs only"}
      </p>
      {rows.length ? (
        <div
          className="table-scroll"
          role="region"
          aria-label="Career records, scroll for all columns"
          tabIndex={0}
        >
          <table className="archive-table record-table">
            <caption className="sr-only">
              {kind} ranked by {sort}, {phase} matches, {year} seasons
            </caption>
            <thead>
              <tr>
                <th scope="col">
                  <abbr title="Rank">#</abbr>
                </th>
                <th scope="col">{kind === "teams" ? "Team" : "Player"}</th>
                <th scope="col" className="col-detail">
                  Seasons
                </th>
                <th scope="col">W–L–T</th>
                <th scope="col" className="col-detail">
                  Win %
                </th>
                <th scope="col" className="col-detail">
                  Titles
                </th>
                <th scope="col">Earned</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ row: r, rank }) => (
                <tr key={r.id}>
                  <td>{rank}</td>
                  <th scope="row">
                    <Link
                      href={`${kind === "teams" ? `/records/teams/${r.id}` : `/players/${r.id}`}?${profileQuery}`}
                    >
                      {r.name}
                    </Link>
                    {r.titles > 0 && (
                      <span className="status-tag champion-tag">
                        {r.titles}× champion
                      </span>
                    )}
                    <span className="row-sub">
                      {r.seasons} {r.seasons === 1 ? "season" : "seasons"} ·{" "}
                      {r.played
                        ? `${((r.won / r.played) * 100).toFixed(1)}%`
                        : "—"}{" "}
                      wins
                    </span>
                  </th>
                  <td className="col-detail">{r.seasons}</td>
                  <td>{recordLabel(r)}</td>
                  <td className="col-detail">
                    {r.played
                      ? `${((r.won / r.played) * 100).toFixed(1)}%`
                      : "—"}
                  </td>
                  <td className="col-detail">{r.titles}</td>
                  <td>{money(r.earned)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty
          title={
            all.length
              ? "No matching records."
              : phase === "playoffs"
                ? "No playoff results yet."
                : phase === "regular"
                  ? "No regular-season results yet."
                  : "No records for this season."
          }
        >
          <p>
            {all.length
              ? "Try another name or a different match scope."
              : "Records appear after an official result is recorded."}
          </p>
          {all.length > 0 && q.trim() && (
            <button
              className="button outline"
              onClick={() => {
                change("q", "");
                searchInput.current?.focus();
              }}
            >
              Clear search
            </button>
          )}
          {phase !== "all" && (
            <button
              className="button outline"
              onClick={() => {
                change("phase", "all");
                scopeInput.current?.focus();
              }}
            >
              Show all matches
            </button>
          )}
        </Empty>
      )}
      <details className="fine-note">
        <summary>Statistics definitions</summary>
        <p>
          Win percentage = wins ÷ official matches; ties are not wins. No
          minimum appearances. Phase-specific rankings include only teams or
          players with an official result in that phase. Equal values share a
          rank. Match scope changes W–L–T and win percentage; seasons, titles
          and awards cover the selected seasons. Titles require a completed
          season. Player records reflect their team’s match outcomes, not
          individual stroke-play wins. Player earnings use confirmed splits
          only. Earned does not mean paid. All seasons excludes the fictional
          Season 2 demo.
        </p>
      </details>
    </>
  );
}
export function CareerProfile({
  id,
  kind,
}: {
  id: string;
  kind: "teams" | "players";
}) {
  const { matches } = usePreview();
  const records = seasons(matches);
  const params = useQuery();
  const backQuery = new URLSearchParams(
    params.get("from") === "records" ? params.toString() : "",
  );
  backQuery.delete("from");
  backQuery.set("kind", kind);
  const row = careerRows(records, kind).find((r) => r.id === id);
  if (!row)
    return (
      <Empty title="Record not found">
        <Link href="/records">Back to records</Link>
      </Empty>
    );
  const appearances = records.filter((s) =>
    s.entries.some((e) =>
      kind === "teams" ? e.teamId === id : e.playerIds.includes(id),
    ),
  );
  const games = careerGames(records, kind, id);
  const latest = appearances[0]?.entries.find((e) =>
    kind === "teams" ? e.teamId === id : e.playerIds.includes(id),
  );
  const winRate = row.played
    ? `${((row.won / row.played) * 100).toFixed(0)}%`
    : "—";
  return (
    <>
      <Link href={`/records?${backQuery}`} className="back-link">
        <Icon name="back" size={16} />
        The record book
      </Link>
      <section className="profile-hero">
        <p className="eyebrow">
          {kind === "teams" ? "Partnership" : "Player"} ·{" "}
          {appearances.map((s) => s.year).join(", ")}
        </p>
        <h1>{row.name}</h1>
        {latest && (
          <p className="profile-links">
            {kind === "teams" ? (
              latest.playerIds.map((p) => (
                <Link key={p} href={`/players/${p}`}>
                  {players.find((x) => x.id === p)?.name}
                </Link>
              ))
            ) : (
              <>
                Partner in {appearances[0].year}:{" "}
                <Link href={`/records/teams/${latest.teamId}`}>
                  {latest.name}
                </Link>
              </>
            )}
          </p>
        )}
        {row.titles > 0 && (
          <p className="band-ribbon profile-titles">
            {appearances
              .filter(
                (s) =>
                  s.complete &&
                  s.entries.some(
                    (e) =>
                      e.teamId === s.champion &&
                      (kind === "teams"
                        ? e.teamId === id
                        : e.playerIds.includes(id)),
                  ),
              )
              .map((s) => `${s.year} Champions`)
              .join(" · ")}
          </p>
        )}
      </section>
      {appearances.every((s) => s.sample) ? (
        <p className="archive-disclosure">
          <strong>Fictional Season 2 career.</strong> Sample results and
          proposed awards for this demo only. Player shares illustrate an equal
          split; Season 2 amounts and split policy are unconfirmed. Excluded
          from official all-time records.
        </p>
      ) : (
        <HistoryDisclosure />
      )}
      <div className="season-stats">
        <div>
          <span className="eyebrow">Career</span>
          <strong>{recordLabel(row)}</strong>
        </div>
        <div>
          <span className="eyebrow">Matches</span>
          <strong>{row.played}</strong>
        </div>
        {row.played > 0 && row.seasons > 1 && (
          <div>
            <span className="eyebrow">Win rate</span>
            <strong>{winRate}</strong>
          </div>
        )}
        {row.titles > 0 && (
          <div>
            <span className="eyebrow">Titles</span>
            <strong>{row.titles}</strong>
          </div>
        )}
        {kind === "teams" && (row.earned ?? 0) > 0 && (
          <div>
            <span className="eyebrow">Team awards</span>
            <strong>{money(row.earned)}</strong>
          </div>
        )}
      </div>
      {kind === "players" && (
        <p className="field-help">
          Awards earned: <strong>{money(row.earned)}</strong> · Confirmed player
          splits; not payment status.
        </p>
      )}
      {kind === "teams" && (
        <section className="section">
          <SectionTitle title="Head-to-head" />
          <p className="field-help">
            All seasons · This team’s hole points first
          </p>
          <div className="rivalry-list">
            {headToHead(records, id).map((opponent) => (
              <details key={opponent.id}>
                <summary>
                  <span>{opponent.name}</span>
                  <strong>
                    {opponent.won}–{opponent.lost}–{opponent.tied}{" "}
                    <small>W–L–T</small>
                  </strong>
                  <span>
                    {opponent.games.length}{" "}
                    {opponent.games.length === 1 ? "match" : "matches"}
                  </span>
                </summary>
                <div className="rivalry-results">
                  {opponent.games
                    .slice()
                    .sort(compareHistoricalGames)
                    .map((g) => (
                      <Link key={`${g.year}-${g.id}`} href={g.href}>
                        <span>
                          {g.year} · {g.round}
                        </span>
                        <strong>
                          {g.winner === id ? "Win" : g.winner ? "Loss" : "Tie"}{" "}
                          · {careerScore(g, id)}
                        </strong>
                      </Link>
                    ))}
                </div>
              </details>
            ))}
          </div>
        </section>
      )}
      <section className="section">
        <SectionTitle title="Season by season" />
        <ol className="season-log">
          {appearances.map((s) => {
            const entry = s.entries.find((e) =>
              kind === "teams" ? e.teamId === id : e.playerIds.includes(id),
            )!;
            const stats = careerRows([s], kind).find((r) => r.id === id)!;
            const finish = !s.complete
              ? "In progress"
              : (playoffFinish(s, entry.teamId) ?? "Pod play");
            return (
              <li key={s.year}>
                <Link href={`/history/${s.year}`} className="season-log-year">
                  {s.year}
                </Link>
                <span>
                  <Link href={`/records/teams/${entry.teamId}`}>
                    {entry.name}
                  </Link>
                  <small>Pod {entry.pod}</small>
                </span>
                <span className="season-log-record">{recordLabel(stats)}</span>
                <span
                  className={`season-log-finish${finish === "Champion" ? " champion" : ""}`}
                >
                  {finish}
                </span>
              </li>
            );
          })}
        </ol>
      </section>
      <section className="section">
        <SectionTitle title="Match history" />
        <div className="career-match-list">
          {games.map(({ season: s, game: g, teamId }) => (
            <Link key={`${s.year}-${g.id}`} href={g.href}>
              <span
                className={`career-outcome ${g.winner === teamId ? "win" : ""}`}
              >
                {g.winner === null ? "T" : g.winner === teamId ? "W" : "L"}
              </span>
              <div>
                <span className="eyebrow">
                  {s.year} · {g.round} · {dateLabel(g.date)}
                </span>
                <strong>vs {entryName(s, g.a === teamId ? g.b : g.a)}</strong>
              </div>
              <span className="career-score">
                {careerScore(g, teamId)}
                <small>
                  {g.phase === "regular" ? "Hole points" : "Match play"}
                </small>
              </span>
            </Link>
          ))}
        </div>
      </section>
      <details className="fine-note">
        <summary>Data coverage</summary>
        <p>
          Official results only. Missing historical statistics are not counted
          as zero.
        </p>
      </details>
    </>
  );
}
export function ArchivedMatch({ year, id }: { year: number; id: string }) {
  const { matches } = usePreview();
  const params = useQuery();
  const s = seasons(matches).find((s) => s.year === year);
  const g = s?.games.find((g) => g.id === id);
  if (!s || !g)
    return (
      <Empty title="Archived match not found">
        <Link href="/history">Browse seasons</Link>
      </Empty>
    );
  const backQuery = new URLSearchParams(
    params.get("from") === "results" ? params.toString() : "",
  );
  backQuery.delete("from");
  backQuery.set(
    "view",
    params.get("from") === "results" || g.phase === "regular"
      ? "results"
      : "playoffs",
  );
  // Return to the bracket view the visitor came from; only known values pass.
  const fromBracket = params.get("from") === "bracket";
  if (fromBracket) {
    const round = params.get("round") ?? "";
    const team = params.get("team") ?? "";
    if (["quarters", "semis", "final"].includes(round))
      backQuery.set("round", round);
    if (s.entries.some((e) => e.teamId === team)) backQuery.set("team", team);
  }
  const names: [string, string] = [entryName(s, g.a), entryName(s, g.b)];
  return (
    <>
      <Link href={`/history/${year}?${backQuery}`} className="back-link">
        <Icon name="back" size={16} />
        {fromBracket ? "Back to bracket" : `${year} season archive`}
      </Link>
      <PageHeading
        eyebrow={`${year} · ${dateLabel(g.date)} · ${g.course}`}
        title={
          <>
            {g.round === "Final" ? "Championship" : g.round}
            <span className="sr-only">
              : {names[0]} vs {names[1]}
            </span>
          </>
        }
      />
      <HistoryDisclosure />
      <MatchBoard
        className="archived-result"
        names={names}
        hrefs={[`/records/teams/${g.a}`, `/records/teams/${g.b}`]}
        winner={g.winner === g.a ? 0 : g.winner === g.b ? 1 : null}
        score={g.score}
        caption={
          g.phase === "regular"
            ? g.winner
              ? "Hole points · Final"
              : "Halved · Final"
            : "Match play · Final"
        }
        ribbon={g.round === "Final" ? `${year} Champions` : undefined}
      />
      {g.phase === "regular" &&
        (g.card ? (
          <Scorecard
            match={g.card}
            labels={{
              teams: names,
              players: [
                ...s.entries.find((e) => e.teamId === g.a)!.playerNames,
                ...s.entries.find((e) => e.teamId === g.b)!.playerNames,
              ] as [string, string, string, string],
            }}
          />
        ) : (
          <div className="fine-note">
            <strong>Hole data not recorded</strong>
            <p>
              Individual hole scores were not recorded in this archived result.
            </p>
          </div>
        ))}
      <nav className="archive-match-links" aria-label="Team records">
        <Link href={`/records/teams/${g.a}`}>
          {names[0]} career <Icon name="arrow" size={15} />
        </Link>
        <Link href={`/records/teams/${g.b}`}>
          {names[1]} career <Icon name="arrow" size={15} />
        </Link>
      </nav>
    </>
  );
}
