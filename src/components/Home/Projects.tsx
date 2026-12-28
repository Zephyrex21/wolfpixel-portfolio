import { memo, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Github, Link2, Maximize2, X, Globe2, MessageSquareText, ArrowDown, FileText } from "lucide-react";
import { projectAnchor, projectShareUrl, readProjectTrack, updateTrackUrl } from "../../utils/projectLinks";
import type { projectItem, Theme } from "../../utils/constants";
import { projectTracks, projectEvidence, type ProjectTrack, type CaseStudy } from "../../data/caseStudies";
import { evidenceReviewedOn, validationFor, type ProjectValidation } from "../../data/projectValidation";
import ProjectDialog from "./ProjectDialog";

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
function ProjectPreview({ project, theme }: { project: projectItem; theme: Theme }) {
  const src = project.image?.[theme];
  const responsive = src?.endsWith(".webp");
  const [failedSrc, setFailedSrc] = useState<string>();
  if (src && failedSrc !== src) return (
    <div className="work-preview work-preview-button">
      <picture className="contents">{responsive && <source media="(max-width: 767px)" srcSet={src.replace(".webp", "-640.webp")} />}<img src={src} alt={`${project.title} application screenshot`} loading="lazy" decoding="async" onLoad={() => { warmedPreviews.add(src); if (window.innerWidth >= 960) { window.setTimeout(() => warmPreview(project.image?.[theme === "dark" ? "light" : "dark"]), 2000); } }} onError={() => setFailedSrc(src)} /></picture>
      <span className="work-enlarge"><ArrowUpRight size={16} aria-hidden="true" /></span>
    </div>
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

type DetailSection = "Overview" | "Evidence" | "Demo";

function ProjectDetails({ project, theme, evidence, validation, section, onPreview }: {
  project: projectItem; theme: Theme; evidence?: CaseStudy; validation?: ProjectValidation;
  section: DetailSection; onPreview: (preview: Preview) => void;
}) {
  if (section === "Evidence" && validation) return (
    <div className="project-detail-content">
      <div className="case-validation">
        <h3>Measured evidence</h3>
        <p className="work-proof-note">Reviewed {evidenceReviewedOn}. Results apply to the linked release or evaluation, not all production traffic.</p>
        <ul className="case-metrics" aria-label="Measured project results">
          {validation.metrics.map(metric => <li key={metric.label}>
            <a href={metric.href} target="_blank" rel="noopener noreferrer" className="case-metric-link">
              <strong>{metric.value}</strong><span>{metric.label}<ArrowUpRight size={12} aria-hidden="true" /></span>
            </a>
            <p>{metric.scope}</p>
          </li>)}
        </ul>
        <p className="case-limitation">{validation.limitation}</p>
      </div>
      {evidence && <><h3>Supporting documentation</h3><ul className="case-evidence-links" aria-label="Supporting documentation">
        {evidence.links.map(link => <li key={link.href}><a href={link.href} target="_blank" rel="noopener noreferrer">{link.label}<ArrowUpRight size={13} aria-hidden="true" /></a></li>)}
      </ul></>}
    </div>
  );
  if (section === "Demo" && validation) return (
    <div className="project-detail-content case-demo">
      <h3>{validation.demo.title}</h3>
      <p>Guided live demo · expected behavior, not a fresh test result.</p>
      {validation.demo.asset && <a href={validation.demo.asset.href} download className="case-demo-asset">{validation.demo.asset.label} <ArrowDown size={13} aria-hidden="true" /></a>}
      <ol aria-label="Demo steps">{validation.demo.steps.map(step => <li key={step}>{step}</li>)}</ol>
      <p className="case-demo-expected"><strong>What to look for:</strong> {validation.demo.expected}</p>
      <a href={project.link} target="_blank" rel="noopener noreferrer" className="work-link work-link-primary case-demo-open">Open live demo <ArrowUpRight size={14} aria-hidden="true" /></a>
    </div>
  );
  const src = project.image?.[theme];
  return (
    <div className="project-detail-content">
      <div className="project-detail-overview">
        {src && <button type="button" className="project-detail-preview" onClick={() => onPreview({title:project.title,src})} aria-label={`Enlarge ${project.title} screenshot`}><img src={src} alt={`${project.title} application screenshot`} /><span className="work-enlarge"><Maximize2 size={16} aria-hidden="true" /></span></button>}
        <div className="project-detail-intro">
          <p>{project.description}</p>
          <ul className="work-tech" aria-label="Technologies">{project.tech.map(t => <li key={t}>{t}</li>)}</ul>
          {evidence && <div className="work-evidence-summary"><FileText size={18} aria-hidden="true" /><div><strong>{evidence.evidence}</strong><p>{evidence.qualifier}</p></div></div>}
        </div>
      </div>
      {evidence && <div className="project-detail-engineering">
        <div><h3>Problem</h3><p>{evidence.problem}</p></div>
        <div><h3>Engineering approach</h3><p>{evidence.solution}</p></div>
        <div><h3>Architecture</h3><ol className="case-pipeline" aria-label="Simplified architecture">
          {evidence.architecture.map((step, i) => <li key={step}>{step}{i < evidence.architecture.length - 1 && <ArrowDown size={13} aria-hidden="true" />}</li>)}
        </ol></div>
        <div><h3>Trade-offs &amp; limitations</h3><p>{evidence.tradeOff}</p></div>
      </div>}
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
  const matchHash = () => projects.find(p => window.location.hash === "#" + projectAnchor(p.codeLink)) ?? null;
  const [selected, setSelected] = useState<projectItem | null>(matchHash);
  const [detailSection, setDetailSection] = useState<DetailSection>("Overview");
  const [preview, setPreview] = useState<Preview | null>(null);
  useEffect(() => {
    const sync = () => {
      const project = projects.find(p => window.location.hash === "#" + projectAnchor(p.codeLink)) ?? null;
      setSelected(project);
      setDetailSection("Overview");
    };
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [projects]);
  function openProject(project: projectItem) {
    setDetailSection("Overview");
    setShareMessage("");
    setSelected(project);
    window.history.replaceState(null, "", "#" + projectAnchor(project.codeLink));
  }
  function closeProject() {
    if (selected && window.location.hash === "#" + projectAnchor(selected.codeLink)) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    setSelected(null);
    setPreview(null);
  }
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
            <ProjectPreview project={project} theme={theme} />
            <div className="work-card-content">
              <div className="work-card-title">
                <h3 className="font-funnel">{project.title}</h3>
                <span className="work-status"><span aria-hidden="true" />{project.status === "completed" ? "Shipped" : "In development"}</span>
              </div>
              <p className="work-description">{project.description}</p>
              <button type="button" className="project-card-trigger" onClick={() => openProject(project)} aria-label={`View details: ${project.title}`}>Project details <ArrowUpRight size={16} aria-hidden="true" /></button>
            </div>
          </motion.article>
        ))}
      </div>
      <p className="work-proof-note">Evidence reviewed {evidenceReviewedOn}. All six live project destinations returned HTTP 200 during this review; this is a reachability check, not end-to-end product validation.</p>
      <ProjectDialog title={selected?.title ?? null} onClose={closeProject} expanded>
        {selected && <>
          <div className="project-detail-tabs" role="group" aria-label="Project information">
            {(["Overview", "Evidence", "Demo"] as const).map(section => <button key={section} type="button" aria-pressed={detailSection === section} onClick={() => setDetailSection(section)}>{section}</button>)}
          </div>
          <ProjectDetails project={selected} theme={theme} evidence={projectEvidence(selected.codeLink)} validation={validationFor(selected.codeLink)} section={detailSection} onPreview={setPreview} />
          <footer className="project-detail-actions">
            <a href={selected.link} target="_blank" rel="noopener noreferrer" className="work-link work-link-primary">View project <ArrowUpRight size={15} aria-hidden="true" /></a>
            <a href={selected.codeLink} target="_blank" rel="noopener noreferrer" className="work-link work-link-secondary"><Github size={16} aria-hidden="true" /> Source code</a>
            <button type="button" className="work-link work-link-secondary" onClick={() => void copyLink(projectShareUrl(window.location.origin, "All projects", projectAnchor(selected.codeLink)))}><Link2 size={15} aria-hidden="true" />{sharedUrl === projectShareUrl(window.location.origin,"All projects",projectAnchor(selected.codeLink)) ? "Copied" : "Copy link"}</button>
            <span className="project-detail-copy-status" role="status">{shareMessage}</span>
          </footer>
        </>}
      </ProjectDialog>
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
