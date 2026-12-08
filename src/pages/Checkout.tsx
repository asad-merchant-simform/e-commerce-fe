import Header from '../components/Header'
import Footer from '../components/Footer'
import './Checkout.css'
import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from '../store/store'
import { useActionState, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { GoArrowLeft } from 'react-icons/go'
import { useParticleAnimation } from '../util/useParticleAnimation'
import { checkout, fetchCartItems, type IAddCartRes } from '../util/http'
import { toast } from 'react-toastify'
import { getCartDetails } from '../store/cart-slice'


export type CheckoutFormData = {
  email: string;
  firstName: string;
  lastName: string;
  address: string;
  city: string;
  postal: string;
  delivery: string;
  card: string;
  expiry: string;
  cvc: string;
  cardName: string;
};

type CheckoutErrors = Partial<Record<keyof CheckoutFormData, string>>

type CheckoutState = {
  errors: CheckoutErrors;
  values?: Partial<CheckoutFormData>;
  formError?: string;
  success?: boolean;
}

const initialCheckoutState: CheckoutState = { errors: {} }

// Never throws: a missing / non-string field is treated as an empty string
function getFormData(formData: FormData, key: keyof CheckoutFormData): string {
  const value = formData.get(key)
  return typeof value === 'string' ? value.trim() : ''
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const NAME_REGEX = /^[\p{L}][\p{L} '.-]*$/u
const POSTAL_REGEX = /^[A-Za-z0-9][A-Za-z0-9 -]{2,9}$/

function validateCheckout(values: CheckoutFormData): CheckoutErrors {
  const errors: CheckoutErrors = {}

  // Contact
  if (!values.email) errors.email = 'Email is required.'
  else if (!EMAIL_REGEX.test(values.email)) errors.email = 'Enter a valid email address.'

  // Shipping address
  if (!values.firstName) errors.firstName = 'First name is required.'
  else if (!NAME_REGEX.test(values.firstName)) errors.firstName = 'Enter a valid first name.'

  if (!values.lastName) errors.lastName = 'Last name is required.'
  else if (!NAME_REGEX.test(values.lastName)) errors.lastName = 'Enter a valid last name.'

  if (!values.address) errors.address = 'Address is required.'
  else if (values.address.length < 5) errors.address = 'Enter your street and number.'

  if (!values.city) errors.city = 'City is required.'
  else if (!NAME_REGEX.test(values.city)) errors.city = 'Enter a valid city.'

  if (!values.postal) errors.postal = 'Postal code is required.'
  else if (!POSTAL_REGEX.test(values.postal)) errors.postal = 'Enter a valid postal code.'

  // Delivery
  if (values.delivery !== 'standard' && values.delivery !== 'express') {
    errors.delivery = 'Choose a delivery option.'
  }

  // Payment
  const cardDigits = values.card.replace(/[\s-]/g, '')
  if (!cardDigits) errors.card = 'Card number is required.'
  else if (!/^\d{12}$/.test(cardDigits)) errors.card = 'Card number must be 12 digits.'

  const expiryMatch = values.expiry.replace(/\s/g, '').match(/^(\d{2})\/(\d{2})$/)
  if (!values.expiry) errors.expiry = 'Expiry is required.'
  else if (!expiryMatch) errors.expiry = 'Use the format MM / YY.'
  else {
    const month = Number(expiryMatch[1])
    const year = 2000 + Number(expiryMatch[2])
    // a card is valid through the last day of its expiry month
    if (month < 1 || month > 12) errors.expiry = 'Month must be between 01 and 12.'
    else if (new Date(year, month, 1) <= new Date()) errors.expiry = 'This card has expired.'
  }

  if (!values.cvc) errors.cvc = 'CVC is required.'
  else if (!/^\d{3,4}$/.test(values.cvc)) errors.cvc = 'CVC must be 3 or 4 digits.'

  if (!values.cardName) errors.cardName = 'Name on card is required.'
  else if (!NAME_REGEX.test(values.cardName)) errors.cardName = 'Enter the name as shown on the card.'

  return errors
}

function FieldError({ message }: { message?: string }) {
  return message ? <p className="field__error" role="alert">{message}</p> : null
}

const items = [
  { name: 'Weekender Bag', variant: 'Onyx · Standard', price: '$280', qty: 1 },
  { name: 'Card Wallet', variant: 'Onyx', price: '$68', qty: 1 },
]

export default function Checkout() {

  const { shippingCharge, subtotal, total, totalItems, tax } = useSelector((state: RootState) => state.cart)
  const { reward } = useParticleAnimation('rewardId')
  const [data, setData] = useState<IAddCartRes>()
  const dispatch: AppDispatch = useDispatch()
  const naviate = useNavigate()

  async function checkoutActionFn(_prevState: CheckoutState, formData: FormData): Promise<CheckoutState> {
    const values: CheckoutFormData = {
      email: getFormData(formData, 'email'),
      firstName: getFormData(formData, 'firstName'),
      lastName: getFormData(formData, 'lastName'),
      address: getFormData(formData, 'address'),
      city: getFormData(formData, 'city'),
      postal: getFormData(formData, 'postal'),
      delivery: getFormData(formData, 'delivery'),
      card: getFormData(formData, 'card'),
      expiry: getFormData(formData, 'expiry'),
      cvc: getFormData(formData, 'cvc'),
      cardName: getFormData(formData, 'cardName'),
    }

    const errors = validateCheckout(values)

    // Return the errors + entered values so the form can show them and repopulate its inputs
    // (React resets uncontrolled forms after an action runs).
    if (Object.keys(errors).length > 0) {
      return { errors, values }
    }

    // TODO: API call — place the order here with `values` (and the cart), e.g.
    // try {
    //   await placeOrder(values)
    // } catch {
    //   return { errors: {}, values, formError: 'Could not place your order. Please try again.' }
    // }

    try {
      const data = await checkout({
        address: values.address,
        card: values.card,
        cardName: values.cardName,
        city: values.city,
        cvc: values.cvc,
        delivery: values.delivery,
        email: values.email,
        expiry: values.expiry,
        firstName: values.firstName,
        lastName: values.lastName,
        postal: values.postal
      })
      dispatch(getCartDetails())
      // console.log(data);
      toast.success('Checked out')
      await reward()
      naviate('/')
    } catch (error) {
      console.log(error);
      toast.error('Something went wrong in checkout')
    }

    return { errors: {}, success: true }
  }

  const [state, checkoutActionDispatch, isPending] = useActionState(checkoutActionFn, initialCheckoutState)

  useEffect(() => {
    fetchCartItems().then(data => setData(data))
  }, [])

  return (
    <>
      {/* <Header /> */}

      <main className="container page">
        <div className="page-head">
          <h1>Checkout</h1>
          <Link to={'/cart'} className="link-gold">
            <GoArrowLeft /> Back to cart
          </Link>
        </div>

        <div className="checkout-layout">
          <form className="checkout-form" id='my-form' action={checkoutActionDispatch}>
            <fieldset className="step">
              <legend>
                <span className="step__num">1</span>Contact
              </legend>
              <div className="field">
                <label htmlFor="email">Email</label>
                <input id="email" className="input" type="email" placeholder="you@email.com" name='email' defaultValue={state.values?.email} required />
                <FieldError message={state.errors.email} />
              </div>
            </fieldset>

            <fieldset className="step">
              <legend>
                <span className="step__num">2</span>Shipping address
              </legend>
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="first">First name</label>
                  <input id="first" className="input" placeholder="Alex" name='firstName' defaultValue={state.values?.firstName} />
                  <FieldError message={state.errors.firstName} />
                </div>
                <div className="field">
                  <label htmlFor="last">Last name</label>
                  <input id="last" className="input" placeholder="Morgan" name='lastName' defaultValue={state.values?.lastName} />
                  <FieldError message={state.errors.lastName} />
                </div>
                <div className="field form-grid__full">
                  <label htmlFor="address">Address</label>
                  <input id="address" className="input" placeholder="Street and number" name='address' defaultValue={state.values?.address} />
                  <FieldError message={state.errors.address} />
                </div>
                <div className="field">
                  <label htmlFor="city">City</label>
                  <input id="city" className="input" placeholder="City" name='city' defaultValue={state.values?.city} />
                  <FieldError message={state.errors.city} />
                </div>
                <div className="field">
                  <label htmlFor="postal">Postal code</label>
                  <input id="postal" className="input" placeholder="00000" name='postal' defaultValue={state.values?.postal} />
                  <FieldError message={state.errors.postal} />
                </div>
              </div>
            </fieldset>

            <fieldset className="step">
              <legend>
                <span className="step__num">3</span>Delivery
              </legend>
              <div className="delivery">
                <label className="delivery__option">
                  <input type="radio" name="delivery" value={'standard'} defaultChecked={state.values?.delivery !== 'express'} />
                  <span>
                    <strong>Standard</strong>
                    <small>3–5 business days</small>
                  </span>
                  <em>Free</em>
                </label>
                <label className="delivery__option">
                  <input type="radio" name="delivery" value={'express'} defaultChecked={state.values?.delivery === 'express'} />
                  <span>
                    <strong>Express</strong>
                    <small>1–2 business days</small>
                  </span>
                  <em>$15</em>
                </label>
                <FieldError message={state.errors.delivery} />
              </div>
            </fieldset>

            <fieldset className="step">
              <legend>
                <span className="step__num">4</span>Payment
              </legend>
              <div className="form-grid">
                <div className="field form-grid__full">
                  <label htmlFor="card">Card number</label>
                  <input id="card" className="input" placeholder="1234 1234 1234" inputMode="numeric" name='card' defaultValue={state.values?.card} />
                  <FieldError message={state.errors.card} />
                </div>
                <div className="field">
                  <label htmlFor="expiry">Expiry</label>
                  <input id="expiry" className="input" placeholder="MM / YY" name='expiry' defaultValue={state.values?.expiry} />
                  <FieldError message={state.errors.expiry} />
                </div>
                <div className="field">
                  <label htmlFor="cvc">CVC</label>
                  <input id="cvc" className="input" placeholder="123" name='cvc' defaultValue={state.values?.cvc} />
                  <FieldError message={state.errors.cvc} />
                </div>
                <div className="field form-grid__full">
                  <label htmlFor="cardname">Name on card</label>
                  <input id="cardname" className="input" placeholder="Alex Morgan" name='cardName' defaultValue={state.values?.cardName} />
                  <FieldError message={state.errors.cardName} />
                </div>
              </div>
            </fieldset>
            {state.formError && <p className="field__error" role="alert">{state.formError}</p>}
          </form>

          <aside className="summary">
            <h2>Order summary</h2>
            <ul className="co-items">
              {data?.items.map((i) => (
                <li key={i.id}>
                  <div className="media co-items__media">
                    {i.thumbnail && <img src={i.thumbnail} alt={i.title} />}
                    <span className="co-items__qty">{i.quantity}</span>
                  </div>
                  <div>
                    <h3>{i.title}</h3>
                    {/* <p>{i.variant}</p> */}
                  </div>
                  <strong>${i.price}</strong>
                </li>
              ))}
            </ul>
            <dl className="summary__rows">
              <div>
                <dt>Subtotal</dt>
                <dd>${subtotal}</dd>
              </div>
              <div>
                <dt>Shipping</dt>
                <dd>{shippingCharge ?? 'Free'}</dd>
              </div>
              <div>
                <dt>Estimated tax</dt>
                <dd>${tax}</dd>
              </div>
            </dl>
            <div className="summary__total">
              <span>Total</span>
              <span>${total}</span>
            </div>
            <button type="submit" id='rewardId' form='my-form' className="btn btn--gold btn--lg" disabled={isPending}>
              {isPending ? 'Placing order...' : 'Place order'}
            </button>
            <p className="summary__note">Your payment details are encrypted.</p>
          </aside>
        </div>
      </main>

      <Footer />
    </>
  )
}
