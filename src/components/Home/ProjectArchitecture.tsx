import { useRef } from "react";
import { useInView } from "framer-motion";
import { ArrowRight, ArrowDown, ArrowUpRight, Monitor, Server, Database, Cpu, ShieldCheck, FileCheck } from "lucide-react";
import type { ProjectArchitecture as Diagram } from "../../data/projectArchitectures";

const icons = { client: Monitor, service: Server, data: Database, compute: Cpu, security: ShieldCheck, output: FileCheck };

export default function ProjectArchitecture({ diagram }: { diagram: Diagram }) {
  const ref = useRef<HTMLElement>(null);
  const visible = useInView(ref, { amount: .15 });
  return <figure ref={ref} className="architecture-diagram" data-flow-active={visible} aria-label="System architecture diagram">
    <div className="architecture-flow">
      {diagram.layers.map((layer,index) => <div className="architecture-layer-wrap" key={layer.title} style={{ "--flow-delay": `${index * .85}s` } as React.CSSProperties}>
        <div className="architecture-layer">
          <h4>{layer.title}</h4>
          <ul className="architecture-nodes">
            {layer.nodes.map(item => {
              const Icon = icons[item.kind];
              return <li className="architecture-node" key={item.title} data-node-kind={item.kind}>
                <Icon size={17} strokeWidth={1.7} aria-hidden="true" />
                <span><strong>{item.title}</strong><small>{item.detail}</small></span>
              </li>;
            })}
          </ul>
          {layer.next && <div className="architecture-output-label" aria-hidden="true">{layer.next}</div>}
        </div>
        {index < diagram.layers.length - 1 && <div className="architecture-connector">
          <span>{layer.next}</span><i className="architecture-pulse" aria-hidden="true" /><ArrowRight className="architecture-arrow-horizontal" size={18} aria-hidden="true" /><ArrowDown className="architecture-arrow-vertical" size={18} aria-hidden="true" />
        </div>}
      </div>)}
    </div>
    <figcaption className="architecture-caption"><p>{diagram.note}</p><a href={diagram.source} target="_blank" rel="noopener noreferrer">Architecture documentation <ArrowUpRight size={14} aria-hidden="true" /></a></figcaption>
  </figure>;
}
