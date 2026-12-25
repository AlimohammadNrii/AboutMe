import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Icon from '@/components/Icon';
import Reveal from '@/components/Reveal';
import { getContent, getProjectBySlug, listProjects } from '@/lib/db';
import { projectHref } from '@/components/ProjectCard';

export const dynamic = 'force-dynamic';

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();
  return {
    title: project.title,
    description: project.description || project.concept,
    openGraph: {
      title: project.title,
      description: project.description || project.concept,
      images: project.cover_image ? [{ url: project.cover_image }] : undefined,
    },
  };
}

export default async function ProjectDetailPage({ params }: Params) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  const [content, projects] = await Promise.all([getContent(), listProjects()]);
  const { projectsSection, contact } = content;

  const specRows = [...project.specs];
  const hasLabel = (label: string) => specRows.some((spec) => spec.label === label);
  if (project.location && !hasLabel('موقعیت')) specRows.unshift({ label: 'موقعیت', value: project.location });
  if (project.status && !hasLabel('وضعیت اجرا')) specRows.push({ label: 'وضعیت اجرا', value: project.status });
  if (project.area && !hasLabel('زیربنا')) specRows.push({ label: 'زیربنا', value: project.area });
  if (project.year && !hasLabel('سال') && !hasLabel('سال ساخت')) specRows.push({ label: 'سال', value: project.year });

  const gallery = project.gallery.length ? project.gallery : project.cover_image ? [project.cover_image] : [];
  const nextProject = projects.find((item) => item.id !== project.id);

  return (
    <article>
      <header className="project-cover">
        <Image
          src={project.cover_image || '/images/project-complex.png'}
          alt={project.title}
          fill
          priority
          sizes="100vw"
        />
        <div className="project-cover__content">
          <div className="container">
            <nav className="project-cover__crumbs" aria-label="مسیر صفحه">
              <Link href="/">صفحه اصلی</Link>
              <span>/</span>
              <Link href="/projects">پروژه‌ها</Link>
            </nav>
            <h1 className="project-cover__title">{project.title}</h1>
            <div className="project-cover__meta">
              {project.category ? <span>{project.category}</span> : null}
              {project.location ? <span>{project.location}</span> : null}
              {project.status ? <span>{project.status}</span> : null}
            </div>
          </div>
        </div>
      </header>

      <section className="section">
        <div className="container project-body">
          <div>
            {project.description ? (
              <Reveal className="project-section">
                <h2 className="project-section__title">معرفی پروژه</h2>
                <p className="project-section__text">{project.description}</p>
              </Reveal>
            ) : null}

            {project.concept ? (
              <Reveal className="project-section" delay={80}>
                <h2 className="project-section__title">مفهوم معماری</h2>
                <p className="project-section__text">{project.concept}</p>
              </Reveal>
            ) : null}

            {gallery.length > 0 ? (
              <div className="project-gallery">
                {gallery.map((image, index) => (
                  <Reveal as="figure" key={`${image}-${index}`} className="project-gallery__item" delay={(index % 2) * 90}>
                    <Image
                      src={image}
                      alt={`${project.title} — تصویر ${index + 1}`}
                      fill
                      sizes="(max-width: 720px) 100vw, 60vw"
                    />
                  </Reveal>
                ))}
              </div>
            ) : null}
          </div>

          <aside className="project-aside">
            <h2 className="project-aside__title">مشخصات پروژه</h2>
            {specRows.length > 0 ? (
              <dl className="project-specs">
                {specRows.map((spec, index) => (
                  <div className="project-spec" key={`${spec.label}-${index}`}>
                    <dt>{spec.label}</dt>
                    <dd>{spec.value}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="section-text">مشخصات این پروژه به‌زودی تکمیل می‌شود.</p>
            )}

            <div className="project-aside__cta">
              <Link className="btn btn--dark" href="/contact">
                درخواست مشاوره برای پروژه مشابه
                <Icon name="arrowLeft" size={17} />
              </Link>
            </div>
          </aside>
        </div>
      </section>

      {nextProject ? (
        <section className="section section--beige">
          <div className="container">
            <div className="section-head">
              <div className="section-head__main">
                <p className="eyebrow">پروژه بعدی</p>
                <h2 className="section-title">
                  <Link href={projectHref(nextProject.slug)}>{nextProject.title}</Link>
                </h2>
              </div>
              <div className="section-head__aside">
                <Link href={projectHref(nextProject.slug)} className="btn btn--outline">
                  {projectsSection.detailsLabel}
                  <Icon name="arrowLeft" size={17} />
                </Link>
              </div>
            </div>
            <p className="section-text">{contact.text}</p>
          </div>
        </section>
      ) : null}
    </article>
  );
}
