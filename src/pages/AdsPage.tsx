const ads = [
  { id: 1, title: 'آگهی آپارتمان ۸۰ متری', status: 'در انتظار انتشار' },
  { id: 2, title: 'فروش خودرو مدل ۱۴۰۲', status: 'در انتظار انتشار' },
  { id: 3, title: 'اجاره آپارتمان دوخوابه', status: 'در انتظار انتشار' },
]

export function AdsPage() {
  return (
    <section className="mx-auto max-w-5xl p-4 md:p-8">
      <h1 className="mb-5 text-xl font-bold text-text">آخرین آگهی های در انتظار انتشار</h1>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {ads.map((ad) => (
          <article key={ad.id} className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
            <div className="mb-4 h-28 rounded-xl bg-surface-muted" />
            <h2 className="font-medium text-text">{ad.title}</h2>
            <p className="mt-2 text-sm text-text-secondary">{ad.status}</p>
          </article>
        ))}
      </div>
    </section>
  )
}