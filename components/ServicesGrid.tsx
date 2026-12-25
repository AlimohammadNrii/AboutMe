import Icon, { type IconName } from './Icon';
import Reveal from './Reveal';
import { faNumber } from '@/lib/utils';
import type { Service } from '@/lib/types';

const SERVICE_ICONS: IconName[] = ['design', 'tower', 'building', 'manage'];

export function serviceIcon(icon: string, index: number): IconName {
  if ((SERVICE_ICONS as string[]).includes(icon)) return icon as IconName;
  return SERVICE_ICONS[index % SERVICE_ICONS.length];
}

export default function ServicesGrid({ services }: { services: Service[] }) {
  return (
    <div className="services-grid">
      {services.map((service, index) => (
        <Reveal as="article" key={service.id} className="service-card" delay={(index % 4) * 90}>
          <div className="service-card__top">
            <Icon name={serviceIcon(service.icon, index)} size={46} strokeWidth={1.3} className="service-card__icon" />
            <span className="service-card__num">{faNumber(index + 1, 2)}</span>
          </div>
          <h3 className="service-card__title">{service.title}</h3>
          <p className="service-card__desc">{service.description}</p>
        </Reveal>
      ))}
    </div>
  );
}
