import type { Metadata } from 'next';
import ContactSection from '@/components/ContactSection';
import { getContent } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const content = await getContent();
  return {
    title: 'تماس با ما',
    description: content.contact.text,
  };
}

export default async function ContactPage() {
  const content = await getContent();

  return <ContactSection content={content} headingLevel={1} />;
}
