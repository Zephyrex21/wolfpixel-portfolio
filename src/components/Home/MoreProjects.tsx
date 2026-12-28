import { memo } from "react";
import { ArrowUpRight, Github } from "lucide-react";
import type { miniProjectItem } from "../../utils/constants";

function MoreProjects({ projects }: { projects: miniProjectItem[] }) {
  return (
    <section className="portfolio-shell more-projects-section" aria-labelledby="more-projects-heading">
      <div className="portfolio-section-heading">
        <h2 id="more-projects-heading" className="font-funnel">Also <span>built.</span></h2>
        <p>Research, visualizations, experiments and additional software projects.</p>
      </div>
      <div className="more-projects-grid">
        {projects.map(project => (
          <article className="more-project-card" key={project.codeLink}>
            <h3 className="font-funnel">{project.title}</h3>
            <p>{project.description}</p>
            <div className="more-project-stack">{project.stack}</div>
            <div className="work-actions">
              <a href={project.codeLink} target="_blank" rel="noopener noreferrer" className="work-link work-link-secondary" aria-label={`View ${project.title} source code`}><Github size={15} /> Source</a>
              {project.link !== project.codeLink && <a href={project.link} target="_blank" rel="noopener noreferrer" className="work-link work-link-secondary" aria-label={`Open ${project.title} website`}>Visit <ArrowUpRight size={14} /></a>}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
export default memo(MoreProjects);
