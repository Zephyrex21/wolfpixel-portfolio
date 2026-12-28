import { memo, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Github, Link2, Maximize2, X, Globe2, MessageSquareText, ChevronDown, ArrowDown, FileText } from "lucide-react";
import { projectAnchor, projectShareUrl, readProjectTrack, updateTrackUrl } from "../../utils/projectLinks";
import type { projectItem, Theme } from "../../utils/constants";
import { projectTracks, projectEvidence, type ProjectTrack, type CaseStudy } from "../../data/caseStudies";

// Warm the matching alternative only after the visible lazy image loads.
const warmedPreviews = new Set<string>();
function warmPreview(src: string | undefined) {
  if (!src || warmedPreviews.has(src)) return;
  warmedPreviews.add(src);
  const image = new Image();
  image.src = src;
  void image.decode().catch(() => warmedPreviews.delete(src));
}

interface Preview {
  title: string;
  src: string;
}
function ProjectPreview({ project, theme, onPreview }: { project: projectItem; theme: Theme; onPreview: (preview: Preview) => void }) {
  const src = project.image?.[theme];
  const responsive = src?.endsWith(".webp");
  const [failedSrc, setFailedSrc] = useState<string>();
  if (src && failedSrc !== src) return (
    <button type="button" className="work-preview work-preview-button" onClick={() => onPreview({ title: project.title, src })} aria-label={`Enlarge ${project.title} screenshot`}>
      <picture className="contents">{responsive && <source media="(max-width: 767px)" srcSet={src.replace(".webp", "-640.webp")} />}<img src={src} alt={`${project.title} application screenshot`} loading="lazy" decoding="async" onLoad={() => { warmedPreviews.add(src); if (window.innerWidth >= 960) { window.setTimeout(() => warmPreview(project.image?.[theme === "dark" ? "light" : "dark"]), 2000); } }} onError={() => setFailedSrc(src)} /></picture>
      <span className="work-enlarge"><Maximize2 size={16} aria-hidden="true" /></span>
    </button>
  );
  return (
    <div className="work-preview work-preview-fallback">
      <div className="work-concept" aria-hidden="true">
        <div className="work-concept-icon"><Globe2 size={36} strokeWidth={1.4} /></div>
        <span className="work-concept-line"/>
        <div className="work-concept-icon"><MessageSquareText size={36} strokeWidth={1.4} /></div>
      </div>
      <div className="work-concept-label">{project.title}<span>Project overview · No screenshot available</span></div>
    </div>
  );
}

function EngineeringCase({ evidence, anchor }: { evidence: CaseStudy; anchor: string }) {
  const [open, setOpen] = useState(() => window.location.hash === "#" + anchor);
  useEffect(() => {
    const onHash = () => { if (window.location.hash === "#" + anchor) setOpen(true); };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [anchor]);
  return (
    <div className="work-evidence">
      <div className="work-evidence-summary">
        <FileText size={18} aria-hidden="true" />
        <div><strong>{evidence.evidence}</strong><p>{evidence.qualifier}</p></div>
      </div>
      <details className="work-case" open={open} onToggle={event => setOpen(event.currentTarget.open)}>
        <summary>Engineering case study <ChevronDown size={17} aria-hidden="true" /></summary>
        <div className="work-case-body">
          <div><h4>Problem</h4><p>{evidence.problem}</p></div>
          <div><h4>Engineering approach</h4><p>{evidence.solution}</p></div>
          <ol className="case-pipeline" aria-label="Simplified architecture">
            {evidence.architecture.map((step, i) => <li key={step}>{step}{i < evidence.architecture.length - 1 && <ArrowDown size={13} aria-hidden="true" />}</li>)}
          </ol>
          <div><h4>Trade-offs & limitations</h4><p>{evidence.tradeOff}</p></div>
          <ul className="case-evidence-links" aria-label="Supporting documentation">
            {evidence.links.map(link => <li key={link.href}><a href={link.href} target="_blank" rel="noopener noreferrer">{link.label}<ArrowUpRight size={13} aria-hidden="true" /></a></li>)}
          </ul>
        </div>
      </details>
    </div>
  );
}

function Projects({ projects, theme }: { projects: projectItem[]; theme: Theme }) {
  const reduced = useReducedMotion();
  const [track, setTrack] = useState<ProjectTrack>(() => readProjectTrack(window.location.search));
  const [shareMessage, setShareMessage] = useState("");
  const [sharedUrl, setSharedUrl] = useState("");
  useEffect(() => {
    const sync = () => setTrack(readProjectTrack(window.location.search));
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);
  function selectTrack(option: ProjectTrack) {
    setTrack(option);
    setShareMessage("");
    setSharedUrl("");
    window.history.replaceState(null, "", updateTrackUrl(window.location.href, option));
  }
  async function copyLink(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setShareMessage("Link copied");
      setSharedUrl(url);
    } catch {
      setShareMessage("Copy this link: " + url);
      setSharedUrl("");
    }
  }
  const visibleProjects = projects.filter(project => track === "All projects" || projectEvidence(project.codeLink)?.tracks.includes(track));
  const [preview, setPreview] = useState<Preview | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (preview && !dialog.open) dialog.showModal();
    else if (!preview && dialog.open) dialog.close();
  }, [preview]);

  return (
    <section id="projects" className="portfolio-shell work-section scroll-mt-24">
      <motion.header className="portfolio-section-heading" initial={reduced ? false : { y: 24, opacity: 1 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} transition={{ duration: .65, ease: [.22, 1, .36, 1] }}>
        <h2 className="font-funnel">Selected <span>projects.</span></h2>
        <p>Explore live products, engineering decisions and the evidence behind the results.</p>
      </motion.header>

      <div className="work-filter">
        <div className="work-filter-options" role="group" aria-label="Filter projects by role">
          {projectTracks.map(option => <button key={option} type="button" aria-pressed={track === option} onClick={() => selectTrack(option)}>{option}</button>)}
        </div>
        <div className="work-filter-meta">
          <p role="status" aria-live="polite">{visibleProjects.length} of {projects.length} selected projects</p>
          <button type="button" className="work-share" onClick={() => void copyLink(projectShareUrl(window.location.origin, track))}><Link2 size={15} aria-hidden="true" /> Share view</button>
        </div>
      </div>
      <p className="work-share-status" role="status" aria-live="polite">{shareMessage}</p>
      <div className="work-grid">
        {visibleProjects.map((project, index) => (
          <motion.article key={project.codeLink} id={projectAnchor(project.codeLink)} className="work-card"
            initial={reduced ? false : { y: 32, opacity: 1 }}
            whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true, amount: .1 }}
            transition={{ duration: .65, delay: reduced ? 0 : (index % 2) * .09, ease: [.22, 1, .36, 1] }}>
            <ProjectPreview project={project} theme={theme} onPreview={setPreview} />
            <div className="work-card-content">
              <div className="work-card-title">
                <h3 className="font-funnel">{project.title}</h3>
                <span className="work-status"><span aria-hidden="true" />{project.status === "completed" ? "Shipped" : "In development"}</span>
              </div>
              <p className="work-description">{project.description}</p>
              {projectEvidence(project.codeLink) && <EngineeringCase evidence={projectEvidence(project.codeLink)!} anchor={projectAnchor(project.codeLink)} />}
              <ul className="work-tech" aria-label="Technologies">
                {project.tech.map(t => <li key={t}>{t}</li>)}
              </ul>
              <div className="work-actions">
                <a href={project.link} target="_blank" rel="noopener noreferrer" aria-label={`View project: ${project.title}`} className="work-link work-link-primary">View project <ArrowUpRight size={15} aria-hidden="true" /></a>
                <a href={project.codeLink} target="_blank" rel="noopener noreferrer" aria-label={`View ${project.title} source code`} className="work-link work-link-secondary"><Github size={16} aria-hidden="true" /> Source code</a>
                <button type="button" className="work-link work-link-secondary work-copy-case" aria-label={`${sharedUrl === projectShareUrl(window.location.origin, "All projects", projectAnchor(project.codeLink)) ? "Copied" : "Copy link"}: ${project.title} case study`} title="Copy case study link" onClick={() => void copyLink(projectShareUrl(window.location.origin, "All projects", projectAnchor(project.codeLink)))}><Link2 size={16} aria-hidden="true" /><span>{sharedUrl === projectShareUrl(window.location.origin, "All projects", projectAnchor(project.codeLink)) ? "Copied" : "Copy link"}</span></button>
              </div>
            </div>
          </motion.article>
        ))}
      </div>
      <dialog ref={dialogRef} className="project-lightbox" aria-label={preview ? `${preview.title} screenshot` : "Project screenshot"} onClose={() => setPreview(null)}
        onClick={e => { if (e.target === e.currentTarget) dialogRef.current?.close(); }}>
        {preview && <div className="project-lightbox-inner">
          <div className="project-lightbox-header"><h3>{preview.title}</h3><button type="button" aria-label="Close screenshot" onClick={() => dialogRef.current?.close()}><X size={22} /></button></div>
          <img src={preview.src} alt={`${preview.title} application screenshot`} />
        </div>}
      </dialog>
    </section>
  );
}
export default memo(Projects);
