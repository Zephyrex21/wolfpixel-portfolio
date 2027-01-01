import { lazy, Suspense } from "react";
import Hero from "../components/Home/Hero";
import Projects from "../components/Home/Projects";
import type { Theme } from "../utils/constants";
import { flagshipProjects, moreProjects } from "../data/projects";

// Below-the-fold sections are code-split — Hero and Projects (the
// first thing anyone sees) load eagerly; everything the person only
// reaches by scrolling loads in parallel right after, cutting initial
// JS parse/execute time without the person ever noticing a loading
// state in practice.
const MoreProjects = lazy(() => import("../components/Home/MoreProjects"));
const OpenSource = lazy(() => import("../components/Home/OpenSource"));
const DeveloperTools = lazy(() => import("../components/Home/DeveloperTools"));
const Skills = lazy(() => import("../components/Home/Skills"));
const About = lazy(() => import("../components/Home/About"));
const Services = lazy(() => import("../components/Home/Services"));
const Contact = lazy(() => import("../components/Home/Contact"));

// Minimal-height placeholder — prevents a jarring layout jump while a
// chunk loads, without needing to hand-tune a skeleton per section.
const SectionFallback = () => <div className="min-h-[50vh]" />;

const Home: React.FC<{ theme: Theme }> = ({ theme }) => {
  return (
    <>
      <Hero />
      <Projects projects={flagshipProjects} theme={theme} />
      <Suspense fallback={<SectionFallback />}>
        <MoreProjects projects={moreProjects} />
      </Suspense>
      <Suspense fallback={<SectionFallback />}>
        <OpenSource />
      </Suspense>
      <Suspense fallback={<SectionFallback />}>
        <DeveloperTools />
      </Suspense>
      <Suspense fallback={<SectionFallback />}>
        <Skills />
      </Suspense>
      <Suspense fallback={<SectionFallback />}>
        <About />
      </Suspense>
      <Suspense fallback={<SectionFallback />}>
        <Services />
      </Suspense>
      <Suspense fallback={<SectionFallback />}>
        <Contact />
      </Suspense>
    </>
  );
};

export default Home;
