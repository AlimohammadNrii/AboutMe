import Link from 'next/link';
import Logo from './Logo';
import { NAV_ITEMS } from '@/lib/nav';
import { safeExternalHref, telHref } from '@/lib/utils';
import type { Service, SiteContent } from '@/lib/types';

export default function Footer({
  content,
  services,
}: {
  content: SiteContent;
  services: Service[];
}) {
  const { brand, footer, contact } = content;
  const year = new Intl.DateTimeFormat('fa-IR', { year: 'numeric' }).format(new Date());

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="site-footer__top">
          <div className="site-footer__brand">
            <Logo name={brand.name} latinName={brand.latinName} light />
            <p>{footer.about}</p>
          </div>

          <div>
            <h3 className="site-footer__title">دسترسی سریع</h3>
            <ul className="site-footer__links">
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="site-footer__title">خدمات</h3>
            <ul className="site-footer__links">
              {services.slice(0, 5).map((service) => (
                <li key={service.id}>
                  <Link href="/services">{service.title}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="site-footer__title">اطلاعات تماس</h3>
            <div className="site-footer__contact">
              <a href={telHref(contact.phone)}>{contact.phone}</a>
              <a href={`mailto:${contact.email}`}>{contact.email}</a>
              <span>{contact.address}</span>
              <span>{contact.hours}</span>
            </div>
          </div>
        </div>

        <div className="site-footer__bottom">
          <p>{footer.copyright || `© ${year} ${brand.name}`}</p>
          <div className="site-footer__socials">
            {footer.socials.map((social) => (
              <a
                key={social.label}
                href={safeExternalHref(social.href)}
                target="_blank"
                rel="noopener noreferrer"
              >
                {social.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
