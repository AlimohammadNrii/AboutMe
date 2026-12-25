import type { Metadata } from 'next';
import Icon from '@/components/Icon';
import Reveal from '@/components/Reveal';
import CtaBand from '@/components/CtaBand';
import { serviceIcon } from '@/components/ServicesGrid';
import { getContent, listServices } from '@/lib/db';
import { faNumber } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const content = await getContent();
  return {
    title: 'خدمات',
    description: content.servicesSection.text,
  };
}

export default async function ServicesPage() {
  const [content, services] = await Promise.all([getContent(), listServices()]);
  const { servicesSection, contact } = content;

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">{servicesSection.eyebrow}</p>
          <h1 className="page-hero__title">{servicesSection.title}</h1>
          <p className="page-hero__text">{servicesSection.text}</p>
        </div>
      </section>

      <section className="section section--flush-top">
        <div className="container">
          {services.map((service, index) => (
            <Reveal as="article" key={service.id} className="service-row" delay={(index % 3) * 80}>
              <span className="service-row__num">{faNumber(index + 1, 2)}</span>
              <div className="service-row__title-wrap">
                <Icon
                  name={serviceIcon(service.icon, index)}
                  size={48}
                  strokeWidth={1.3}
                  className="service-row__icon"
                />
                <h2 className="service-row__title">{service.title}</h2>
              </div>
              <p className="service-row__desc">{service.description}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <CtaBand title={contact.title} text={contact.text} ctaLabel={contact.submitLabel} />
    </>
  );
}
