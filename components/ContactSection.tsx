import Icon from './Icon';
import Reveal from './Reveal';
import ContactForm from './ContactForm';
import type { SiteContent } from '@/lib/types';
import { telHref } from '@/lib/utils';

export default function ContactSection({
  content,
  headingLevel = 2,
}: {
  content: SiteContent;
  headingLevel?: 1 | 2;
}) {
  const { contact } = content;
  const Heading = headingLevel === 1 ? 'h1' : 'h2';

  return (
    <section className="section section--white" id="contact" aria-labelledby="contact-title">
      <div className="container contact-grid">
        <div className="contact-copy">
          <Reveal>
            {contact.eyebrow ? <p className="eyebrow">{contact.eyebrow}</p> : null}
            <Heading className="section-title" id="contact-title">
              {contact.title}
            </Heading>
            <p>{contact.text}</p>
          </Reveal>

          <Reveal className="contact-info" delay={140}>
            <div className="contact-info__row">
              <span className="contact-info__icon">
                <Icon name="phone" size={19} />
              </span>
              <div>
                <div className="contact-info__label">{contact.phoneLabel}</div>
                <div className="contact-info__value">
                  <a href={telHref(contact.phone)}>{contact.phone}</a>
                </div>
              </div>
            </div>

            <div className="contact-info__row">
              <span className="contact-info__icon">
                <Icon name="mail" size={19} />
              </span>
              <div>
                <div className="contact-info__label">{contact.emailLabel}</div>
                <div className="contact-info__value">
                  <a href={`mailto:${contact.email}`}>{contact.email}</a>
                </div>
              </div>
            </div>

            <div className="contact-info__row">
              <span className="contact-info__icon">
                <Icon name="pin" size={19} />
              </span>
              <div>
                <div className="contact-info__label">{contact.addressLabel}</div>
                <div className="contact-info__value">{contact.address}</div>
              </div>
            </div>

            <div className="contact-info__row">
              <span className="contact-info__icon">
                <Icon name="clock" size={19} />
              </span>
              <div>
                <div className="contact-info__label">{contact.hoursLabel}</div>
                <div className="contact-info__value">{contact.hours}</div>
              </div>
            </div>
          </Reveal>
        </div>

        <Reveal variant="right" delay={120}>
          <ContactForm submitLabel={contact.submitLabel} note={contact.formNote} />
        </Reveal>
      </div>
    </section>
  );
}
