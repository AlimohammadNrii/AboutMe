import type { Metadata } from 'next';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { getContent, listServices } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const content = await getContent();
  return {
    title: {
      default: content.seo.title,
      template: `%s | ${content.brand.name}`,
    },
    description: content.seo.description,
    openGraph: {
      type: 'website',
      locale: 'fa_IR',
      siteName: content.brand.name,
      title: content.seo.title,
      description: content.seo.description,
    },
  };
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [content, services] = await Promise.all([getContent(), listServices()]);

  return (
    <>
      <Header
        brandName={content.brand.name}
        latinName={content.brand.latinName}
        phone={content.contact.phone}
        email={content.contact.email}
      />
      <main>{children}</main>
      <Footer content={content} services={services} />
    </>
  );
}
