import Image from 'next/image';
import Link from 'next/link';
import Reveal from './Reveal';
import type { Project } from '@/lib/types';

export function projectHref(slug: string): string {
  return `/projects/${encodeURIComponent(slug)}`;
}

export default function ProjectCard({ project, delay = 0 }: { project: Project; delay?: number }) {
  const href = projectHref(project.slug);

  return (
    <Reveal as="article" className="project-card" delay={delay}>
      <Link href={href} className="project-card__media" aria-label={project.title}>
        <Image
          src={project.cover_image || '/images/project-complex.png'}
          alt={project.title}
          fill
          sizes="(max-width: 720px) 100vw, (max-width: 1100px) 50vw, 33vw"
        />
        {project.category ? <span className="project-card__tag">{project.category}</span> : null}
      </Link>
      <div className="project-card__body">
        <div className="project-card__meta">
          <span>{project.status}</span>
          {project.year ? <span>{project.year}</span> : null}
        </div>
        <h3 className="project-card__title">
          <Link href={href}>{project.title}</Link>
        </h3>
        {project.location ? <p className="project-card__location">{project.location}</p> : null}
      </div>
    </Reveal>
  );
}
