import React, { memo } from "react";
import {
  motion,
  Variants,
  useReducedMotion,
} from "framer-motion";
import {
  Code,
  Braces,
  Database,
  Server,
  Wind,
  GitBranch,
  Github,
  Cloud,
  Layers,
  Box,
  Cpu,
  Sparkles,
  Zap,
  Bot,
  Gauge,
  Network,
  TrendingUp,
} from "lucide-react";
import { EASE_PREMIUM } from "../../utils/animations";

export interface TechStackItem {
  name: string;
  icon: React.ReactNode;
}

interface TechCategory {
  label: string;
  items: TechStackItem[];
}

// Grouped by what they actually are, and pulled from real, current project
// work — not a one-time-use kitchen sink, but the tools that show up
// repeatedly: Gemini/Groq/Pinecone across the RAG assistant, GitHub radar,
// and Mind Forge; XGBoost from the ISRO hackathon submission; Framer
// Motion + GSAP, which this entire site runs on; Redis from the Context
// Engineering Toolkit's production hardening pass.
const techCategories: TechCategory[] = [
  {
    label: "Languages",
    items: [
      { name: "JavaScript", icon: <Code /> },
      { name: "TypeScript", icon: <Braces /> },
      { name: "Python", icon: <Code /> },
      { name: "C++", icon: <Cpu /> },
      { name: "SQL", icon: <Database /> },
    ],
  },
  {
    label: "Frontend & Motion",
    items: [
      { name: "React", icon: <Layers /> },
      { name: "Next.js", icon: <Layers /> },
      { name: "Tailwind CSS", icon: <Wind /> },
      { name: "Framer Motion", icon: <Sparkles /> },
      { name: "GSAP", icon: <Zap /> },
    ],
  },
  {
    label: "Backend & APIs",
    items: [
      { name: "Node.js", icon: <Server /> },
      { name: "Express.js", icon: <Server /> },
      { name: "FastAPI", icon: <Zap /> },
    ],
  },
  {
    label: "Databases & Storage",
    items: [
      { name: "MongoDB", icon: <Database /> },
      { name: "Supabase", icon: <Database /> },
      { name: "Redis", icon: <Database /> },
      { name: "PostgreSQL", icon: <Database /> },
      { name: "DuckDB", icon: <Database /> },
    ],
  },
  {
    label: "AI & ML",
    items: [
      { name: "Gemini", icon: <Bot /> },
      { name: "Groq", icon: <Gauge /> },
      { name: "Pinecone", icon: <Network /> },
      { name: "XGBoost", icon: <TrendingUp /> },
      { name: "RAG", icon: <Network /> },
      { name: "scikit-learn", icon: <TrendingUp /> },
      { name: "SHAP", icon: <Gauge /> },
    ],
  },
  {
    label: "DevOps & Tooling",
    items: [
      { name: "Docker", icon: <Box /> },
      { name: "Git", icon: <GitBranch /> },
      { name: "GitHub", icon: <Github /> },
      { name: "Vercel", icon: <Cloud /> },
      { name: "Render", icon: <Cloud /> },
    ],
  },
];

const totalTools = techCategories.reduce((total, category) => total + category.items.length, 0);

const categoryIcons: Record<string, React.ReactNode> = {
  "Languages": <Code size={20} />,
  "Frontend & Motion": <Layers size={20} />,
  "Backend & APIs": <Server size={20} />,
  "Databases & Storage": <Database size={20} />,
  "AI & ML": <Bot size={20} />,
  "DevOps & Tooling": <Cloud size={20} />,
};

const categoryListVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};
const categoryBlockVariants: Variants = {
  hidden: { opacity: 1, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE_PREMIUM } },
};

function Skills() {
  const reduced = useReducedMotion();
  return (
    <section id="skills" className="portfolio-shell work-section scroll-mt-24" aria-labelledby="skills-heading">
      <motion.header className="portfolio-section-heading" initial={reduced ? false : {y:16}} whileInView={{y:0}} viewport={{once:true}} transition={{duration:.5,ease:EASE_PREMIUM}}>
        <h2 id="skills-heading" className="font-funnel">Skills & <span>technologies.</span></h2>
        <p>{totalTools} technologies across {techCategories.length} domains, used across my projects and engineering work.</p>
      </motion.header>
      <motion.div className="tech-category-grid" variants={categoryListVariants} initial={reduced ? false : "hidden"} whileInView="show" viewport={{once:true,amount:.1}}>
        {techCategories.map(category => (
          <motion.article className="tech-category-card" key={category.label} variants={reduced ? undefined : categoryBlockVariants}>
            <header className="tech-category-header">
              <span className="tech-category-icon" aria-hidden="true">{categoryIcons[category.label]}</span>
              <h3 className="font-funnel">{category.label}</h3>
              <span className="tech-category-count">{category.items.length}</span>
            </header>
            <ul className="tech-category-items" aria-label={category.label}>
              {category.items.map(tech => <li key={tech.name} className="tech-stack-item">
                <span aria-hidden="true">{React.cloneElement(tech.icon as React.ReactElement, {size:15,strokeWidth:1.8})}</span>
                <span>{tech.name}</span>
              </li>)}
            </ul>
          </motion.article>
        ))}
      </motion.div>
    </section>
  );
}

export default memo(Skills);
