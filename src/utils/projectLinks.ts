import type { ProjectTrack } from "../data/caseStudies";

const TRACK_SLUGS: Record<ProjectTrack, string> = {
  "All projects": "",
  "AI / ML": "ai-ml",
  "Data science": "data-science",
  "Software engineering": "software-engineering",
};

export function readProjectTrack(search: string): ProjectTrack {
  const slug = new URLSearchParams(search).get("focus");
  return (Object.keys(TRACK_SLUGS) as ProjectTrack[]).find(track => TRACK_SLUGS[track] === slug) ?? "All projects";
}

export function projectAnchor(codeLink: string): string {
  return "project-" + new URL(codeLink).pathname.split("/").filter(Boolean).at(-1)!.toLowerCase();
}

export function projectShareUrl(origin: string, track: ProjectTrack, anchor = "projects"): string {
  const url = new URL("/", origin);
  if (TRACK_SLUGS[track]) url.searchParams.set("focus", TRACK_SLUGS[track]);
  url.hash = anchor;
  return url.href;
}

export function updateTrackUrl(href: string, track: ProjectTrack): string {
  const url = new URL(href);
  if (TRACK_SLUGS[track]) url.searchParams.set("focus", TRACK_SLUGS[track]);
  else url.searchParams.delete("focus");
  if (url.hash.startsWith("#project-")) url.hash = "projects";
  return url.href;
}
