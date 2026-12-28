import { memo } from "react";
import { Brain, ChartNoAxesCombined, Code2, Globe, Server, Package } from "lucide-react";

const areas = [
  { icon: Brain, title: "Applied AI & agents", detail: "Grounded RAG, tool calling and conversational AI." },
  { icon: ChartNoAxesCombined, title: "Data science", detail: "Verified analysis, explainable ML and research systems." },
  { icon: Globe, title: "Full-stack products", detail: "Responsive interfaces backed by APIs and persistent data." },
  { icon: Code2, title: "Algorithms & visualization", detail: "Interactive tools for understanding computational concepts." },
  { icon: Server, title: "Backend engineering", detail: "API design, data storage and reliable application workflows." },
  { icon: Package, title: "Developer tooling", detail: "Practical utilities for building and debugging software." },
];

function Services() {
  return (
    <section id="services" className="portfolio-shell capabilities-section scroll-mt-24">
      <header className="portfolio-section-heading">
        <h2 className="font-funnel">What I <span>build.</span></h2>
        <p>Engineering areas I explore through real projects.</p>
      </header>
      <div className="capabilities-grid">
        {areas.map(({ icon: Icon, title, detail }) => (
          <article key={title} className="capability-card">
            <div className="capability-icon"><Icon size={24} strokeWidth={1.7} aria-hidden="true" /></div>
            <h3 className="font-funnel">{title}</h3><p>{detail}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
export default memo(Services);
