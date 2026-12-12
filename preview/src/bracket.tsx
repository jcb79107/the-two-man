"use client";
import { useQuery } from "./search-params";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { bracketMatches, teamPath, type BracketMatch } from "./bracket-model";
import type { HistoricalGame } from "./history-data";
import { Icon } from "./ui";
import { dateLabel } from "./data";
const roundLabels = {
  all: "Bracket",
  quarters: "Quarterfinals",
  semis: "Semifinals",
  final: "Final",
};
type Round = keyof typeof roundLabels;
// One tree for every screen: desktop shows all columns; phones swipe between
// round columns with the connectors still visible. Read-only presentation.
export function ConnectedBracket({
  seedIds = [],
  games = [],
  baseHref = "/bracket",
  label = "Current season",
}: {
  seedIds?: string[];
  games?: HistoricalGame[];
  baseHref?: string;
  label?: string;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const params = useQuery();
  const selected = params.get("round") ?? "all";
  const round: Round = Object.hasOwn(roundLabels, selected)
    ? (selected as Round)
    : "all";
  const nodes = bracketMatches(seedIds, games);
  const router = useRouter();
  const selectedTeam = params.get("team") ?? "";
  const route = teamPath(nodes, selectedTeam);
  const byId = (id: string) => nodes.find((n) => n.id === id)!;
  const final = byId("final");
  // Column order follows recorded feeder relationships, not seed arithmetic.
  const semis = (final.sources ?? ["s1", "s2"]).map(byId);
  const quarterPairs = semis.map((s) => (s.sources ?? []).map(byId));
  const field = quarterPairs
    .flat()
    .flatMap((n) => n.slots)
    .filter((s) => s.id);
  const champion = final.winner
    ? final.slots.find((s) => s.id === final.winner)
    : null;
  const focusRound = nodes.find((n) => !n.winner)?.round;
  const href = (r: string, id?: string, team = selectedTeam) => {
    const [pathname, search] = baseHref.split("?");
    const query = new URLSearchParams(search);
    query.set("round", r);
    if (team) query.set("team", team);
    return `${pathname}?${query}${id ? `#bracket-${id}` : ""}`;
  };
  const followedMatch =
    nodes.find(
      (n) =>
        route.includes(n.id) &&
        !n.winner &&
        n.slots.some((s) => s.id === selectedTeam),
    )?.id ??
    [...route]
      .reverse()
      .find((id) => byId(id).slots.some((s) => s.id === selectedTeam));
  // Bring the followed team's match, or the live round, into the scroller.
  const target =
    followedMatch ??
    (focusRound ? nodes.find((n) => n.round === focusRound)?.id : undefined);
  // Deep links like #bracket-q3 resolve after the client renders the tree.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id.startsWith("bracket-")) return;
    document.getElementById(id)?.scrollIntoView({
      block: "start",
      inline: "start",
      behavior: "instant",
    });
  }, []);
  useEffect(() => {
    const container = scroller.current;
    const card = target
      ? container?.querySelector<HTMLElement>(`#bracket-${target}`)
      : null;
    if (!container || !card || round !== "all") return;
    const bounds = container.getBoundingClientRect();
    const box = card.getBoundingClientRect();
    if (box.left >= bounds.left && box.right <= bounds.right) return;
    container.scrollTo({
      left: container.scrollLeft + box.left - bounds.left - 12,
      behavior: "instant",
    });
  }, [target, round]);
  const resultHref = (m: BracketMatch) =>
    `${m.href}?from=bracket&round=${round}${selectedTeam ? `&team=${selectedTeam}` : ""}`;
  const nextLabel = (m: BracketMatch) =>
    m.next ? (m.next === "final" ? "Final" : byId(m.next).label) : null;
  const card = (m: BracketMatch, list = false) => (
    <article
      id={`bracket-${m.id}`}
      key={m.id}
      className={`tournament-match${m.winner ? " decided" : ""}${m.slots.some((s) => s.seed) ? "" : " unseeded"}${route.includes(m.id) ? " on-path" : ""}${selectedTeam && !route.includes(m.id) ? " off-path" : ""}`}
      aria-label={`${m.label} ${m.winner ? "completed" : "not played"}`}
    >
      <header className="tournament-match-meta">
        <strong>{m.label}</strong>
        <span>
          {m.winner
            ? m.date
              ? dateLabel(m.date)
              : "Final"
            : m.slots.every((s) => s.id)
              ? "Pre-match"
              : "TBD"}
        </span>
      </header>
      {m.slots.map((s, i) => {
        const won = m.winner === s.id && !!s.id;
        return (
          <div
            key={i}
            className={`tournament-team${won ? " winner" : ""}${m.winner && !won ? " eliminated" : ""}${s.id === selectedTeam && s.id ? " followed" : ""}${s.id ? "" : " placeholder"}`}
          >
            <span
              className="tournament-seed"
              aria-label={s.seed ? `Seed ${s.seed}` : undefined}
            >
              {s.seed ?? ""}
            </span>
            <span className="tournament-name">{s.label}</span>
            {won && (
              <span
                className={`tournament-score${String(m.score ?? "").length > 7 ? " score-note" : ""}`}
              >
                {m.score}
                <span className="sr-only"> · Winner</span>
              </span>
            )}
          </div>
        );
      })}
      {(m.href || list) && (
        <footer className="tournament-match-footer">
          {m.href ? (
            <Link href={resultHref(m)} aria-label={`Open ${m.label} result`}>
              Result <Icon name="chevron" size={13} />
            </Link>
          ) : (
            <span>Not played</span>
          )}
          {list && m.next && (
            <Link
              href={href(m.round === "quarters" ? "semis" : "final", m.next)}
              aria-label={`${m.label} winner advances to ${nextLabel(m)}`}
            >
              Winner to {nextLabel(m)} →
            </Link>
          )}
        </footer>
      )}
    </article>
  );
  return (
    <section
      className="connected-bracket"
      aria-label={`${label} playoff bracket`}
    >
      <div className="bracket-toolbar">
        <nav className="segmented bracket-view-tabs" aria-label="Bracket view">
          {(Object.keys(roundLabels) as Round[]).map((r) => (
            <Link
              key={r}
              href={href(r)}
              aria-current={r === round ? "page" : undefined}
            >
              {r === "all"
                ? "Bracket"
                : r === "final"
                  ? "Final"
                  : roundLabels[r].replace("finals", "s")}
            </Link>
          ))}
        </nav>
        {field.length > 0 && (
          <label className="bracket-team-filter select-control">
            <span>Follow a team</span>
            <select
              value={
                field.some((s) => s.id === selectedTeam) ? selectedTeam : ""
              }
              onChange={(e) =>
                router.replace(href(round, undefined, e.target.value), {
                  scroll: false,
                })
              }
            >
              <option value="">All teams</option>
              {field.map((s) => (
                <option key={s.id} value={s.id!}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      {route.length > 0 && (
        <p className="path-summary" role="status">
          {field.find((s) => s.id === selectedTeam)?.label}:{" "}
          {route.map((id) => byId(id).label).join(" → ")}
        </p>
      )}
      {round === "all" ? (
        <div
          ref={scroller}
          className="tournament-scroll"
          role="region"
          aria-label="Connected bracket, scroll sideways for later rounds"
          tabIndex={0}
        >
          <div className="bracket-tree">
            <div className="bracket-round">
              <h2>Quarterfinals</h2>
              <div className="bracket-col">
                {quarterPairs.map((pair, i) => (
                  <div className="bracket-pair" key={i}>
                    {pair.map((m) => card(m))}
                  </div>
                ))}
              </div>
            </div>
            <div className="bracket-round">
              <h2>Semifinals</h2>
              <div className="bracket-col">
                <div className="bracket-pair">{semis.map((m) => card(m))}</div>
              </div>
            </div>
            <div className="bracket-round">
              <h2>Final</h2>
              <div className="bracket-col">
                <div className="bracket-single">{card(final)}</div>
              </div>
            </div>
            <div className="bracket-round champion-round">
              <h2>Champion</h2>
              <div className="bracket-col">
                <div
                  className={`bracket-champion${champion ? " crowned" : ""}`}
                >
                  <Icon name="cup" size={28} />
                  {champion ? (
                    <>
                      <strong>{champion.label}</strong>
                      <span>Won the final {final.score}</span>
                    </>
                  ) : (
                    <>
                      <strong>To be decided</strong>
                      <span>Winner of the final</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="tournament-round-list">
          {nodes.filter((m) => m.round === round).map((m) => card(m, true))}
        </div>
      )}
    </section>
  );
}
