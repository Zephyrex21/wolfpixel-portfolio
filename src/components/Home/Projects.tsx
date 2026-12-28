import { memo, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Github, Maximize2, X, Globe2, MessageSquareText } from "lucide-react";
import type { projectItem, Theme } from "../../utils/constants";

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
  const [failedSrc, setFailedSrc] = useState<string>();
  if (src && failedSrc !== src) return (
    <button type="button" className="work-preview work-preview-button" onClick={() => onPreview({ title: project.title, src })} aria-label={`Enlarge ${project.title} screenshot`}>
      <img src={src} alt={`${project.title} application screenshot`} loading="lazy" decoding="async" onLoad={() => { warmedPreviews.add(src); warmPreview(project.image?.[theme === "dark" ? "light" : "dark"]); }} onError={() => setFailedSrc(src)} />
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

function Projects({ projects, theme }: { projects: projectItem[]; theme: Theme }) {
  const reduced = useReducedMotion();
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
      <header className="portfolio-section-heading">
        <h2 className="font-funnel">Selected <span>projects.</span></h2>
        <p>Explore the products, systems and engineering work behind my AI and software portfolio.</p>
      </header>

      <div className="work-grid">
        {projects.map((project) => (
          <motion.article key={project.codeLink} className="work-card"
            initial={reduced ? false : { y: 10, opacity: .82 }}
            whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true, amount: .1 }}
            transition={{ duration: .35, ease: "easeOut" }}>
            <ProjectPreview project={project} theme={theme} onPreview={setPreview} />
            <div className="work-card-content">
              <div className="work-card-title">
                <h3 className="font-funnel">{project.title}</h3>
                <span className="work-status"><span aria-hidden="true" />{project.status === "completed" ? "Shipped" : "In development"}</span>
              </div>
              <p className="work-description">{project.description}</p>
              <ul className="work-tech" aria-label="Technologies">
                {project.tech.map(t => <li key={t}>{t}</li>)}
              </ul>
              <div className="work-actions">
                <a href={project.link} target="_blank" rel="noopener noreferrer" aria-label={`Open ${project.title} website`} className="work-link work-link-primary">View project <ArrowUpRight size={15} aria-hidden="true" /></a>
                <a href={project.codeLink} target="_blank" rel="noopener noreferrer" aria-label={`View ${project.title} source code`} className="work-link work-link-secondary"><Github size={16} aria-hidden="true" /> Source code</a>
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
