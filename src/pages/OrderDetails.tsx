import { Link, useNavigate, useParams } from 'react-router-dom'
import Footer from '../components/Footer'
import { CheckIcon, CloseIcon } from '../components/Icons'
import './OrderDetails.css'
import { useEffect, useState } from 'react'
import { fetchOrderById, type IOrderDetail, type OrderStatus } from '../util/http'
import { toast } from 'react-toastify'

// Happy path, in order. The index of a status is how far the order has progressed.
const FLOW: { status: Exclude<OrderStatus, 'CANCELLED'>; label: string }[] = [
  { status: 'PENDING', label: 'Order placed' },
  { status: 'IN_PROGRESS', label: 'Processing' },
  { status: 'SHIPPED', label: 'Shipped' },
  { status: 'DELIVERED', label: 'Delivered' },
]

type Step = { label: string; note?: string; state: 'done' | 'current' | 'upcoming' | 'cancelled' }

function formatDate(date?: string) {
  return date ? new Date(date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : undefined
}

// 'IN_PROGRESS' -> 'In progress'
function formatStatus(status?: OrderStatus) {
  if (!status) return ''
  const text = status.replace(/_/g, ' ').toLowerCase()
  return text.charAt(0).toUpperCase() + text.slice(1)
}

function buildSteps(status: OrderStatus, createdAt?: string): Step[] {
  const placedNote = formatDate(createdAt)

  // The API doesn't say at which stage an order was cancelled, so show: placed -> cancelled
  if (status === 'CANCELLED') {
    return [
      { label: 'Order placed', note: placedNote, state: 'done' },
      { label: 'Cancelled', note: 'Current status', state: 'cancelled' },
    ]
  }

  const currentIdx = FLOW.findIndex((f) => f.status === status)

  return FLOW.map((f, idx) => {
    // Delivered is the last step, so once reached it is complete (checkmark), not "in progress"
    const isLastAndReached = idx === FLOW.length - 1 && idx <= currentIdx
    const state: Step['state'] = idx < currentIdx || isLastAndReached ? 'done' : idx === currentIdx ? 'current' : 'upcoming'
    return {
      label: f.label,
      note: idx === 0 ? placedNote : idx === currentIdx ? 'Current status' : undefined,
      state,
    }
  })
}

// `image` is optional: when missing, the first letter of the name is shown.
const items: { id: number; name: string; price: number; qty: number; image?: string }[] = [
  { id: 11, name: 'Annibale Colombo Bed', price: 1899.99, qty: 1 },
  { id: 14, name: 'Knoll Saarinen Executive Conference Chair', price: 499.99, qty: 2 },
  { id: 13, name: 'Bedside Table African Cherry', price: 299.99, qty: 1 },
]

const money = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

export default function OrderDetails() {

  const navigate = useNavigate()
  const { orderId } = useParams()
  const [orderDetails, setOrderDetails] = useState<IOrderDetail>()
  const [totalItems, setTotalItems] = useState<number>()

  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0)
  const tax = 160
  const total = subtotal + tax

  useEffect(() => {
    if(!orderId) {
      toast.error('Order id is required')
      navigate('..')
      return
    }
    fetchOrderById(orderId).then(data => {
      setOrderDetails(data)
      let items = data.items.reduce((acc, item) => acc + item.quantity, 0)
      setTotalItems(items)
    })
  }, [])

  return (
    <>
      {/* <Header /> */}

      <main className="container order-page">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to={'/profile'}>Profile</Link>
          <span>/</span>
          <span className="breadcrumb__current">{orderDetails?.orderNumber}</span>
        </nav>

        <header className="order-head">
          <div>
            <div className="order-head__title">
              <h1>Order {orderDetails?.orderNumber}</h1>
              <span className={`status-badge ${orderDetails?.status === 'CANCELLED' ? 'status-badge--cancelled' : ''}`}>{formatStatus(orderDetails?.status)}</span>
            </div>
            <p className="order-head__meta">Placed on {orderDetails?.createdAt && new Date(orderDetails.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} · {totalItems} items</p>
          </div>
          {/* <div className="order-head__actions">
            <button className="btn">Download invoice</button>
            <button className="btn btn--gold">Buy again</button>
          </div> */}
        </header>

        {orderDetails && (
          <ol className="tracker" aria-label="Order progress">
            {buildSteps(orderDetails.status, orderDetails.createdAt).map((s) => (
              <li key={s.label} className={`tracker__step is-${s.state}`} aria-current={s.state === 'current' ? 'step' : undefined}>
                <span className="tracker__dot">
                  {s.state === 'done' && <CheckIcon />}
                  {s.state === 'cancelled' && <CloseIcon />}
                </span>
                <span className="tracker__text">
                  <strong>{s.label}</strong>
                  {s.note && <small>{s.note}</small>}
                </span>
              </li>
            ))}
          </ol>
        )}

        <div className="order-layout">
          <section>
            <h2 className="order-section-title">Items</h2>
            <ul className="order-items">
              {orderDetails?.items && orderDetails.items.map((i) => (
                <li key={i.productId} className="order-item">
                  <div className="media order-item__media">
                    {i.thumbnail ? <img src={i.thumbnail} alt={i.title} /> : <span className="order-item__initial">{i.title[0]}</span>}
                  </div>
                  <div className="order-item__info">
                    <h3>{i.title}</h3>
                    <p>Product #{i.productId}</p>
                    <p>
                      {money(i.price)} × {i.quantity}
                    </p>
                  </div>
                  <strong className="order-item__total">{money(i.price * i.quantity)}</strong>
                </li>
              ))}
            </ul>
          </section>

          <aside className="order-side">
            <div className="order-card order-card--summary">
              <h2>Order summary</h2>
              <dl className="summary__rows">
                <div>
                  <dt>Subtotal</dt>
                  <dd>{money(orderDetails?.subtotal ?? 0)}</dd>
                </div>
                <div>
                  <dt>Shipping</dt>
                  <dd>{orderDetails?.shippingCharge ? orderDetails.shippingCharge : 'Free'}</dd>
                </div>
                <div>
                  <dt>Tax</dt>
                  <dd>{money(orderDetails?.tax ?? 0)}</dd>
                </div>
              </dl>
              <div className="summary__total">
                <span>Total</span>
                <span>{money(orderDetails?.total ?? 0)}</span>
              </div>
            </div>

            <div className="order-card">
              <h2>Shipping address</h2>
              <address className="order-address">
                <strong>{`${orderDetails?.shipping.firstName} ${orderDetails?.shipping.lastName}`}</strong>
                <span>{orderDetails?.shipping.address}</span>
                <span>{orderDetails?.shipping.city}, {orderDetails?.shipping.postal}</span>
                <span>{orderDetails?.shipping.email}</span>
              </address>
            </div>

            <div className="order-card">
              <h2>Delivery method</h2>
              {
                orderDetails?.delivery === 'standard' ? 
                  <>
                      <p className="order-delivery__name">Standard delivery</p>
                      <p className="order-delivery__eta">3–5 business days</p>    
                  </>
                :
                  <>
                      <p className="order-delivery__name">Express delivery</p>
                      <p className="order-delivery__eta">1–2 business days</p>
                  </>
              }
              
            </div>

            <button className="btn btn--lg order-return">Return items</button>
            <Link to={'/profile'} className="order-back">
              ← Back to all orders
            </Link>
          </aside>
        </div>
      </main>

      <Footer />
    </>
  )
}
