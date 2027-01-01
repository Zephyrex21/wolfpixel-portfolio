import { memo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Brain, ChartNoAxesCombined, Code2, Globe, Server, Package, ArrowUpRight } from "lucide-react";
import ProjectDialog from "./ProjectDialog";

const areas = [
  { icon: Brain, title: "Applied AI & agents", detail: "Grounded reasoning and practical agent workflows.", focus:["Retrieval-augmented generation with citations","Structured tool execution and verifiable responses","Conversational interfaces and evidence grounding"], projects:["Agentic Knowledge Engine","ECHO","AI Data Analyst Agent"] },
  { icon: ChartNoAxesCombined, title: "Data science", detail: "Trustworthy analysis and explainable machine learning.", focus:["Deterministic SQL and numerical verification","Feature engineering and explainable predictions","Research evaluation with explicit limitations"], projects:["AI Data Analyst Agent","Urban Heat Mitigation","PulseLab"] },
  { icon: Globe, title: "Full-stack products", detail: "Usable interfaces connected to real application workflows.", focus:["Responsive React and Next.js interfaces","Authentication and persistent application data","Accessible interaction and practical deployment"], projects:["ChatSite AI","Mind Forge","Roséa"] },
  { icon: Code2, title: "Algorithms & visualization", detail: "Interactive software for computational concepts.", focus:["Finite automata and state transitions","Grammars, parsing and derivations","Constraint satisfaction and search"], projects:["Automata Lab","CFG Studio","CSP Playground"] },
  { icon: Server, title: "Backend engineering", detail: "Reliable APIs, storage and application infrastructure.", focus:["API design and input validation","Data persistence and secure file workflows","Integration and deployment testing"], projects:["CRYPTEX","ChatSite AI","Agentic Knowledge Engine"] },
  { icon: Package, title: "Developer tooling", detail: "Focused utilities that reduce everyday engineering friction.", focus:["Context selection and compression","Browser-based developer utilities","Debugging and open-source contribution workflows"], projects:["SYNTRA","Context Engineering Toolkit","CORS Toolkit"] },
];

function Services() {
  const reduced = useReducedMotion();
  const [selected, setSelected] = useState<typeof areas[number] | null>(null);
  const reveal = { initial: reduced ? false as const : { y: 16, opacity: 1 }, whileInView: { y: 0, opacity: 1 }, viewport: { once: true, amount: .12 }, transition: { duration: .6, ease: [.22, 1, .36, 1] as [number, number, number, number] } };
  return (
    <section id="services" className="portfolio-shell capabilities-section scroll-mt-24">
      <motion.header className="portfolio-section-heading" {...reveal}>
        <h2 className="font-funnel">What I <span>build.</span></h2>
        <p>Engineering areas I explore through real projects.</p>
      </motion.header>
      <motion.div className="capability-rail" {...reveal}>
        {areas.map(area => <button type="button" key={area.title} className="capability-node" aria-haspopup="dialog" onClick={() => setSelected(area)}>
          <span className="capability-node-icon"><area.icon size={25} strokeWidth={1.7} aria-hidden="true" /></span>
          <span className="capability-node-title">{area.title}</span><ArrowUpRight className="capability-node-arrow" size={15} aria-hidden="true" />
        </button>)}
      </motion.div>
      <ProjectDialog title={selected?.title ?? null} onClose={() => setSelected(null)}>
        {selected && <div className="project-detail-content">
          <p>{selected.detail}</p><h3>Engineering focus</h3><ul className="mini-feature-list">{selected.focus.map(item => <li key={item}>{item}</li>)}</ul>
          <h3>Related work</h3><ul className="work-tech">{selected.projects.map(item => <li key={item}>{item}</li>)}</ul>
        </div>}
      </ProjectDialog>
    </section>
  );
}
export default memo(Services);
