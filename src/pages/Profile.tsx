import Footer from '../components/Footer'
import './Profile.css'
import { useCallback, useEffect, useState } from 'react'
import { AVATAR_URL, fetchCountries, fetchMe, fetchOrders, type ICountry, type IUser } from '../util/http'
import { Link } from 'react-router-dom'
import ProfileDetails from '../components/ProfileDetails'

const nav = ['Profile', 'Orders'] as const

const orders = [
  { id: 'VT-10482', date: 'Nov 19, 2026', title: 'Weekender Bag', meta: '+ 1 more item', status: 'Processing', total: '$348', action: 'View order' },
  { id: 'VT-10377', date: 'Oct 28, 2026', title: 'Studio Headphones', meta: '1 item', status: 'Shipped', total: '$329', action: 'Track' },
  { id: 'VT-10215', date: 'Sep 12, 2026', title: 'Field Watch 40mm', meta: '1 item', status: 'Delivered', total: '$395', action: 'Buy again' },
]

interface IOrders {
  id: number;
  orderNumber: string;
  createdAt: string;
  status: string;
  total: number;
  title: string;
  thumbnail?: string; // thumbnail of the order's first item, returned by the orders list API
  extraItems: number
}

export default function Profile() {

  const [user, setUser] = useState<IUser | null>(null)
  const [countries, setCountries] = useState<ICountry[]>([])
  const [avatarVersion, setAvatarVersion] = useState(() => Date.now())
  const [loadState, setLoadState] = useState<'loading' | 'error' | 'ready'>('loading')
  const [orders, setOrders] = useState<IOrders[]>()
  const [activeTab, setActiveTab] = useState<(typeof nav)[number]>('Profile')
  
  const load = useCallback(() => {
    Promise.all([fetchMe(), fetchCountries()])
      .then(([me, list]) => {
        setUser(me)
        setCountries(list)
        setLoadState('ready')
      })
      .catch(() => setLoadState('error'))
  }, [])

  useEffect(() => {
    load()
  }, [load])

  function handleAvatarChange(u: IUser) {
    setUser(u)
    setAvatarVersion(Date.now())
  }

  const initials = `${user?.firstName?.charAt(0) ?? ''}${user?.lastName?.charAt(0) ?? ''}`.toUpperCase()

  useEffect(() => {
    fetchOrders().then(data => setOrders(data))
  }, [])

  return (
    <>
      {/* <Header /> */}

      <main className="container profile">
        <aside className="profile__side">
          <div className="profile__user">
            <div className="avatar">
              {user?.hasAvatar ? <img src={`${AVATAR_URL}?v=${avatarVersion}`} alt="" /> : initials}
            </div>
            <div>
              <h2>{user?.firstName} {user?.lastName}</h2>
              <p>{user?.email}</p>
            </div>
          </div>
          <nav className="profile__nav" aria-label="Account">
            {nav.map((n) => (
              <button key={n} type="button" className={n === activeTab ? 'is-active' : ''} onClick={() => setActiveTab(n)}>
                {n}
              </button>
            ))}
          </nav>
        </aside>

        {activeTab === 'Profile' && loadState === 'loading' && <section><p>Loading…</p></section>}
        {activeTab === 'Profile' && loadState === 'error' && (
          <section>
            <p>Couldn't load your profile.</p>
            <button type="button" className="btn btn--sm" onClick={() => { setLoadState('loading'); load() }}>Retry</button>
          </section>
        )}
        {activeTab === 'Profile' && loadState === 'ready' && user && (
          <ProfileDetails
            user={user}
            countries={countries}
            avatarVersion={avatarVersion}
            onUserChange={setUser}
            onAvatarChange={handleAvatarChange}
          />
        )}

        {activeTab === 'Orders' && <section>
          <h1>Orders</h1>
          <ul className="orders">
            {orders && orders.map((o) => (
              <li key={o.id} className="order">
                <div className="media order__media">
                  {o.thumbnail && <img src={o.thumbnail} alt={o.title} />}
                </div>
                <div className="order__info">
                  <p className="order__id">
                    {o.orderNumber} · {new Date(o.createdAt).toLocaleDateString("en-US", { month: 'short', day: 'numeric', year: 'numeric' })}
                  </p>
                  <h3>{o.title}</h3>
                  <p className="order__meta">{o.extraItems === 0 ? '1 item' : `+ ${o.extraItems} more items`}</p>
                </div>
                <span className={`status status--${o.status.toLowerCase()}`}>{o.status}</span>
                <span className="order__total">${o.total}</span>
                <Link to={`/orders/${o.id}`} className="btn btn--sm order__action">
                  {/* {o.action} */}
                  View details
                </Link>
              </li>
            ))}
          </ul>
        </section>}
      </main>

      <Footer />
    </>
  )
}
