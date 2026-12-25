import type { Metadata } from 'next';
import SectionHead from '@/components/SectionHead';
import FeaturedProject from '@/components/FeaturedProject';
import ProjectCard from '@/components/ProjectCard';
import { getContent, listProjects } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const content = await getContent();
  return {
    title: 'پروژه‌ها',
    description: content.projectsSection.text,
  };
}

export default async function ProjectsPage() {
  const [content, projects] = await Promise.all([getContent(), listProjects()]);
  const { projectsSection } = content;
  const featured = projects.find((project) => project.featured) ?? projects[0];
  const others = projects.filter((project) => project.id !== featured?.id);

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">{projectsSection.eyebrow}</p>
          <h1 className="page-hero__title">{projectsSection.title}</h1>
          <p className="page-hero__text">{projectsSection.text}</p>
        </div>
      </section>

      <section className="section section--flush-top">
        <div className="container">
          {featured ? (
            <FeaturedProject
              project={featured}
              featuredLabel={projectsSection.featuredLabel}
              detailsLabel={projectsSection.detailsLabel}
            />
          ) : null}

          {others.length > 0 ? (
            <div className="projects-page-grid">
              {others.map((project, index) => (
                <ProjectCard key={project.id} project={project} delay={(index % 3) * 90} />
              ))}
            </div>
          ) : null}

          {projects.length === 0 ? (
            <SectionHead title="به‌زودی" text="پروژه‌های مجموعه به‌زودی در این بخش معرفی می‌شوند." />
          ) : null}
        </div>
      </section>
    </>
  );
}
