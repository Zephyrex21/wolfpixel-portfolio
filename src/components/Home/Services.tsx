import { memo } from "react";
import { motion, useReducedMotion } from "framer-motion";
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
  const reduced = useReducedMotion();
  const reveal = { initial: reduced ? false as const : { y: 24, opacity: .5 }, whileInView: { y: 0, opacity: 1 }, viewport: { once: true, amount: .12 }, transition: { duration: .6, ease: [.22, 1, .36, 1] as [number, number, number, number] } };
  return (
    <section id="services" className="portfolio-shell capabilities-section scroll-mt-24">
      <motion.header className="portfolio-section-heading" {...reveal}>
        <h2 className="font-funnel">What I <span>build.</span></h2>
        <p>Engineering areas I explore through real projects.</p>
      </motion.header>
      <div className="capabilities-grid">
        {areas.map(({ icon: Icon, title, detail }, i) => (
          <motion.article key={title} className="capability-card" {...reveal} transition={{ ...reveal.transition, delay: reduced ? 0 : (i % 3) * .07 }}>
            <div className="capability-icon"><Icon size={24} strokeWidth={1.7} aria-hidden="true" /></div>
            <h3 className="font-funnel">{title}</h3><p>{detail}</p>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
export default memo(Services);
