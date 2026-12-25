import Image from 'next/image';
import Link from 'next/link';
import Icon from './Icon';
import Reveal from './Reveal';
import { projectHref } from './ProjectCard';
import type { Project } from '@/lib/types';

export default function FeaturedProject({
  project,
  featuredLabel,
  detailsLabel,
}: {
  project: Project;
  featuredLabel: string;
  detailsLabel: string;
}) {
  const href = projectHref(project.slug);

  return (
    <Reveal as="article" className="featured">
      <Link href={href} className="featured__media" aria-label={project.title}>
        <Image
          src={project.cover_image || '/images/tower-beht-niatoos.png'}
          alt={project.title}
          fill
          sizes="(max-width: 1100px) 100vw, 55vw"
        />
        {featuredLabel ? <span className="featured__badge">{featuredLabel}</span> : null}
      </Link>

      <div className="featured__body">
        <div>
          <div className="featured__meta">
            {project.category ? <span>{project.category}</span> : null}
            {project.location ? <span>{project.location}</span> : null}
            {project.year ? <span>{project.year}</span> : null}
          </div>
          <h3 className="featured__title">
            <Link href={href}>{project.title}</Link>
          </h3>
          {project.description ? <p className="featured__desc">{project.description}</p> : null}
        </div>

        <div className="featured__foot">
          {project.status ? <span className="featured__status">{project.status}</span> : <span />}
          <Link href={href} className="btn btn--outline">
            {detailsLabel || 'جزئیات پروژه'}
            <Icon name="arrowLeft" size={17} />
          </Link>
        </div>
      </div>
    </Reveal>
  );
}
