import Footer from '../components/Footer'
import ProductCard from '../components/ProductCard'
import { MinusIcon, PlusIcon } from '../components/Icons'
import './ProductDetails.css'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { addItemsToCart, fetchProductById } from '../util/http'
import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from '../store/store'
import { toast } from 'react-toastify'
import { addItem } from '../store/cart-slice'

interface IProductDetails {
  id: number;
  title: string;
  description: string;
  price: number;
  warrantyInformation: string;
  shippingInformation: string;
  images: string[];
  thumbnail: string;
  category: string;
  returnPolicy: string;
  stock: number;
}

const related = [
  { name: 'Card Wallet', price: '$68' },
  { name: 'Leather Belt', price: '$74' },
  { name: 'Field Watch 40mm', price: '$395' },
  { name: 'Pocket Speaker', price: '$119' },
]

const accordions = ['Details', 'Materials and care', 'Shipping and returns']

export default function ProductDetails() {

  const { productId } = useParams<string>()
  const [data, setData] = useState<IProductDetails>()
  const [productCnt, setProductCnt] = useState<number>(1)
  const [imgIdx, setImgIdx] = useState<number>(0)

  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated)
  const navigate = useNavigate()
  const dispatch: AppDispatch = useDispatch()

  async function addCartFn() {
    if(!isAuthenticated) {
      toast.error('Please login first')
      navigate('/login')
      return
    }
    if(!data) {
      toast.error('No data')
      return
    }
    try {
      const cart = await addItemsToCart(data.id, productCnt)
      dispatch(addItem({ shippingCharge: cart.shippingCharge, subtotal: cart.subtotal, total: cart.total, totalItems: cart.totalItems, tax: cart.tax }))  
      toast.success('Item added')
    } catch (error) {
      console.log(error);
      toast.error('Something went wrong while adding item in cart')
    }
  }

  useEffect(() => {
    if(!productId) return
    fetchProductById(productId).then(data => setData(data))
  }, [])
  

  return (
    <>
      {/* <Header showSearch /> */}

      <main className="container pdp">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to={'/'}>Home</Link>
          <span>/</span>
          <span className="breadcrumb__current">{data?.title}</span>
        </nav>

        <section className="pdp__main">
          <div className="gallery">
            <div className="gallery__thumbs">
              {data?.images.map((i, idx) => (
                <img src={i} alt="image" className={`media gallery__thumb ${idx === imgIdx ? 'is-active' : ''}`} onClick={() => setImgIdx(idx)} />
                // <button key={i} className={`media gallery__thumb ${i === 0 ? 'is-active' : ''}`} aria-label={`View image ${i + 1}`} />
              ))}
            </div>
            <div className="media gallery__main">
              <img src={data?.images[imgIdx]} alt={data?.title} />
            </div>
          </div>

          <div className="pdp__info">
            <p className="eyebrow">New · {data?.category}</p>
            <h1>{data?.title}</h1>
            <p className="pdp__price">${data?.price}</p>
            <p className="pdp__desc">
              {data?.description}
            </p>

            {/* <div className="option">
              <p className="option__label">
                Finish — <span>Onyx</span>
              </p>
              <div className="swatches">
                <button className="swatch is-active" style={{ background: '#1c1c1c' }} aria-label="Onyx" />
                <button className="swatch" style={{ background: '#4a4a4a' }} aria-label="Graphite" />
                <button className="swatch" style={{ background: '#ddd5c8' }} aria-label="Bone" />
              </div>
            </div> */}

            {/* <div className="option">
              <p className="option__label">Size</p>
              <div className="sizes">
                <button className="size is-active">Carry-on</button>
                <button className="size">Standard</button>
                <button className="size">Large</button>
              </div>
            </div> */}

            <div className="buy-row">
              <div className="qty">
                <button aria-label="Decrease quantity" onClick={() => setProductCnt(prev => prev === 1 ? prev : prev - 1)}>
                  <MinusIcon />
                </button>
                <span>{productCnt}</span>
                <button aria-label="Increase quantity" onClick={() => setProductCnt(prev => prev === data?.stock ? prev : prev + 1)}>
                  <PlusIcon />
                </button>
              </div>
              <button className="btn btn--gold add-btn" onClick={addCartFn}>Add to cart</button>
            </div>

            <div className="assurances">
              <div>
                <strong>Shipping Information</strong>
                <span>{data?.shippingInformation}</span>
              </div>
              <div>
                <strong>Return Policy</strong>
                <span>{data?.returnPolicy}</span>
              </div>
            </div>

            <div className="accordion">
              {accordions.map((a) => (
                <details key={a}>
                  <summary>
                    {a}
                    <PlusIcon />
                  </summary>
                  <p>Details coming soon.</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* <section className="pdp__related">
          <h2>Complete the look</h2>
          <div className="related-grid">
            {related.map((p) => (
              <ProductCard key={p.name} {...p} />
            ))}
          </div>
        </section> */}
      </main>

      <Footer />
    </>
  )
}
