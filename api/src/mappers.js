export function mapProject(row) {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    subtitle: row.subtitle,
    description: row.description,
    concept: row.concept,
    location: row.location,
    neighborhood: row.neighborhood,
    area: row.area === null ? null : Number(row.area),
    price: row.price === null ? null : Number(row.price),
    year: row.year,
    category: row.category,
    propertyType: row.property_type,
    bedrooms: row.bedrooms,
    bathrooms: row.bathrooms,
    mainImage: row.main_image,
    gallery: row.gallery ?? [],
    features: row.features ?? [],
    specs: row.specs ?? {},
    status: row.status,
    featured: row.featured,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
  }
}

export function mapNeighborhood(row) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    nameEn: row.name_en,
    tagline: row.tagline,
    description: row.description,
    atmosphere: row.atmosphere,
    coverImage: row.cover_image,
    highlights: row.highlights ?? [],
    sortOrder: row.sort_order,
  }
}

export function mapRequest(row) {
  return {
    id: row.id,
    fullName: row.full_name,
    phone: row.phone,
    email: row.email,
    neighborhood: row.neighborhood,
    project: row.project,
    message: row.message,
    status: row.status,
    createdAt: row.created_at,
  }
}
