import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
// import Home from './pages/Home.tsx'
// import Cart from './pages/Cart.tsx'
// import Checkout from './pages/Checkout.tsx'
// import ProductDetails from './pages/ProductDetails.tsx'
// import Profile from './pages/Profile.tsx'
// import Login from './pages/Login.tsx'
import { Provider } from 'react-redux'
import { store } from './store/store.ts'
import { authLoader } from './util/authLoader.tsx'
import { ToastContainer } from 'react-toastify'

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      {
        index: true,
        // element: <Home />
        lazy: async () => {
          const module = await import('./pages/Home.tsx')
          return {
            Component: module.default
          }
        }
      },
      {
        loader: authLoader,
        children: [
          {
            path: 'cart',
            // element: <Cart />
            lazy: async () => {
              const module = await import('./pages/Cart.tsx')
              return {
                Component: module.default
              }
            }
          },
          {
            path: 'checkout',
            // element: <Checkout />
            lazy: async () => {
              const module = await import('./pages/Checkout.tsx')
              return {
                Component: module.default
              }
            }
          },
          {
            path: 'profile',
            // element: <Profile />
            lazy: async () => {
              const module = await import('./pages/Profile.tsx')
              return {
                Component: module.default
              }
            }
          },
          {
            path: 'orders/:orderId',
            lazy: async() => {
              const module = await import('./pages/OrderDetails.tsx')
              return {
                Component: module.default
              }
            }
          }
        ]
      },
      {
        path: 'product-detail/:productId',
        // element: <ProductDetails />
        lazy: async () => {
          const module = await import('./pages/ProductDetails.tsx')
          return {
            Component: module.default
          }
        }
      },
      {
        path: '/login',
        // element: <Login />
        lazy: async () => {
          const module  = await import('./pages/Login.tsx')
          return {
            Component: module.default
          }
        }
      }
    ]
  },
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ToastContainer position="top-right"
      autoClose={5000}
      hideProgressBar={false}
      newestOnTop={false}
      closeOnClick={false}
      rtl={false}
      pauseOnFocusLoss
      draggable
      pauseOnHover
      theme="dark" 
    />
    <Provider store={store}>
      <Suspense fallback={'Loading page'}>
        <RouterProvider router={router} />
      </Suspense>
    </Provider>
  </StrictMode>,
)
