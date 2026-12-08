import { useDispatch, useSelector } from 'react-redux'
import { BagIcon, SearchIcon, UserIcon } from './Icons'
import { Link, redirect } from 'react-router-dom'
import type { AppDispatch, RootState } from '../store/store'
import { logout } from '../store/auth-slice'

const links = ['Shop all', 'New in', 'Bags', 'Audio', 'Watches', 'Sale']

type HeaderProps = {
  showSearch?: boolean
  showAnnouncement?: boolean
}

export default function Header({ showSearch = false, showAnnouncement = false }: HeaderProps) {

  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated)
  const totalItems = useSelector((state: RootState) => state.cart.totalItems)
  const dispatch: AppDispatch = useDispatch()

  function handleLogout() {
    dispatch(logout())
    redirect('/')
  }

  return (
    <>
      {showAnnouncement && (
        <div className="announce">Free shipping on orders over $75 · Holiday gifting ends Dec 18</div>
      )}
      <header className="site-header">
        <div className="container site-header__inner">
          <Link to="/" className="logo">
            VANTA
          </Link>
          {
            isAuthenticated &&
            <nav className="site-nav" aria-label="Primary">
              {links.map((l) => (
                <Link key={l} to="#">
                  {l}
                </Link>
              ))}
            </nav>
          }
          <div className="site-header__actions">
            {showSearch && (
              <button className="icon-btn" aria-label="Search">
                <SearchIcon />
              </button>
            )}
            {
              isAuthenticated ? <>
              <Link to="/profile" className="icon-btn" aria-label="Account">
              <UserIcon />
            </Link>
            <Link to="/cart" className="cart-pill">
              <BagIcon />
              Cart · {totalItems}
            </Link> 
            <button className='cart-pill' onClick={handleLogout}>Logout</button>
            </>
            :
            <Link to={'/login'} className='cart-pill'>Login</Link>
            }
            
          </div>
        </div>
      </header>
    </>
  )
}
