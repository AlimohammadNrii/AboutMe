import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import type { Neighborhood } from '../lib/types'
import PageHeader from '../components/ui/PageHeader'
import ContactSection from '../components/home/ContactSection'

export default function Contact() {
  const [neighborhoods, setNeighborhoods] = useState<Neighborhood[]>([])

  useEffect(() => {
    let active = true
    api
      .neighborhoods()
      .then((list) => active && setNeighborhoods(list))
      .catch(() => undefined)
    return () => {
      active = false
    }
  }, [])

  return (
    <>
      <PageHeader
        label="Contact"
        title="تماس با ما"
        description="برای مشاوره، بازدید خصوصی یا گفت‌وگو دربارهٔ پروژه‌های در دست اجرا، فرم زیر را تکمیل کنید."
      />
      <ContactSection neighborhoods={neighborhoods} />
    </>
  )
}
