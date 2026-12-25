export interface LinkItem {
  label: string;
  href: string;
}

export interface StatItem {
  value: string;
  label: string;
}

export interface GalleryItem {
  image: string;
  caption: string;
  category: string;
  size: 'normal' | 'tall' | 'wide';
}

export interface WhyItem {
  title: string;
  description: string;
}

export interface SiteContent {
  brand: {
    name: string;
    latinName: string;
    tagline: string;
  };
  hero: {
    headline: string;
    subtitle: string;
    description: string;
    primaryCta: LinkItem;
    secondaryCta: LinkItem;
    image: string;
    cardTitle: string;
    cardText: string;
    cardCta: LinkItem;
  };
  stats: {
    note: string;
    items: StatItem[];
  };
  projectsSection: {
    eyebrow: string;
    title: string;
    text: string;
    featuredLabel: string;
    detailsLabel: string;
    allLabel: string;
  };
  servicesSection: {
    eyebrow: string;
    title: string;
    text: string;
  };
  about: {
    eyebrow: string;
    title: string;
    paragraphs: string[];
    buttonLabel: string;
    buttonHref: string;
    image: string;
    imageCaption: string;
  };
  gallery: {
    eyebrow: string;
    title: string;
    text: string;
    items: GalleryItem[];
  };
  why: {
    eyebrow: string;
    title: string;
    text: string;
    items: WhyItem[];
  };
  contact: {
    eyebrow: string;
    title: string;
    text: string;
    phoneLabel: string;
    phone: string;
    emailLabel: string;
    email: string;
    addressLabel: string;
    address: string;
    hoursLabel: string;
    hours: string;
    formNote: string;
    submitLabel: string;
  };
  footer: {
    about: string;
    copyright: string;
    socials: LinkItem[];
  };
  seo: {
    title: string;
    description: string;
  };
}

export type ContentKey = keyof SiteContent;

export interface ProjectSpec {
  label: string;
  value: string;
}

export interface Project {
  id: number;
  slug: string;
  title: string;
  category: string;
  location: string;
  status: string;
  year: string;
  area: string;
  description: string;
  concept: string;
  cover_image: string;
  gallery: string[];
  specs: ProjectSpec[];
  featured: boolean;
  published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Service {
  id: number;
  title: string;
  description: string;
  icon: string;
  sort_order: number;
}

export interface NewsItem {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  cover_image: string;
  published_at: string | null;
  created_at: string;
}

export interface ContactMessage {
  id: number;
  name: string;
  phone: string;
  subject: string;
  body: string;
  read: boolean;
  created_at: string;
}
