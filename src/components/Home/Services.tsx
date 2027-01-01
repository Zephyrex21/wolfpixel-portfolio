import { memo, useState, useRef } from "react";
import { motion, useReducedMotion, useInView } from "framer-motion";
import { Brain, ChartNoAxesCombined, Code2, Globe, Server, Package, ArrowUpRight } from "lucide-react";
import ProjectDialog from "./ProjectDialog";

const areas = [
  { icon: Brain, title: "Applied AI & agents", detail: "RAG, tool calling and source-grounded AI.", focus:["Retrieval-augmented generation with citations","Structured tool execution and verifiable responses","Conversational interfaces and evidence grounding"], projects:["Agentic Knowledge Engine","ECHO","AI Data Analyst Agent"] },
  { icon: ChartNoAxesCombined, title: "Data science", detail: "Verified analytics and explainable ML.", focus:["Deterministic SQL and numerical verification","Feature engineering and explainable predictions","Research evaluation with explicit limitations"], projects:["AI Data Analyst Agent","Urban Heat Mitigation","PulseLab","Vision Interpretability Studio"] },
  { icon: Globe, title: "Full-stack products", detail: "Responsive apps with APIs and persistent data.", focus:["Responsive React and Next.js interfaces","Authentication and persistent application data","Accessible interaction and practical deployment"], projects:["ChatSite AI","Mind Forge","GitHub Contribution Radar"] },
  { icon: Code2, title: "Algorithms & visualization", detail: "Interactive automata, parsing, constraints and routing.", focus:["Finite automata and state transitions","Grammars, parsing and derivations","Routing algorithms and network topology simulation","Procedural GPU graphics and interactive visualization"], projects:["Automata Lab","CFG Studio","CSP Playground","RouteLab","Frost Bloom"] },
  { icon: Server, title: "Backend engineering", detail: "Secure APIs, storage and reliable workflows.", focus:["API design and input validation","Data persistence and secure file workflows","Integration and deployment testing"], projects:["Cryptex File Sharing","ChatSite AI","Agentic Knowledge Engine"] },
  { icon: Package, title: "Developer tooling", detail: "Context toolkits, browser utilities and debugging.", focus:["Context selection and compression","Browser-based developer utilities","Debugging and open-source contribution workflows"], projects:["SYNTRA","Context Engineering Toolkit","CORS Toolkit"] },
];

function Services() {
  const reduced = useReducedMotion();
  const rail = useRef<HTMLDivElement>(null);
  const railVisible = useInView(rail, { once: true, amount: .25 });
  const origin = useRef<HTMLElement | null>(null);
  const [selected, setSelected] = useState<typeof areas[number] | null>(null);
  const reveal = { initial: reduced ? false as const : { y: 16, opacity: 1 }, whileInView: { y: 0, opacity: 1 }, viewport: { once: true, amount: .12 }, transition: { duration: .6, ease: [.22, 1, .36, 1] as [number, number, number, number] } };
  return (
    <section id="services" className="portfolio-shell capabilities-section scroll-mt-24">
      <motion.header className="portfolio-section-heading" {...reveal}>
        <h2 className="font-funnel">What I <span>build.</span></h2>
        <p>Engineering areas I explore through real projects.</p>
      </motion.header>
      <div ref={rail} className="capability-rail" data-rail-revealed={railVisible || !!reduced}>
        {areas.map((area,index) => <button type="button" key={area.title} className="capability-node" style={{ "--node-delay": `${.55 + index * .10}s` } as React.CSSProperties} aria-labelledby={`capability-title-${index}`} aria-describedby={`capability-detail-${index}`} aria-haspopup="dialog" onClick={event => { origin.current = event.currentTarget; setSelected(area); }}>
          <span className="capability-node-icon"><area.icon size={25} strokeWidth={1.7} aria-hidden="true" /></span>
          <span id={`capability-title-${index}`} className="capability-node-title">{area.title}</span><span id={`capability-detail-${index}`} className="capability-node-detail">{area.detail}</span><ArrowUpRight className="capability-node-arrow" size={15} aria-hidden="true" />
        </button>)}
      </div>
      <ProjectDialog origin={origin.current} title={selected?.title ?? null} onClose={() => setSelected(null)}>
        {selected && <div className="project-detail-content">
          <p>{selected.detail}</p><h3>Engineering focus</h3><ul className="mini-feature-list">{selected.focus.map(item => <li key={item}>{item}</li>)}</ul>
          <h3>Related work</h3><ul className="work-tech">{selected.projects.map(item => <li key={item}>{item}</li>)}</ul>
        </div>}
      </ProjectDialog>
    </section>
  );
}
export default memo(Services);
