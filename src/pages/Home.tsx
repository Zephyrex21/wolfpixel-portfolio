import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import ErrorBoundary from "../components/ErrorBoundary";
import Hero from "../components/Home/Hero";
import Projects from "../components/Home/Projects";
import type { Theme } from "../utils/constants";
import { flagshipProjects, moreProjects } from "../data/projects";

// Below-fold components mount near the viewport or after a short delay.
const MoreProjects = lazy(() => import("../components/Home/MoreProjects"));
const OpenSource = lazy(() => import("../components/Home/OpenSource"));
const DeveloperTools = lazy(() => import("../components/Home/DeveloperTools"));
const Skills = lazy(() => import("../components/Home/Skills"));
const About = lazy(() => import("../components/Home/About"));
const Services = lazy(() => import("../components/Home/Services"));
const Contact = lazy(() => import("../components/Home/Contact"));

const SectionFallback = () => <div className="min-h-[50vh]" aria-hidden="true" />;
function DeferredSection({ name, children }: { name: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(() => !!window.location.hash);
  useEffect(() => {
    if (ready) return;
    const reveal = () => setReady(true);
    const timer = window.setTimeout(reveal, 2500);
    const observer = new IntersectionObserver(entries => { if (entries.some(entry => entry.isIntersecting)) reveal(); }, { rootMargin: "700px" });
    if (ref.current) observer.observe(ref.current);
    window.addEventListener("portfolio-reveal-sections", reveal);
    return () => { observer.disconnect(); clearTimeout(timer); window.removeEventListener("portfolio-reveal-sections", reveal); };
  }, [ready]);
  return <div ref={ref}><ErrorBoundary section={name}><Suspense fallback={<SectionFallback />}>{ready ? children : <SectionFallback />}</Suspense></ErrorBoundary></div>;
}

const Home: React.FC<{ theme: Theme }> = ({ theme }) => {
  return (
    <>
      <Hero />
      <ErrorBoundary section="Featured projects"><Projects projects={flagshipProjects} theme={theme} /></ErrorBoundary>
      <DeferredSection name="More projects">
        <MoreProjects projects={moreProjects} />
      </DeferredSection>
      <DeferredSection name="Open source">
        <OpenSource />
      </DeferredSection>
      <DeferredSection name="Developer tools">
        <DeveloperTools />
      </DeferredSection>
      <DeferredSection name="Skills">
        <Skills />
      </DeferredSection>
      <DeferredSection name="About">
        <About />
      </DeferredSection>
      <DeferredSection name="Services">
        <Services />
      </DeferredSection>
      <DeferredSection name="Contact">
        <Contact />
      </DeferredSection>
    </>
  );
};

export default Home;
