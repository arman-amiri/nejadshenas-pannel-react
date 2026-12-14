interface SectionPageProps {
  title: string
}

export function SectionPage({ title }: SectionPageProps) {
  return (
    <section className="mx-auto max-w-5xl p-4 md:p-8">
      <h1 className="text-xl font-bold text-text">{title}</h1>
    </section>
  )
}