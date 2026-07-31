import { Link } from 'react-router-dom'
import ProductCard from './ProductCard'

export default function ProductGridSection({ title, subtitle, products, seeAllLink }) {
  if (!products || products.length === 0) return null

  return (
    <section className="py-12 px-4 md:px-10 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tighter uppercase leading-none">
            {title}
          </h2>
          {subtitle && (
            <p className="text-slate-500 text-sm font-bold uppercase tracking-widest mt-2">{subtitle}</p>
          )}
        </div>
        {seeAllLink && (
          <Link to={seeAllLink} className="text-green-600 text-sm font-bold hover:underline uppercase tracking-wider">
            View All →
          </Link>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
        {products.slice(0, 5).map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  )
}
