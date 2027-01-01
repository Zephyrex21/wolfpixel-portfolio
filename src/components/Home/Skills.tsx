import { memo, useState, useEffect, useRef, type ReactNode, type CSSProperties } from "react";
import { Atom, Code, Database, Server, Wind, GitBranch, Github, Cloud, Layers, Box, Sparkles, Zap, Bot, TrendingUp, Triangle, Leaf, Bird, ChartScatter, ChartNoAxesCombined, Workflow, Hexagon, Container, CircleGauge, TreeDeciduous } from "lucide-react";

type Skill = {name: string; symbol: ReactNode; color: string};
type Group = {label:string; icon:ReactNode; items:Skill[]};
const skill = (name:string, symbol:ReactNode, color:string):Skill => ({name,symbol,color});
const groups:Group[] = [
  {label:"Languages", icon:<Code/>, items:[
    skill("JavaScript","JS","#b49720"),skill("TypeScript","TS","#3178c6"),skill("Python","Py","#3876a8"),skill("C++","C++","#5288bd"),skill("SQL",<Database/>,"#788797")]},
  {label:"Frontend & Motion",icon:<Layers/>,items:[
    skill("React",<Atom/>,"#3195b3"),skill("Next.js","N","#777777"),skill("Tailwind CSS",<Wind/>,"#1498b4"),skill("Framer Motion",<Layers/>,"#9469c4"),skill("GSAP",<Zap/>,"#639d36")]},
  {label:"Backend & APIs",icon:<Server/>,items:[
    skill("Node.js",<Hexagon/>,"#57964b"),skill("Express.js","ex","#818181"),skill("FastAPI",<Zap/>,"#16a28b")]},
  {label:"Databases & Storage",icon:<Database/>,items:[
    skill("MongoDB",<Leaf/>,"#44964b"),skill("Supabase",<Zap/>,"#35a778"),skill("Redis",<Layers/>,"#ce5654"),skill("PostgreSQL","Pg","#4d85b4"),skill("DuckDB",<Bird/>,"#c7a228")]},
  {label:"AI & ML",icon:<Bot/>,items:[
    skill("Gemini",<Sparkles/>,"#727be6"),skill("Groq",<CircleGauge/>,"#db7353"),skill("Pinecone",<TreeDeciduous/>,"#7d8590"),skill("XGBoost",<TrendingUp/>,"#5389b5"),skill("RAG",<Workflow/>,"#9d76cf"),skill("scikit-learn",<ChartScatter/>,"#d38b34"),skill("SHAP",<ChartNoAxesCombined/>,"#b65ca0")]},
  {label:"DevOps & Tooling",icon:<Cloud/>,items:[
    skill("Docker",<Container/>,"#2798d7"),skill("Git",<GitBranch/>,"#d46b4f"),skill("GitHub",<Github/>,"#777777"),skill("Vercel",<Triangle fill="currentColor"/>,"#777777"),skill("Render",<Box/>,"#8662c7")]},
];
const total = groups.reduce((sum,group)=>sum+group.items.length,0);

function Skills() {
  const [pinned,setPinned] = useState<string|null>(null);
  const atlasRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!atlasRef.current || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        (entry.target as HTMLElement).dataset.skillRevealed = "true";
        observer.unobserve(entry.target);
      }
    }, {threshold: .2});
    atlasRef.current.querySelectorAll(".skill-cluster").forEach(card => observer.observe(card));
    return () => observer.disconnect();
  }, []);
  return (
    <section id="skills" className="portfolio-shell work-section scroll-mt-24" aria-labelledby="skills-heading">
      <header className="portfolio-section-heading">
        <h2 id="skills-heading" className="font-funnel">Skills & <span>technologies.</span></h2>
        <p>{total} technologies across {groups.length} domains, used across my projects and engineering work.</p>
      </header>
      <div ref={atlasRef} className="skill-atlas" onKeyDown={event=>{if(event.key==="Escape") setPinned(null);}}>
        {groups.map((group)=><article className="tech-category-card skill-cluster" key={group.label} data-skill-count={group.items.length} style={{"--skill-count":group.items.length} as CSSProperties}>
          <div className="skill-cluster-heading"><span aria-hidden="true">{group.icon}</span><h3>{group.label}</h3></div>
          <ul className="skill-symbols" aria-label={group.label}>
            {group.items.map((item,index)=><li className="tech-stack-item skill-symbol" key={item.name} style={{"--skill-index":index} as CSSProperties}>
              <button type="button" className="skill-token" aria-label={item.name} aria-pressed={pinned===item.name} onClick={()=>setPinned(prev=>prev===item.name?null:item.name)} onBlur={()=>setPinned(prev=>prev===item.name?null:prev)} style={{"--skill-accent":item.color} as CSSProperties}>
                <span aria-hidden="true">{item.symbol}</span>
                <span className="skill-tooltip" aria-hidden="true">{item.name}</span>
              </button>
            </li>)}
          </ul>
        </article>)}
      </div>
    </section>
  );
}
export default memo(Skills);
