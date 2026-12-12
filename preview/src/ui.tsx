import Link from "next/link";
import Image from "next/image";
import { type ReactNode } from "react";
import { initials, nameOf, dateLabel, type Match } from "./data";
export function Icon({ name, size = 18 }: { name: string; size?: number }) {
  const paths: Record<string, ReactNode> = {
    instagram: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r=".75" fill="currentColor" stroke="none" />
      </>
    ),
    book: (
      <path d="M12 5v16M3 3h5a4 4 0 0 1 4 2 4 4 0 0 1 4-2h5v16h-5a4 4 0 0 0-4 2 4 4 0 0 0-4-2H3V3Z" />
    ),
    ai: (
      <path d="m12 3 2.3 6.7L21 12l-6.7 2.3L12 21l-2.3-6.7L3 12l6.7-2.3L12 3ZM20 2v4m-2-2h4" />
    ),
    sort: <path d="m8 4-3 3m3-3 3 3M8 4v16m8 0-3-3m3 3 3-3m-3 3V4" />,
    arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
    chevron: <path d="m9 5 7 7-7 7" />,
    check: <path d="m5 12 4 4L19 6" />,
    flag: <path d="M5 21V3m0 1c6-5 8 5 15 0v9c-7 5-9-5-15 0" />,
    cup: (
      <path d="M8 3h8v6a4 4 0 0 1-8 0V3ZM8 5H4v3c0 3 2 4 5 4m7-7h4v3c0 3-2 4-5 4m-3 1v6m-5 2h10" />
    ),
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M7 3v4m10-4v4M3 11h18" />
      </>
    ),
    home: <path d="m3 10 9-7 9 7M5 9v12h14V9M9 21v-8h6v8" />,
    table: (
      <>
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <path d="M3 10h18M9 4v16M3 15h18" />
      </>
    ),
    results: <path d="M4 6h16M4 12h16M4 18h10" />,
    bracket: <path d="M3 5h5v6H3m0 2h5v6H3M8 8h4v8H8m4-4h4m0-3h5v6h-5" />,
    history: (
      <>
        <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
        <path d="M3 3v5h5M12 7v5l3 2" />
      </>
    ),
    menu: <path d="M4 6h16M4 12h16M4 18h16" />,
    close: <path d="m6 6 12 12M6 18 18 6" />,
    lock: (
      <>
        <rect x="5" y="10" width="14" height="11" rx="2" />
        <path d="M8 10V6a4 4 0 0 1 8 0v4m-4 5v2" />
      </>
    ),
    search: (
      <>
        <circle cx="10" cy="10" r="6" />
        <path d="m15 15 6 6" />
      </>
    ),
    image: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <circle cx="8" cy="8" r="1" />
        <path d="m3 17 6-6 5 5 3-3 4 4" />
      </>
    ),
    back: <path d="M19 12H5m6-6-6 6 6 6" />,
  };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name] ?? paths.flag}
    </svg>
  );
}
export function Mark({ className = "" }: { className?: string }) {
  return (
    <Image
      src="/two-man-mark-sm.png"
      width={360}
      height={233}
      alt="Two golf balls in sunglasses, a flat cap and a bucket hat"
      className={`mascot ${className}`}
      priority
    />
  );
}
export function Badge({ status }: { status: string }) {
  return (
    <span className={`badge ${status === "official" ? "official" : ""}`}>
      {status === "official" ? "Final" : "Pre-match"}
    </span>
  );
}
export function TeamAvatar({ id, size = "" }: { id: string; size?: string }) {
  return (
    <span className={`team-avatar ${size}`} aria-hidden="true">
      {initials(id)}
    </span>
  );
}
export function TeamName({ id }: { id: string }) {
  return (
    <Link href={`/teams/${id}`} className="team-name">
      {nameOf(id)}
    </Link>
  );
}
// Compact page head: context line, title, optional control. No descriptions.
export function PageHeading({
  eyebrow,
  title,
  action,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
      </div>
      {action}
    </div>
  );
}
export function SectionTitle({
  title,
  href,
  label = "View all",
  id,
}: {
  title: string;
  href?: string;
  label?: string;
  id?: string;
}) {
  return (
    <div className="section-title">
      <h2 id={id}>{title}</h2>
      {href && (
        <Link className="text-link" href={href}>
          {label}
          <Icon name="arrow" size={15} />
        </Link>
      )}
    </div>
  );
}
export type ResultLine = {
  id: string;
  href: string;
  round: string;
  date: string;
  phase: "regular" | "playoffs";
  names: [string, string];
  ids: [string, string];
  winner: string | null;
  score: string;
  points: [number, number] | null;
};
// The one result line used by the clubhouse, results lists and team pages.
// Regular season: hole points beside each team. Playoffs: the match-play margin.
export function ResultRow({
  game: g,
  className = "",
}: {
  game: ResultLine;
  className?: string;
}) {
  const playoff = g.phase === "playoffs";
  return (
    <Link
      className={`archive-game${playoff ? " playoff" : ""}${className ? ` ${className}` : ""}`}
      href={g.href}
    >
      <span className="game-meta">
        <span>{g.round}</span>
        <span>{dateLabel(g.date)}</span>
      </span>
      <span className="archive-pairings">
        {g.ids.map((team, index) => (
          <span className={g.winner === team ? "winner" : ""} key={team}>
            <span className="archive-team-name">{g.names[index]}</span>
            {g.winner === team && <span className="sr-only"> (winner)</span>}
            {g.points && (
              <strong className="archive-team-points">{g.points[index]}</strong>
            )}
          </span>
        ))}
      </span>
      <span className="archive-result-footer">
        {playoff ? (
          <strong
            className={String(g.score).length > 7 ? "score-note" : undefined}
          >
            {g.score}
          </strong>
        ) : (
          <span className="sr-only">
            Hole points {g.score}
            {g.winner ? "" : ", halved"}
          </span>
        )}
      </span>
    </Link>
  );
}
// Ryder Cup-style versus header for every match detail page.
export function MatchBoard({
  names,
  hrefs,
  winner,
  score,
  caption,
  ribbon,
  className = "",
}: {
  names: [string, string];
  hrefs?: [string, string];
  winner: 0 | 1 | null;
  score: ReactNode;
  caption: ReactNode;
  ribbon?: ReactNode;
  className?: string;
}) {
  const side = (i: 0 | 1) => {
    const won = winner === i;
    return (
      <div
        className={`board-team${won ? " winner" : ""}${winner !== null && !won ? " loser" : ""}`}
      >
        {won && ribbon && <span className="board-ribbon">{ribbon}</span>}
        <h2 className="board-name">
          {hrefs ? <Link href={hrefs[i]}>{names[i]}</Link> : names[i]}
        </h2>
        {won && !ribbon && <span className="board-flag">Winner</span>}
      </div>
    );
  };
  return (
    <section
      className={`match-board ${className}`}
      aria-label={winner === null && score === "vs" ? "Match" : "Match result"}
    >
      {side(0)}
      <div className="board-score">
        <strong>{score}</strong>
        <small>{caption}</small>
      </div>
      {side(1)}
    </section>
  );
}
export function MatchRow({
  match: m,
  href = `/matches/${m.id}`,
}: {
  match: Match;
  href?: string;
}) {
  return (
    <Link className="match-row pending-match" href={href}>
      <span className="eyebrow">Pod {m.pod}</span>
      <span className="pending-pair">
        <strong>{nameOf(m.a)}</strong>
        <span>vs</span>
        <strong>{nameOf(m.b)}</strong>
      </span>
      <Icon name="chevron" size={16} />
    </Link>
  );
}
export function Empty({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="empty">
      <h3>{title}</h3>
      <div className="empty-content">{children}</div>
    </div>
  );
}
