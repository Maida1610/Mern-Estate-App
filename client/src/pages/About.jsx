export const About = () => (
  <div className="mx-auto max-w-3xl px-4 py-14">
    <h1 className="text-3xl font-extrabold">About EstateHub</h1>
    <p className="mt-4 leading-relaxed text-muted">
      EstateHub helps people in Lahore find homes, apartments and plots for rent or sale, and lets owners list a
      property in a few minutes and talk to interested people directly.
    </p>
    <div className="mt-8 grid gap-4 sm:grid-cols-3">
      {[["Search easily", "Filter by type, offers, parking, furnishing and price."], ["Post in minutes", "Add photos, price and details, then publish."], ["Contact directly", "Message the owner without a middleman."]].map(([t, d]) => (
        <div key={t} className="card p-5"><h2 className="font-bold text-brand">{t}</h2><p className="mt-1 text-sm text-muted">{d}</p></div>
      ))}
    </div>
  </div>
);
