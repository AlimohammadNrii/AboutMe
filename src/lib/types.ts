export type Role = 'SUPER_ADMIN' | 'ADMIN' | 'DESIGNER' | 'PROJECT_MANAGER' | 'CUSTOMER';

export type UserProfile = {
  phone?: string | null;
  company?: string | null;
  city?: string | null;
  country?: string | null;
  bio?: string | null;
};

export type User = {
  id: string;
  email: string;
  name: string;
  role: Role;
  avatarUrl?: string | null;
  profile?: UserProfile | null;
};

export type Door = {
  id: string;
  edge: number;
  offset: number;
  width: number;
  height: number;
  swing?: 'in' | 'out';
};

export type WindowOpening = {
  id: string;
  edge: number;
  offset: number;
  width: number;
  height: number;
  sill: number;
};

export type Lighting = {
  daylight: number;
  warmth: number;
  night: boolean;
  lamps: boolean;
  /** Optional render controls — absent values fall back to studio defaults. */
  exposure?: number;
  sunAzimuth?: number;
  lampIntensity?: number;
};

export type Room = {
  id: string;
  projectId?: string;
  name: string;
  type: string;
  shape: string;
  width: number;
  depth: number;
  height: number;
  wallThickness: number;
  points: [number, number][];
  doors: Door[];
  windows: WindowOpening[];
  floorMaterial: string;
  wallMaterial: string;
  ceilingColor: string;
  wallColor: string;
  lighting: Lighting;
  ox: number;
  oz: number;
  order?: number;
};

export type Placement = {
  id: string;
  roomId: string;
  productId: string;
  kind: string;
  label?: string | null;
  x: number;
  y: number;
  z: number;
  rotation: number;
  scale: number;
  width: number;
  height: number;
  depth: number;
  color?: string | null;
  material?: string | null;
  config: Record<string, unknown>;
};

export type Project = {
  id: string;
  userId: string;
  name: string;
  propertyType: string;
  totalArea: number;
  floors: number;
  unit: string;
  style: string;
  country?: string | null;
  city?: string | null;
  description?: string | null;
  status: string;
  cover?: string | null;
  shareToken?: string | null;
  shareEnabled: boolean;
  designerId?: string | null;
  notes?: string | null;
  planImage?: string | null;
  planScale?: number;
  planX?: number;
  planZ?: number;
  planOpacity?: number;
  createdAt: string;
  updatedAt: string;
  rooms: Room[];
  placements: Placement[];
  versions?: { id: string; name: string; createdAt: string }[];
  user?: { id: string; name: string; email: string };
  _count?: { rooms: number; placements: number };
};

export type Product = {
  id: string;
  name: string;
  nameFa: string;
  category: string;
  subcategory: string;
  brand: string;
  brandFa: string;
  description: string;
  descriptionFa: string;
  price: number;
  currency: string;
  width: number;
  height: number;
  depth: number;
  material: string;
  materialFa: string;
  colors: string;
  style: string;
  code: string;
  availability: string;
  procedural: string;
  tags: string;
  featured: boolean;
  active?: boolean;
};

export type MaterialDto = {
  id: string;
  name: string;
  nameFa: string;
  category: string;
  kind: string;
  color: string;
  secondary?: string | null;
  texture: string;
  roughness: number;
  metalness: number;
  pricePerSqm: number;
  style: string;
};

export type PortfolioProject = {
  id: string;
  slug: string;
  title: string;
  titleFa: string;
  subtitle: string;
  subtitleFa: string;
  category: string;
  style: string;
  propertyType: string;
  area: number;
  location: string;
  locationFa: string;
  year: number;
  description: string;
  descriptionFa: string;
  images: string;
  materials: string;
  furniture: string;
  roomDimensions: string;
  featured: boolean;
};

export type TestimonialDto = {
  id: string;
  name: string;
  nameFa: string;
  role: string;
  roleFa: string;
  quote: string;
  quoteFa: string;
  rating: number;
};

export type FaqDto = {
  id: string;
  question: string;
  questionFa: string;
  answer: string;
  answerFa: string;
};

export type BlogPostDto = {
  id: string;
  slug: string;
  title: string;
  titleFa: string;
  excerpt: string;
  excerptFa: string;
  body: string;
  bodyFa: string;
  publishedAt: string;
};

export type PackageDto = {
  id: string;
  name: string;
  nameFa: string;
  price: number | null;
  currency: string;
  billing: string;
  features: string;
  featuresFa: string;
  popular: boolean;
};

export type ConsultationDto = {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  service: string;
  preferredDate: string;
  preferredTime: string;
  message?: string | null;
  status: string;
  assignedTo?: string | null;
  images?: string[] | string;
  createdAt: string;
};

export type OrderDto = {
  id: string;
  status: string;
  total: number;
  createdAt: string;
  items: { id: string; name: string; price: number; qty: number; productId: string }[];
  user?: { name: string; email: string };
};
