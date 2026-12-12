import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import type { Neighborhood, Project } from '../lib/types'
import Hero from '../components/home/Hero'
import Manifesto from '../components/home/Manifesto'
import CategoryCards from '../components/home/CategoryCards'
import FeaturedProjects from '../components/home/FeaturedProjects'
import LatestProjects from '../components/home/LatestProjects'
import NeighborhoodsSection from '../components/home/NeighborhoodsSection'
import GallerySection from '../components/home/GallerySection'
import AboutTeaser from '../components/home/AboutTeaser'
import ServicesSection from '../components/home/ServicesSection'
import ContactSection from '../components/home/ContactSection'

export default function Home() {
  const [projects, setProjects] = useState<Project[]>([])
  const [neighborhoods, setNeighborhoods] = useState<Neighborhood[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    Promise.all([api.projects(), api.neighborhoods()])
      .then(([projectList, hoodList]) => {
        if (!active) return
        setProjects(projectList)
        setNeighborhoods(hoodList)
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const featured = projects.find((project) => project.featured) ?? projects[0]
  const latest = [...projects].reverse()

  return (
    <>
      <Hero project={featured} />
      <Manifesto />

      {/* dark → warm ivory transition */}
      <div
        className="h-16 bg-gradient-to-b from-obsidian via-[#4a372b] to-cream md:h-24"
        aria-hidden="true"
      />

      <CategoryCards />
      <FeaturedProjects projects={projects} loading={loading} />
      <LatestProjects projects={latest} />
      <NeighborhoodsSection neighborhoods={neighborhoods} loading={loading} />
      <GallerySection />
      <AboutTeaser />
      <ServicesSection />

      {/* warm ivory → dark closing */}
      <div
        className="h-16 bg-gradient-to-b from-cream via-[#4a372b] to-obsidian md:h-24"
        aria-hidden="true"
      />

      <ContactSection neighborhoods={neighborhoods} />
    </>
  )
}
