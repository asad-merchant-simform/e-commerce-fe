import Header from '../components/Header'
import Footer from '../components/Footer'
import { CloseIcon, MinusIcon, PlusIcon } from '../components/Icons'
import './Cart.css'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from '../store/store'
import { addItem, removeItem } from '../store/cart-slice'
import { GoArrowLeft } from 'react-icons/go'
import { useEffect, useState } from 'react'
import { addItemsToCart, fetchCartItems, patchItemsInCart, type IAddCartRes, type ICartItemDetail } from '../util/http'
import { toast } from 'react-toastify'

// `image` is optional: set it to an image URL (e.g. the item's thumbnail) and it renders in the row.
const items: { name: string; variant: string; each: string; total: string; qty: number; image?: string }[] = [
  { name: 'Weekender Bag', variant: 'Onyx · Standard', each: '$280', total: '$280', qty: 1 },
  { name: 'Card Wallet', variant: 'Onyx', each: '$68', total: '$68', qty: 1 },
]

export default function Cart() {

  const { total, shippingCharge, subtotal, totalItems, tax } = useSelector((state: RootState) => state.cart)
  const dispatch: AppDispatch = useDispatch()
  const navigate = useNavigate()
  const [data, setData] = useState<IAddCartRes>()

  async function updateCartItem(action: 'inc' | 'dec', productId: number) {
    try {
      const data = await patchItemsInCart(productId, action === 'inc' ? 1 : -1)
      setData(data)
      dispatch(addItem({ shippingCharge: data.shippingCharge, subtotal: data.subtotal, total: data.total, totalItems: data.totalItems, tax: data.tax }))
      return;
    } catch (error) {
      console.log(error);
      toast.error('Something went wrong while adding item in cart')
    }
  }

  useEffect(() => {
    fetchCartItems().then(data => setData(data))
  }, [])

  return (
    <>
      {/* <Header /> */}

      <main className="container page">
        <div className="page-head">
          <h1>Your cart</h1>
          <Link to={'/'} className="link-gold">
            <GoArrowLeft /> Continue shopping
          </Link>
        </div>

        <div className="cart-layout">
          <section>
            {/* <div className="shipping-bar">
              <p>You have unlocked free shipping.</p>
              <div className="shipping-bar__track">
                <div className="shipping-bar__fill" style={{ width: '100%' }} />
              </div>
            </div> */}

            <ul className="cart-list">
              {data?.items && data.items.map((i) => (
                <li key={i.id} className="cart-item">
                  <div className="media cart-item__media">
                    {i.thumbnail && <img src={i.thumbnail} alt={i.title} />}
                  </div>
                  <div className="cart-item__info">
                    <h3>{i.title}</h3>
                    <p>{i.description}</p>
                    <strong>${i.price} each</strong>
                  </div>
                  <div className="qty">
                    <button aria-label="Decrease quantity" onClick={() => updateCartItem('dec', i.id)}>
                      <MinusIcon />
                    </button>
                    <span>{i.quantity}</span>
                    <button aria-label="Increase quantity" onClick={() => updateCartItem('inc', i.id)}>
                      <PlusIcon />
                    </button>
                  </div>
                  <span className="cart-item__total">${(i.quantity * i.price).toFixed(2)}</span>
                  {/* <button className="icon-btn" aria-label={`Remove ${i.title}`}>
                    <CloseIcon />
                  </button> */}
                </li>
              ))}
            </ul>
          </section>

          <aside className="summary">
            <h2>Order summary</h2>
            <form className="promo">
              <input className="input" placeholder="Promo code" aria-label="Promo code" />
              <button type="submit" className="btn">
                Apply
              </button>
            </form>
            <dl className="summary__rows">
              <div>
                <dt>Subtotal</dt>
                <dd>${subtotal}</dd>
              </div>
              <div>
                <dt>Shipping</dt>
                <dd>{subtotal > 0 ? (shippingCharge ? `$${shippingCharge}` : 'Free') : 'No Charge' }</dd>
              </div>
              <div>
                <dt>Tax</dt>
                <dd>Calculated at checkout</dd>
              </div>
            </dl>
            <div className="summary__total">
              <span>Total</span>
              <span>${(total - (tax ?? 0)).toFixed(2)}</span>
            </div>
            <button className="btn btn--gold btn--lg" disabled={total === 0} onClick={() => navigate('/checkout')}>
              Checkout
            </button>
            <p className="summary__note">Secure payment · 30-day returns</p>
          </aside>
        </div>
      </main>

      <Footer />
    </>
  )
}
