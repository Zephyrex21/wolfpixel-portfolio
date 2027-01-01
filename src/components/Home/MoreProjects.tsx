import { memo, useEffect, useState, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Github, FlaskConical, Layers, Workflow, ArrowRight, BookOpen, Sparkles } from "lucide-react";
import type { miniProjectItem } from "../../utils/constants";
import { projectAnchor } from "../../utils/projectLinks";
import ProjectDialog from "./ProjectDialog";
import { miniProjectDetails } from "../../data/moreProjectDetails";
import { projectCollections } from "../../data/projectCollections";
import { moreProjects as projects } from "../../data/moreProjects";
const collectionIcons = [Sparkles, FlaskConical, Layers, Workflow];
const slug = (project: miniProjectItem) => project.codeLink.split("/").pop()!;

function MoreProjects() {
  const reduced = useReducedMotion();
  const origin = useRef<HTMLElement | null>(null);
  const [selected, setSelected] = useState<miniProjectItem | null>(() => projects.find(p => location.hash === "#" + projectAnchor(p.codeLink)) ?? null);
  useEffect(() => {
    const sync = () => setSelected(projects.find(p => location.hash === "#" + projectAnchor(p.codeLink)) ?? null);
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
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
        <p>{projects.length} additional projects across research, software and interactive experiences.</p>
      </motion.div>
      <div className="project-collection">
        {projectCollections.map((group, i) => {
          const Icon = collectionIcons[i];
          return <motion.article className={`collection-panel ${i === 0 ? "collection-highlight" : i === 1 ? "collection-research" : ""}`} key={group.title} {...reveal}>
            <header><span className="collection-icon"><Icon size={21} aria-hidden="true" /></span><div><h3>{group.title}</h3><p>{group.caption}</p></div><span className="collection-total">{group.ids.length}</span></header>
            <div className="collection-items">{group.ids.map(id => {
              const project = projects.find(p => slug(p) === id);
              if (!project) return null;
              return <button className="collection-project" id={projectAnchor(project.codeLink)} key={id} type="button" aria-haspopup="dialog" aria-label={`Project details: ${project.title}`} onClick={event => { origin.current = event.currentTarget; openProject(project); }}>
                <span><strong>{project.title}</strong><small>{miniProjectDetails[id].topic}</small></span><ArrowUpRight size={17} aria-hidden="true" />
              </button>;
            })}</div>
          </motion.article>;
        })}
      </div>
      <ProjectDialog origin={origin.current} title={selected?.title ?? null} onClose={closeProject} expanded>
        {selected && <>
          <div className="project-detail-content">
            <h3>Overview</h3><p>{miniProjectDetails[slug(selected)]?.overview ?? selected.description}</p>
            <ul className="work-tech" aria-label="Technologies">{selected.stack.split(" · ").map(tech => <li key={tech}>{tech}</li>)}</ul>
            {miniProjectDetails[slug(selected)] && <>
              <h3>Key capabilities</h3><ul className="mini-feature-list">{miniProjectDetails[slug(selected)].features.map(feature => <li key={feature}>{feature}</li>)}</ul>
              <h3>How it works</h3><ol className="mini-flow" aria-label="Project workflow">{miniProjectDetails[slug(selected)].flow.map((step,i,all) => <li key={step}>{step}{i < all.length - 1 && <ArrowRight size={14} aria-hidden="true" />}</li>)}</ol>
              <h3>Scope &amp; limitations</h3><p>{miniProjectDetails[slug(selected)].limitation}</p>
            </>}
          </div>
          <footer className="project-detail-actions">
            {selected.link !== selected.codeLink && <a href={selected.link} target="_blank" rel="noopener noreferrer" className="work-link work-link-primary">View project <ArrowUpRight size={15} aria-hidden="true" /></a>}
            <a href={selected.codeLink} target="_blank" rel="noopener noreferrer" className="work-link work-link-secondary"><Github size={15} aria-hidden="true" /> Source code</a>
            <a href={selected.codeLink + "#readme"} target="_blank" rel="noopener noreferrer" className="work-link work-link-secondary"><BookOpen size={15} aria-hidden="true" /> Documentation</a>
          </footer>
        </>}
      </ProjectDialog>
    </section>
  );
}
export default memo(MoreProjects);

