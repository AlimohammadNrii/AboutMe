export type Project = {
  id: number
  slug: string
  title: string
  subtitle: string | null
  description: string | null
  concept: string | null
  location: string | null
  neighborhood: string | null
  area: number | null
  price: number | null
  year: number | null
  category: string | null
  propertyType: string | null
  bedrooms: number | null
  bathrooms: number | null
  mainImage: string | null
  gallery: string[]
  features: string[]
  specs: Record<string, string>
  status: 'published' | 'draft'
  featured: boolean
  sortOrder: number
  createdAt?: string
}

export type Neighborhood = {
  id: number
  slug: string
  name: string
  nameEn: string | null
  tagline: string | null
  description: string | null
  atmosphere: string | null
  coverImage: string | null
  highlights: string[]
  sortOrder: number
  projectCount?: number
}

export type ConsultationRequest = {
  id: number
  fullName: string
  phone: string
  email: string | null
  neighborhood: string | null
  project: string | null
  message: string | null
  status: 'new' | 'contacted' | 'archived'
  createdAt: string
}

export type ConsultationPayload = {
  fullName: string
  phone: string
  email?: string
  neighborhood?: string
  project?: string
  message?: string
}
