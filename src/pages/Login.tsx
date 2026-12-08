import { useActionState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { login } from '../store/auth-slice'
import type { AppDispatch, RootState } from '../store/store'
import Footer from '../components/Footer'
import './Login.css'
import { toast } from 'react-toastify';
import api from '../api/axios';

interface IError {
  email?: string;
  password?: string;
  remember?: string;
  invalidDetail?: string;
}

export default function Login() {

  const dispatch: AppDispatch = useDispatch()
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated)
  const navigate = useNavigate()


  async function loginAction(prevState, formData: FormData) {
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const remember = formData.get('remember') === 'on'
    const errors: IError = {}
    // console.log(email, password, remember);
    
    if(!email || email.trim().length === 0) {
      errors['email'] = 'Email is required.'
    } 
    if(!password || password.trim().length < 6) {
      errors['password'] = 'Password is required.'
    } 
    if(!remember) {
      errors['remember'] = 'Select the checkbox'
    }

    if(Object.keys(errors).length > 0) return {
      error: errors,
      enteredValue: {
        email,
        password,
        remember
      }
    }

    try {
      const res = await api.post('/auth/login', {
        email,
        password
      })
      console.log(res.data);
      
      if(res.status === 200) {
        console.log(res.data)
        toast.success('Logged in successfully')
        navigate('/')
        dispatch(login({ email: res.data.email, isAuthenticated: true, userId: res.data.userId, userName: res.data.userName }))
        return {
          error: null
        }
      }

      console.log(res.data);
      
      errors['invalidDetail'] = 'Invalid Details'
        toast.error('Invalid credentials')
        return {
          error: errors,
          enteredValue: {
            email,
            password,
            remember
          }
        }

    } catch (error) {
      console.log(error);
      errors['invalidDetail'] = 'Invalid Details'
        toast.error('Invalid credentials')
        return {
          error: errors,
          enteredValue: {
            email,
            password,
            remember
          }
        }
      
    }
  }

  const [state, loginActionDispatch, isPending] = useActionState(loginAction, { error: null })

  useEffect(() => {
    if(isAuthenticated) {
      navigate('/', { replace: true })
    }
  }, [isAuthenticated, navigate])
  
  return (
    <>
      {/* <Header /> */}

      <main className="auth">
        <section className="auth__visual">
          <div className="media auth__media">
            <img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTdH_aRSCSHF4FSf80S3068hG57fhJYlCJy3okGnrrzng&s=10" alt="" className="auth__img" />
          </div>
          <div className="auth__caption">
            <h2>Welcome to the night shift.</h2>
            <p>Track orders, save favourites and check out faster.</p>
          </div>
        </section>

        <section className="auth__panel">
          <div className="auth__box">
            <div className="tabs" role="tablist">
              <button role="tab" aria-selected="true" className="tabs__tab is-active">
                Sign in
              </button>
              <button role="tab" aria-selected="false" className="tabs__tab">
                Create account
              </button>
            </div>  
            { state.error?.invalidDetail && <h1>{state.error.invalidDetail}</h1> }
            <h1>Welcome back</h1>
            <p className="auth__sub">Sign in to see your orders and saved items.</p>

            <form className="auth__form" action={loginActionDispatch}>
              <div className="field">
                <label htmlFor="login-email">Email</label>
                <input id="login-email" className="input" type="email" name='email' placeholder="you@email.com" defaultValue={state.enteredValue?.email} />
                { state.error?.email && <p>{state.error.email}</p> }
              </div>
              <div className="field">
                <label htmlFor="login-password">Password</label>
                <input id="login-password" className="input" type="password" name='password' placeholder="At least 8 characters" defaultValue={state.enteredValue?.password} />
                { state.error?.password && <p>{state.error.password}</p> }
              </div>

              <div className="auth__row">
                <label className="check">
                  <input type="checkbox" name='remember' defaultChecked={state.enteredValue?.remember} />
                  Keep me signed in
                </label>
                <a href="#" className="link-gold">
                  Forgot password?
                </a>
              </div>
              { state.error?.remember && <p>{state.error.remember}</p> }
              <button type="submit" className="btn btn--gold btn--lg" disabled={isPending}>
                {isPending ? 'Submitting...' : 'Submit'}
              </button>
            </form>

            <div className="divider">
              <span>or</span>
            </div>

            <div className="auth__social">
              <button className="btn">Continue with Google</button>
              <button className="btn">Continue with Apple</button>
            </div>

            <a href="#" className="auth__guest">
              Continue as guest
            </a>
          </div>
        </section>
      </main>

      <Footer />
    </>
  )
}
