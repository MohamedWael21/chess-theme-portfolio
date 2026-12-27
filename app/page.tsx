import AboutEducation from "@/components/sections/AboutEducation";
import Contact from "@/components/sections/Contact";
import Hero from "@/components/sections/Hero";
import Projects from "@/components/sections/Projects";
import Skills from "@/components/sections/Skills";
import KeyboardScrollSnap from "@/components/ui/KeyboardScrollSnap";
import Navigation from "@/components/ui/Navigation";
import ScrollProgress from "@/components/ui/ScrollProgress";
import { content } from "@/data/content";

export default function HomePage() {
  return (
    <>
      <a className="skip-link" href="#main-content">
        {content.accessibility.skipToContent}
      </a>
      <Navigation />
      <KeyboardScrollSnap />
      <main id="main-content">
        <Hero />
        <Projects />
        <AboutEducation />
        <Skills />
        <Contact />
      </main>
      <ScrollProgress />
    </>
  );
}
