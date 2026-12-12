"use client";
import { useQuery } from "./search-params";
import { useRouter } from "next/navigation";
import { compareStanding, type Standing } from "./domain";
import { Icon, TeamName } from "./ui";
import { sortKeys, sortStandings, type SortKey } from "./standings-view";
// Detail columns collapse into the team cell's second line on phones.
const columns: [SortKey, string, string?][] = [
  ["team", "Team"],
  ["record", "W–L–T"],
  ["points", "Pts"],
  ["holesWon", "Holes won", "col-detail"],
  ["net", "Net BB", "col-detail"],
  ["played", "Played", "col-detail"],
];
export function StandingsTable({
  rows,
  label,
  clinched = null,
}: {
  rows: Standing[];
  label: string;
  clinched?: string | null;
}) {
  const query = useQuery();
  const router = useRouter();
  const requested = query.get("sort") as SortKey;
  const sort = sortKeys.includes(requested) ? requested : null;
  const direction = query.get("direction") === "asc" ? "asc" : "desc";
  const sorted = sort ? sortStandings(rows, sort, direction) : rows;
  function change(key: SortKey) {
    const params = new URLSearchParams(query.toString());
    params.set("sort", key);
    params.set(
      "direction",
      sort === key
        ? direction === "asc"
          ? "desc"
          : "asc"
        : key === "team" || key === "net"
          ? "asc"
          : "desc",
    );
    router.replace("/standings?" + params, { scroll: false });
  }
  return (
    <>
      <div
        className="table-scroll"
        tabIndex={0}
        role="region"
        aria-label={label + ", scroll for all columns"}
      >
        <table className="standings-table">
          <caption className="sr-only">
            {label}. Column buttons sort the table; rank remains competition
            rank.
          </caption>
          <thead>
            <tr>
              {columns.map(([key, text, className]) => (
                <th
                  key={key}
                  scope="col"
                  className={className}
                  aria-sort={
                    sort === key
                      ? direction === "asc"
                        ? "ascending"
                        : "descending"
                      : "none"
                  }
                >
                  <button
                    className="column-sort"
                    onClick={() => change(key)}
                    aria-label={"Sort by " + text}
                  >
                    {text}
                    <span aria-hidden="true">
                      {sort === key ? (
                        direction === "asc" ? (
                          "↑"
                        ) : (
                          "↓"
                        )
                      ) : (
                        <Icon name="sort" size={14} />
                      )}
                    </span>
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.map((r) => {
              const rank =
                rows.findIndex((other) => compareStanding(other, r) === 0) + 1;
              return (
                <tr
                  key={r.team.id}
                  className={clinched === r.team.id ? "clinched" : undefined}
                >
                  <th scope="row">
                    <span className="standing-team">
                      <span
                        className="rank"
                        aria-label={"Competition rank " + rank}
                      >
                        {rank}
                      </span>
                      <span>
                        <TeamName id={r.team.id} />
                        {clinched === r.team.id && (
                          <span className="status-tag">Pod winner</span>
                        )}
                        <span className="row-sub">
                          {r.holesWon} {r.holesWon === 1 ? "hole" : "holes"} won
                          · {r.played ? r.net : "—"} net · {r.played}/2 played
                        </span>
                      </span>
                    </span>
                  </th>
                  <td>
                    {r.won}–{r.lost}–{r.tied}
                  </td>
                  <td className="num-strong">{r.points.toFixed(1)}</td>
                  <td className="col-detail">{r.holesWon}</td>
                  <td className="col-detail">{r.played ? r.net : "—"}</td>
                  <td className="col-detail">{r.played}/2</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
