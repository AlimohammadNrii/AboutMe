import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import type { Neighborhood, Project } from '../lib/types'
import Hero from '../components/home/Hero'
import Manifesto from '../components/home/Manifesto'
import ProjectsShowcase from '../components/home/ProjectsShowcase'
import NeighborhoodsSection from '../components/home/NeighborhoodsSection'
import AboutTeaser from '../components/home/AboutTeaser'
import ServicesList from '../components/home/ServicesList'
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

  return (
    <>
      <Hero project={featured} />
      <Manifesto />
      <ProjectsShowcase projects={projects} loading={loading} />
      <NeighborhoodsSection neighborhoods={neighborhoods} loading={loading} />
      <AboutTeaser />
      <ServicesList />
      <ContactSection neighborhoods={neighborhoods} />
    </>
  )
}
