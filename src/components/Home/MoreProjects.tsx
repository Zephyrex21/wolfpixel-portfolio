import { memo, useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Github } from "lucide-react";
import type { miniProjectItem } from "../../utils/constants";
import { projectAnchor } from "../../utils/projectLinks";
import ProjectDialog from "./ProjectDialog";

function MoreProjects({ projects }: { projects: miniProjectItem[] }) {
  const reduced = useReducedMotion();
  const [selected, setSelected] = useState<miniProjectItem | null>(() => projects.find(p => location.hash === "#" + projectAnchor(p.codeLink)) ?? null);
  useEffect(() => {
    const sync = () => setSelected(projects.find(p => location.hash === "#" + projectAnchor(p.codeLink)) ?? null);
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [projects]);
  function openProject(project: miniProjectItem) {
    setSelected(project);
    history.replaceState(null, "", "#" + projectAnchor(project.codeLink));
  }
  function closeProject() {
    if (selected && location.hash === "#" + projectAnchor(selected.codeLink)) history.replaceState(null, "", location.pathname + location.search);
    setSelected(null);
  }
  const reveal = { initial: reduced ? false as const : { y: 24, opacity: 1 }, whileInView: { y: 0, opacity: 1 }, viewport: { once: true, amount: .12 }, transition: { duration: .6, ease: [.22, 1, .36, 1] as [number, number, number, number] } };
  return (
    <section className="portfolio-shell more-projects-section" aria-labelledby="more-projects-heading">
      <motion.div className="portfolio-section-heading" {...reveal}>
        <h2 id="more-projects-heading" className="font-funnel">Also <span>built.</span></h2>
        <p>Research, visualizations, experiments and additional software projects.</p>
      </motion.div>
      <div className="more-projects-grid">
        {projects.map((project, i) => (
          <motion.article className="more-project-card" id={projectAnchor(project.codeLink)} key={project.codeLink} {...reveal} transition={{ ...reveal.transition, delay: reduced ? 0 : (i % 3) * .07 }}>
            <h3 className="font-funnel">{project.title}</h3>
            <p>{project.description}</p>
            <button type="button" className="project-card-trigger" onClick={() => openProject(project)} aria-label={`Project details: ${project.title}`}>Project details <ArrowUpRight size={15} aria-hidden="true" /></button>
          </motion.article>
        ))}
      </div>
      <ProjectDialog title={selected?.title ?? null} onClose={closeProject}>
        {selected && <>
          <div className="project-detail-content">
            <h3>Overview</h3><p>{selected.description}</p>
            <h3>Technologies</h3><p>{selected.stack}</p>
          </div>
          <footer className="project-detail-actions">
            {selected.link !== selected.codeLink && <a href={selected.link} target="_blank" rel="noopener noreferrer" className="work-link work-link-primary">View project <ArrowUpRight size={15} aria-hidden="true" /></a>}
            <a href={selected.codeLink} target="_blank" rel="noopener noreferrer" className="work-link work-link-secondary"><Github size={15} aria-hidden="true" /> Source code</a>
          </footer>
        </>}
      </ProjectDialog>
    </section>
  );
}
export default memo(MoreProjects);
