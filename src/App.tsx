import { Outlet } from 'react-router-dom'
import './App.css'
import Header from './components/Header'
import { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import type { AppDispatch } from './store/store'
import { checkAuth } from './store/auth-slice'
import { getCartDetails } from './store/cart-slice'

function App() {

  const dispatch: AppDispatch = useDispatch()

  useEffect(() => {
    dispatch(checkAuth())
    dispatch(getCartDetails())
  }, [])

  return (
    <>
      <Header />
      <Outlet />
    </>
  )
}

export default App
