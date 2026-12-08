import './ProductCard.css'

type ProductCardProps = {
  name: string
  category?: string
  price: number
  badge?: string
  image?: string
  pId: number
}

export default function ProductCard({ name, category, price, badge, image, pId }: ProductCardProps) {
  return (
    <div className="product-card" data-id={pId}>
      <div className="media product-card__media">
        {badge && <span className="badge">{badge}</span>}
        {image ? <img src={image} alt={name} /> : <span>Image</span>}
      </div>
      <div className="product-card__row">
        <div>
          <h3>{name}</h3>
          {category && <p style={{ textTransform: 'capitalize' }}>{category}</p>}
        </div>
        <span className="product-card__price">${price}</span>
      </div>
    </div>
  )
}
