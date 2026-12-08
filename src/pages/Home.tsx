import Header from '../components/Header'
import Footer from '../components/Footer'
import ProductCard from '../components/ProductCard'
import { LockIcon, ReturnIcon, TruckIcon } from '../components/Icons'
import './Home.css'
import heroImg from '../assets/hero.jpg'
import React, { useEffect, useState, useRef } from 'react'
import { fetchBestSellers, fetchFrontPageData } from '../util/http'
import { useInView } from 'react-intersection-observer'
import { useNavigate } from 'react-router-dom'

interface IProduct {
  id: number;
  title: string;
  category: string;
  price: number;
  thumbnail: string;
}

// `image` is optional: set it to an image URL/import and it renders in the card.
const categories: { name: string; count: string; image?: string }[] = [
  { name: 'Bags', count: '24 styles' },
  { name: 'Audio', count: '18 styles' },
  { name: 'Watches', count: '12 styles' },
  { name: 'Accessories', count: '40 styles' },
]

const products: { name: string; category: string; price: string; badge: string; image?: string }[] = [
  { name: 'Weekender Bag', category: 'Bags', price: '$240', badge: 'New' },
  { name: 'Studio Headphones', category: 'Audio', price: '$329', badge: 'Best seller' },
  { name: 'Field Watch 40mm', category: 'Watches', price: '$395', badge: 'New' },
  { name: 'Card Wallet', category: 'Accessories', price: '$68', badge: 'Best seller' },
  { name: 'Daily Backpack', category: 'Bags', price: '$185', badge: 'Best seller' },
  { name: 'Pocket Speaker', category: 'Audio', price: '$119', badge: 'New' },
  { name: 'Chrono Watch 42mm', category: 'Watches', price: '$460', badge: 'Limited' },
  { name: 'Leather Belt', category: 'Accessories', price: '$74', badge: 'Best seller' },
]

const perks = [
  { icon: <ReturnIcon />, title: 'Free returns', text: '30 days, no questions asked.' },
  { icon: <TruckIcon />, title: 'Fast delivery', text: 'Ships within 24 hours.' },
  { icon: <LockIcon />, title: 'Secure checkout', text: 'Encrypted payments.' },
]

export default function Home() {

  const [category, setCategory] = useState<{ beauty: any; groceries: any; smartphones: any; watches: any; } | undefined>()
  const [data, setData] = useState<IProduct[]>([])
  const [seller, setSeller] = useState<"all" | "groceries" | "smartphones">('all')
  const navigate = useNavigate()
  const { ref, inView } = useInView({
    threshold: 0,
    rootMargin: '200px'
  })

  const handleProductClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement
    const prod = target.closest("[data-id]")
    console.log(prod);
    
    if(prod) {
      const id = prod.getAttribute('data-id')
      console.log(id);
      
      navigate(`product-detail/${id}`)
    }
    
  }

  const changeSeller = (next: "all" | "groceries" | "smartphones") => {
    if (next === seller) return
    // Clear the list in the same batch so the effect below starts from skip = 0
    setData([])
    setSeller(next)
  }

  useEffect(() => {
    // Fetch the first page when the list is empty (mount / seller change),
    // otherwise only load more when the sentinel scrolls into view.
    if (data.length > 0 && !inView) return

    let cancelled = false
    const skip = data.length === 0 ? 0 : data.length

    fetchBestSellers(seller, skip).then(res => {
      if (cancelled) return
      setData(prev => {
        const seen = new Set(prev.map(p => p.id))
        return [...prev, ...res.products.filter((p: IProduct) => !seen.has(p.id))]
      })
    })

    return () => { cancelled = true }
  }, [inView, seller])

  useEffect(() => {
    fetchFrontPageData().then(data => {setCategory(data); console.log(data);
    })
  }, [])

  return (
    <>
      {/* <Header showSearch showAnnouncement /> */}

      <main className="container home">
        {/* Hero */}
        <section className="hero">
          <div className="hero__copy">
            <p className="eyebrow">Winter collection</p>
            <h1>
              Made for
              <br />
              the night.
            </h1>
            <p className="hero__text">
              Considered essentials in matte black. Bags, audio and watches built to look better the
              longer you carry them.
            </p>
            <div className="hero__actions">
              <button className="btn btn--gold">
                Shop the collection
              </button>
              <button className="btn">
                Gift guide
              </button>
            </div>
          </div>
          <div className="media hero__media">
            <img className="hero__img" src={heroImg} alt="Matte black over-ear headphones" />
            <span className="hero__tag">Weekender Bag · from $240</span>
          </div>
        </section>

        {/* Categories */}
        <section className="home-section">
          <div className="home-section__head">
            <h2>Shop by category</h2>
            {/* <a href="#" className="link-gold">
              View all →
            </a> */}
          </div>
          <div className="grid grid--4">

            {
              category && Object.entries(category).length > 0 && 
              Object.entries(category).map(([key, value]: [string, any]) => (
                <div key={value.products?.[0]?.id} className="media category-card">
                {value.products?.[0]?.thumbnail && <img className="category-card__img" src={value.products?.[0]?.thumbnail} alt={value.products?.[0]?.sku} />}
                <div className="category-card__label">
                  <h3 style={{ textTransform: 'capitalize' }}>{key}</h3>
                  <p>Total: {value.total}</p>
                </div>
              </div>
              ))
            }

            {/* {categories.map((c) => (
              <a key={c.name} href="#" className="media category-card">
                {c.image && <img className="category-card__img" src={c.image} alt={c.name} />}
                <div className="category-card__label">
                  <h3>{c.name}</h3>
                  <p>{c.count}</p>
                </div>
              </a>
            ))} */}
          </div>
        </section>

        {/* Best sellers */}
        <section className="home-section">
          <div className="home-section__head">
            <h2>Best sellers</h2>
            <div className="chips">
              <button className={`chip ${seller === 'all' ? 'chip--active' : ''}`} onClick={() => changeSeller('all')}>All</button>
              <button className={`chip ${seller === 'groceries' ? 'chip--active' : ''}`} onClick={() => changeSeller('groceries')}>Groceries</button>
              <button className={`chip ${seller === 'smartphones' ? 'chip--active' : ''}`} onClick={() => changeSeller('smartphones')}>Smartphones</button>
            </div>
          </div>
          <div className="grid grid--4 grid--products" onClick={handleProductClick}>
            {
              data && data.length > 0 &&
              data.map((p) => <ProductCard key={p.id} pId={p.id} name={p.title} category={p.category} price={p.price} image={p.thumbnail} />)
            }
          </div>
          <div ref={ref}></div>
        </section>

        {/* Feature strip */}
        <section className="feature-strip">
          <div className="feature-strip__main">
            <p className="eyebrow">Limited run</p>
            <h2>The Midnight Edition</h2>
            <p>Blackened hardware, hand-finished edges. Once it sells out, it does not come back.</p>
            <a href="#" className="feature-strip__link">
              Shop the edition
            </a>
          </div>
          {perks.map((p) => (
            <div key={p.title} className="perk">
              <span className="perk__icon">{p.icon}</span>
              <div>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </div>
            </div>
          ))}
        </section>

        {/* Newsletter */}
        <section className="newsletter">
          <div>
            <h2>Get 10% off your first order</h2>
            <p>New drops and restocks, straight to your inbox.</p>
          </div>
          <form className="newsletter__form">
            <input className="input" type="email" placeholder="you@email.com" aria-label="Email" />
            <button type="submit" className="btn btn--dark">
              Subscribe
            </button>
          </form>
        </section>
      </main>

      <Footer simple={false} />
    </>
  )
}
