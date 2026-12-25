import Link from 'next/link';
import HomeHero from '@/components/HomeHero';
import SectionHead from '@/components/SectionHead';
import FeaturedProject from '@/components/FeaturedProject';
import ProjectCard from '@/components/ProjectCard';
import ServicesGrid from '@/components/ServicesGrid';
import AboutSection from '@/components/AboutSection';
import GalleryGrid from '@/components/GalleryGrid';
import WhySection from '@/components/WhySection';
import ContactSection from '@/components/ContactSection';
import Icon from '@/components/Icon';
import { getContent, listProjects, listServices } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [content, projects, services] = await Promise.all([getContent(), listProjects(), listServices()]);

  const featured = projects.find((project) => project.featured) ?? projects[0];
  const others = projects.filter((project) => project.id !== featured?.id).slice(0, 3);
  const { projectsSection, servicesSection, gallery, why, brand, seo } = content;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: brand.name,
    description: seo.description,
    url: process.env.NEXT_PUBLIC_SITE_URL || undefined,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <HomeHero content={content} />

      {/* Featured projects */}
      <section className="section" aria-labelledby="projects-title">
        <div className="container">
          <SectionHead
            id="projects-title"
            eyebrow={projectsSection.eyebrow}
            title={projectsSection.title}
            text={projectsSection.text}
            aside={
              <Link className="link-arrow" href="/projects">
                {projectsSection.allLabel}
                <Icon name="arrowLeft" size={16} />
              </Link>
            }
          />

          {featured ? (
            <FeaturedProject
              project={featured}
              featuredLabel={projectsSection.featuredLabel}
              detailsLabel={projectsSection.detailsLabel}
            />
          ) : null}

          {others.length > 0 ? (
            <div className="projects-grid">
              {others.map((project, index) => (
                <ProjectCard key={project.id} project={project} delay={index * 90} />
              ))}
            </div>
          ) : null}
        </div>
      </section>

      {/* Services */}
      <section className="section section--white" aria-labelledby="services-title">
        <div className="container">
          <SectionHead
            id="services-title"
            eyebrow={servicesSection.eyebrow}
            title={servicesSection.title}
            text={servicesSection.text}
          />
          <ServicesGrid services={services} />
        </div>
      </section>

      {/* About */}
      <AboutSection content={content} />

      {/* Gallery */}
      <section className="section section--flush-top" aria-labelledby="gallery-title">
        <div className="container">
          <SectionHead id="gallery-title" eyebrow={gallery.eyebrow} title={gallery.title} text={gallery.text} />
          <GalleryGrid items={gallery.items} />
        </div>
      </section>

      {/* Why us */}
      <section className="section section--beige" aria-labelledby="why-title">
        <div className="container">
          <SectionHead id="why-title" eyebrow={why.eyebrow} title={why.title} text={why.text} />
          <WhySection items={why.items} />
        </div>
      </section>

      {/* Contact */}
      <ContactSection content={content} />
    </>
  );
}
