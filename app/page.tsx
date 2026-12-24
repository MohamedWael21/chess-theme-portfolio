import fs from "node:fs";
import path from "node:path";
import About from "@/components/sections/About";
import Contact from "@/components/sections/Contact";
import Education from "@/components/sections/Education";
import FeaturedProjects from "@/components/sections/FeaturedProjects";
import Hero from "@/components/sections/Hero";
import MoreProjects from "@/components/sections/MoreProjects";
import Skills from "@/components/sections/Skills";
import KeyboardScrollSnap from "@/components/ui/KeyboardScrollSnap";
import Navigation from "@/components/ui/Navigation";
import ScrollProgress from "@/components/ui/ScrollProgress";
import { content } from "@/data/content";

const imageExtensions = [".png", ".jpg", ".jpeg", ".webp", ".avif"] as const;

function resolveProjectImages(): Record<string, string> {
  const projectsDir = path.join(process.cwd(), "public", "projects");
  const resolved: Record<string, string> = {};

  if (!fs.existsSync(projectsDir)) return resolved;

  for (const move of content.featuredProjects.moves) {
    for (const ext of imageExtensions) {
      const filename = `${move.slug}${ext}`;
      if (fs.existsSync(path.join(projectsDir, filename))) {
        resolved[move.slug] = `/projects/${filename}`;
        break;
      }
    }
  }

  return resolved;
}

export default function HomePage() {
  const availableImages = resolveProjectImages();

  return (
    <>
      <a className="skip-link" href="#main-content">
        {content.accessibility.skipToContent}
      </a>
      <Navigation />
      <KeyboardScrollSnap />
      <main id="main-content">
        <Hero />
        <About />
        <FeaturedProjects availableImages={availableImages} />
        <MoreProjects />
        <Skills />
        <Education />
        <Contact />
      </main>
      <ScrollProgress />
    </>
  );
}
