import { useState, useEffect, useRef, useId, type MouseEvent } from "react";
import { ArrowUpRight, ChevronRight, GitMerge, GitPullRequest, GitPullRequestClosed, MessageSquare, GitFork, Star, X, ArrowLeft } from "lucide-react";
import {
  contributionCount, contributionGroups, contributionReviewedAt, contributions, repositoryStars, featuredContributionGroups, isUpstreamPR,
  type ContributionFilter, type ContributionStatus, type Contribution,
} from "../../data/contributions";
import { acquireScrollLock, releaseScrollLock } from "../../utils/scrollLock";
import "./OpenSource.css";

const filters: { id: ContributionFilter; label: string }[] = [
  { id: "all", label: "All activity" }, { id: "merged", label: "Merged PRs" },
  { id: "open", label: "Open PRs" }, { id: "closed", label: "Closed PRs" }, { id: "discussion", label: "Issue discussions" },
  { id: "related", label: "Related work" },
];
const statusInfo = {
  merged: { label: "Merged", icon: GitMerge },
  open: { label: "Open PR", icon: GitPullRequest },
  closed: { label: "Closed", icon: GitPullRequestClosed },
  discussion: { label: "Scoping", icon: MessageSquare },
  related: { label: "Related", icon: GitFork },
} satisfies Record<ContributionStatus, { label: string; icon: typeof GitMerge }>;
const dateLabel = (date: string) => new Intl.DateTimeFormat("en-GB", {
  day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
}).format(new Date(date + "T00:00:00Z"));

const featuredNames: Readonly<Record<string, string>> = { "pytorch/pytorch": "PyTorch", "scipy/scipy": "SciPy", "sympy/sympy": "SymPy", "jupyter/notebook": "Jupyter Notebook" };
const formatStars = new Intl.NumberFormat("en-US");
function RepositoryStars({ repository }: { repository: string }) {
  const stars = repositoryStars[repository];
  return stars === undefined ? null : <span className="oss-stars" title={`GitHub stars as of ${dateLabel(contributionReviewedAt)}`}>
    <Star size={14} aria-hidden="true" /> {formatStars.format(stars)} <span>stars</span>
  </span>;
}

function ContributionStat({ value, label, icon: Icon }: { value: number; label: string; icon: typeof GitMerge }) {
  const [display, setDisplay] = useState(value);
  const [counting, setCounting] = useState(false);
  const frame = useRef(0);
  useEffect(() => {
    cancelAnimationFrame(frame.current);
    setDisplay(value);
    setCounting(false);
    return () => cancelAnimationFrame(frame.current);
  }, [value]);
  function stop() {
    cancelAnimationFrame(frame.current);
    setDisplay(value);
    setCounting(false);
  }
  function start() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || value === 0) return;
    cancelAnimationFrame(frame.current);
    setDisplay(0);
    setCounting(true);
    const startTime = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / 620);
      setDisplay(Math.round(value * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) frame.current = requestAnimationFrame(tick);
      else setCounting(false);
    };
    frame.current = requestAnimationFrame(tick);
  }
  return <div className="oss-stat" data-counting={counting} onPointerEnter={event => { if (event.pointerType === "mouse") start(); }} onPointerLeave={stop}>
    <Icon size={20} aria-hidden="true" /><strong aria-hidden="true">{display}</strong><span className="sr-only">{value}</span><span>{label}</span>
  </div>;
}

type DialogView = { type: "history" } | { type: "repository"; repository: string; fromHistory: boolean };
const repositoryName = (repository: string) => featuredNames[repository] ?? repository.split("/")[1];
const statuses = ["merged", "open", "closed", "discussion", "related"] as const;

function RepositoryCard({ repository, entries, featured = false, onOpen }: {
  repository: string; entries: readonly Contribution[]; featured?: boolean; onOpen: (event: MouseEvent<HTMLButtonElement>) => void;
}) {
  return (
    <button type="button" className="oss-repo" data-oss-repository={repository} data-oss-featured={featured ? repository : undefined}
      aria-haspopup="dialog" aria-label={`Contribution details: ${repositoryName(repository)}`} onClick={onOpen}>
      <span className="oss-repo-name"><GitFork size={16} aria-hidden="true" /><span><strong>{repositoryName(repository)}</strong><small>{repository}</small></span></span>
      <ChevronRight className="oss-chevron" size={17} aria-hidden="true" />
      <span className="oss-repo-meta"><RepositoryStars repository={repository} /><span className="oss-repo-count">{entries.length} {entries.length === 1 ? "record" : "records"}</span></span>
      <span className="oss-repo-statuses">
        {statuses.map(status => {
          const total = entries.filter(item => item.status === status).length;
          const Icon = statusInfo[status].icon;
          return total ? <span key={status} className={"oss-badge oss-" + status} data-repository-status={status}><Icon size={12} aria-hidden="true" />{total} {statusInfo[status].label}</span> : null;
        })}
      </span>
    </button>
  );
}

export default function OpenSource() {
  const [filter, setFilter] = useState<ContributionFilter>("all");
  const [records, setRecords] = useState<readonly Contribution[]>(contributions);
  const [checked, setChecked] = useState(false);
  const [view, setView] = useState<DialogView | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLButtonElement | null>(null);
  const titleId = useId();
  const dialogOpen = view !== null;
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialogOpen || !dialog) return;
    if (!dialog.open) dialog.showModal();
    acquireScrollLock();
    return releaseScrollLock;
  }, [dialogOpen]);
  useEffect(() => {
    if (!view) return;
    dialogRef.current?.querySelector<HTMLElement>(".oss-dialog-content")?.scrollTo(0, 0);
    dialogRef.current?.querySelector<HTMLElement>(".oss-dialog-close")?.focus({preventScroll:true});
  }, [view]);
  const closeDetails = () => {
    setView(null);
    openerRef.current?.focus({preventScroll:true});
  };
  const openRepository = (repository: string, event: MouseEvent<HTMLButtonElement>, fromHistory = false) => {
    if (!fromHistory) openerRef.current = event.currentTarget;
    setView({type:"repository", repository, fromHistory});
  };
  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const refresh = async () => {
      const tracked = contributions.filter(item => item.status === "open");
      const states = await Promise.allSettled(tracked.map(async item => {
        const response = await fetch(`https://api.github.com/repos/${item.repository}/pulls/${item.number}`, {signal: AbortSignal.any([controller.signal, AbortSignal.timeout(5000)])});
        if (!response.ok) throw new Error("GitHub unavailable");
        const result = await response.json();
        if (result.state !== "open" && result.state !== "closed") throw new Error("Invalid state");
        const status: ContributionStatus = result.merged === true || result.merged_at ? "merged" : result.state === "closed" ? "closed" : "open";
        return {...item, status};
      }));
      if (!active) return;
      const updates = states.flatMap(state => state.status === "fulfilled" ? [state.value] : []);
      setRecords(contributions.map(item => updates.find(update => update.url === item.url) ?? item));
      setChecked(states.every(state => state.status === "fulfilled"));
    };
    const timer = window.setTimeout(() => void refresh(), 1500);
    return () => {active=false; clearTimeout(timer); controller.abort();};
  }, []);
  const count = (status: ContributionFilter) => contributionCount(status, records);
  const groups = contributionGroups(filter, records);
  const sortedHistory = [...groups].sort((a,b) => (b[1].map(item => item.date).sort().at(-1) ?? "").localeCompare(a[1].map(item => item.date).sort().at(-1) ?? ""));
  const featured = featuredContributionGroups(records);
  const upstreamCount = records.filter(item => isUpstreamPR(item.status)).length;
  const selectedRepo = view?.type === "repository" ? view.repository : null;
  const selectedEntries = selectedRepo ? contributionGroups("all", records).find(([repo]) => repo === selectedRepo)?.[1] ?? [] : [];
  return (
    <section id="contributions" className="portfolio-shell work-section oss-section scroll-mt-24" aria-labelledby="oss-heading">
      <div className="portfolio-section-heading">
        <h2 id="oss-heading" className="font-funnel">Open source<span>.</span></h2>
        <p>Public contributions to developer tools, scientific software and AI infrastructure. Explore every linked pull request and issue.</p>
      </div>
      <div className="oss-overview">
        <ContributionStat icon={GitMerge} value={count("merged")} label="Merged upstream PRs" />
        <ContributionStat icon={GitFork} value={upstreamCount} label="Upstream PRs submitted" />
        <ContributionStat icon={GitPullRequest} value={count("open")} label="Open upstream PRs" />
        <ContributionStat icon={MessageSquare} value={count("discussion")} label="Issue discussions" />
      </div>
      <div className="oss-spotlight">
        <div className="oss-subheading"><h3 className="font-funnel">Featured contributions</h3></div>
        <div className="oss-featured-grid">
          {featured.map(([repository, entries]) => <RepositoryCard key={repository} repository={repository} entries={entries} featured onOpen={event => openRepository(repository, event)} />)}
        </div>
      </div>
      <div className="oss-subheading oss-archive-heading">
        <h3 className="font-funnel">Contribution history</h3>
        <p>Recently active repositories. Select a card to see my contributions.</p>
      </div>
      <div className="oss-toolbar">
        <div className="oss-filters" role="group" aria-label="Filter open source contributions">
          {filters.map(option => (
            <button type="button" key={option.id} aria-pressed={filter === option.id}
              onClick={() => setFilter(option.id)}>
              {option.label} <span>{count(option.id)}</span>
            </button>
          ))}
        </div>
        <a href="https://github.com/pulls?q=is%3Apr+author%3AZephyrex21+-user%3AZephyrex21" target="_blank" rel="noopener noreferrer" className="oss-history-link">GitHub activity <ArrowUpRight size={15} aria-hidden="true" /></a>
      </div>
      <p className="oss-results" role="status">{count(filter)} records across {groups.length} repositories</p>
      <div className="oss-repo-grid" data-oss-history>
        {sortedHistory.slice(0,6).map(([repository, entries]) => <RepositoryCard key={repository} repository={repository} entries={entries} onOpen={event => openRepository(repository, event)} />)}
      </div>
      {sortedHistory.length > 6 && <button type="button" className="oss-show-more" aria-haspopup="dialog" onClick={event => { openerRef.current = event.currentTarget; setView({type:"history"}); }}>Show more <span>({sortedHistory.length - 6})</span><ChevronRight size={16} aria-hidden="true" /></button>}
      <dialog ref={dialogRef} className="oss-dialog" data-lenis-prevent aria-labelledby={view ? titleId : undefined}
        aria-label={view ? undefined : "Contribution details"} onClose={closeDetails}
        onClick={event => { if (event.target === event.currentTarget) dialogRef.current?.close(); }}>
        {view && <div className="oss-dialog-inner">
          <header className="oss-dialog-header">
            <div className="oss-dialog-identity">
              {view.type === "repository" && view.fromHistory && <button type="button" className="oss-dialog-back" onClick={() => setView({type:"history"})}><ArrowLeft size={15} aria-hidden="true" /> All repositories</button>}
              <h2 id={titleId} className="font-funnel">{selectedRepo ? repositoryName(selectedRepo) : "Contribution history"}</h2>
              {selectedRepo ? <>
                <a className="oss-repository-link" href={`https://github.com/${selectedRepo}`} target="_blank" rel="noopener noreferrer">{selectedRepo} <ArrowUpRight size={14} aria-hidden="true" /></a>
                <div className="oss-dialog-meta"><RepositoryStars repository={selectedRepo} /><span>{selectedEntries.length} {selectedEntries.length === 1 ? "record" : "records"}</span></div>
              </> : <p className="oss-dialog-meta">{count(filter)} records across {groups.length} repositories · {filters.find(item => item.id === filter)?.label}</p>}
            </div>
            <button type="button" className="oss-dialog-close" aria-label="Close contribution details" onClick={() => dialogRef.current?.close()}><X size={22} aria-hidden="true" /></button>
          </header>
          <div className="oss-dialog-content">
            {view.type === "history" ? <div className="oss-repo-grid oss-modal-grid" data-oss-all-history>
              {sortedHistory.map(([repository, entries]) => <RepositoryCard key={repository} repository={repository} entries={entries} onOpen={event => openRepository(repository, event, true)} />)}
            </div> : <>
              <h3 className="oss-dialog-subtitle">My contributions</h3>
              <ul className="oss-records">
                {selectedEntries.map(item => {
                  const Icon = statusInfo[item.status].icon;
                  return (
                    <li key={item.url} className="oss-record" data-contribution-status={item.status}>
                      <span className={"oss-record-icon oss-" + item.status}><Icon size={17} aria-hidden="true" /></span>
                      <div className="oss-record-body">
                        <div className="oss-record-meta"><span className={"oss-badge oss-" + item.status}>{statusInfo[item.status].label}</span><span>#{item.number}</span><time dateTime={item.date}>{dateLabel(item.date)}</time></div>
                        <a className="oss-record-link" href={item.url} target="_blank" rel="noopener noreferrer">{item.title} <ArrowUpRight size={14} aria-hidden="true" /></a>
                        <p>{item.summary}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <p className="oss-dialog-note">GitHub stars verified {dateLabel(contributionReviewedAt)}. {checked ? "Tracked open PR statuses refreshed from GitHub." : "Unavailable live statuses retain the saved snapshot."}</p>
            </>}
          </div>
        </div>}
      </dialog>
      <p className="oss-footnote">GitHub stars and contribution snapshot: {dateLabel(contributionReviewedAt)}. Stars reflect repository popularity, not individual contributions. {checked ? "Tracked open PR statuses refreshed from GitHub." : "Unverified live statuses retain the saved snapshot."} Scoping means interest or a proposed approach, not an assigned issue or submitted PR. Related work is not included in upstream merge totals.</p>
    </section>
  );
}

