import { memo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Github } from "lucide-react";
import type { miniProjectItem } from "../../utils/constants";

function MoreProjects({ projects }: { projects: miniProjectItem[] }) {
  const reduced = useReducedMotion();
  const reveal = { initial: reduced ? false as const : { y: 24, opacity: 1 }, whileInView: { y: 0, opacity: 1 }, viewport: { once: true, amount: .12 }, transition: { duration: .6, ease: [.22, 1, .36, 1] as [number, number, number, number] } };
  return (
    <section className="portfolio-shell more-projects-section" aria-labelledby="more-projects-heading">
      <motion.div className="portfolio-section-heading" {...reveal}>
        <h2 id="more-projects-heading" className="font-funnel">Also <span>built.</span></h2>
        <p>Research, visualizations, experiments and additional software projects.</p>
      </motion.div>
      <div className="more-projects-grid">
        {projects.map((project, i) => (
          <motion.article className="more-project-card" key={project.codeLink} {...reveal} transition={{ ...reveal.transition, delay: reduced ? 0 : (i % 3) * .07 }}>
            <h3 className="font-funnel">{project.title}</h3>
            <p>{project.description}</p>
            <div className="more-project-stack">{project.stack}</div>
            <div className="work-actions">
              <a href={project.codeLink} target="_blank" rel="noopener noreferrer" className="work-link work-link-secondary" aria-label={`View ${project.title} source code`}><Github size={15} /> Source</a>
              {project.link !== project.codeLink && <a href={project.link} target="_blank" rel="noopener noreferrer" className="work-link work-link-secondary" aria-label={`Visit ${project.title} website`}>Visit <ArrowUpRight size={14} /></a>}
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
export default memo(MoreProjects);
