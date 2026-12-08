import { useRef, useState } from 'react'
import { toast } from 'react-toastify'
import {
  AVATAR_URL,
  getApiError,
  removeAvatar,
  updateProfile,
  uploadAvatar,
  type ICountry,
  type IUser,
  type ProfilePatch,
} from '../util/http'
import './ProfileDetails.css'

const MAX_AVATAR_BYTES = 1048576
const AVATAR_TYPES = ['image/png', 'image/jpeg', 'image/webp']

interface IProfileForm {
  firstName: string
  lastName: string
  phone: string
  dateOfBirth: string
  country: string
}

function toForm(user: IUser): IProfileForm {
  return {
    firstName: user.firstName,
    lastName: user.lastName,
    phone: user.phone ?? '',
    dateOfBirth: user.dateOfBirth ?? '',
    country: user.country ?? '',
  }
}

function buildPatch(user: IUser, form: IProfileForm): ProfilePatch {
  const patch: ProfilePatch = {}
  const firstName = form.firstName.trim()
  const lastName = form.lastName.trim()
  const phone = form.phone.trim() || null
  const dateOfBirth = form.dateOfBirth || null
  const country = form.country || null
  if (firstName !== user.firstName) patch.firstName = firstName
  if (lastName !== user.lastName) patch.lastName = lastName
  if (phone !== user.phone) patch.phone = phone
  if (dateOfBirth !== user.dateOfBirth) patch.dateOfBirth = dateOfBirth
  if (country !== user.country) patch.country = country
  return patch
}

function parseFieldErrors(message: string): Record<string, string> {
  const out: Record<string, string> = {}
  for (const part of message.split('; ')) {
    const i = part.indexOf(': ')
    if (i > 0) out[part.slice(0, i)] = part.slice(i + 2)
  }
  return out
}

const toDataUrl = (file: File) =>
  new Promise<string>((res, rej) => {
    const r = new FileReader()
    r.onload = () => res(r.result as string)
    r.onerror = rej
    r.readAsDataURL(file)
  })

interface Props {
  user: IUser
  countries: ICountry[]
  avatarVersion: number
  onUserChange: (u: IUser) => void
  onAvatarChange: (u: IUser) => void
}

export default function ProfileDetails({ user, countries, avatarVersion, onUserChange, onAvatarChange }: Props) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [form, setForm] = useState<IProfileForm>(() => toForm(user))
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)
  const [avatarBusy, setAvatarBusy] = useState(false)

  const initials = `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase()
  const patch = buildPatch(user, form)
  const isDirty = Object.keys(patch).length > 0

  function setField(name: keyof IProfileForm, value: string) {
    setForm((f) => ({ ...f, [name]: value }))
    setErrors((e) => {
      if (!e[name]) return e
      const rest = { ...e }
      delete rest[name]
      return rest
    })
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const local: Record<string, string> = {}
    if (!form.firstName.trim()) local.firstName = 'First name is required'
    if (!form.lastName.trim()) local.lastName = 'Last name is required'
    if (Object.keys(local).length) {
      setErrors(local)
      return
    }
    setSaving(true)
    try {
      const updated = await updateProfile(patch)
      onUserChange(updated)
      setForm(toForm(updated))
      setErrors({})
      toast.success('Profile updated')
    } catch (err) {
      const { code, message } = getApiError(err)
      if (code === 'VALIDATION_ERROR') {
        const fields = parseFieldErrors(message)
        if (Object.keys(fields).length) setErrors(fields)
        else toast.error(message)
      } else {
        toast.error(message)
      }
    } finally {
      setSaving(false)
    }
  }

  function handleDiscard() {
    setForm(toForm(user))
    setErrors({})
  }

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.target
    const file = input.files?.[0]
    if (!file) return
    if (!AVATAR_TYPES.includes(file.type)) {
      toast.error('Please choose a PNG, JPG or WebP image.')
    } else if (file.size > MAX_AVATAR_BYTES) {
      toast.error('Image must be 1 MB or smaller.')
    } else {
      setAvatarBusy(true)
      try {
        onAvatarChange(await uploadAvatar(await toDataUrl(file)))
        toast.success('Photo updated')
      } catch (err) {
        const { code, message } = getApiError(err)
        toast.error(code === 'PAYLOAD_TOO_LARGE' ? 'Image must be 1 MB or smaller.' : message)
      } finally {
        setAvatarBusy(false)
      }
    }
    input.value = ''
  }

  async function handleRemove() {
    setAvatarBusy(true)
    try {
      onAvatarChange(await removeAvatar())
      toast.success('Photo removed')
    } catch (err) {
      toast.error(getApiError(err).message)
    } finally {
      setAvatarBusy(false)
    }
  }

  const error = (name: string) => (errors[name] ? <p className="field__error">{errors[name]}</p> : null)

  return (
    <section className="profile-details">
      <h1>Profile</h1>
      <p className="profile-details__sub">Update your personal information. Changes apply to your next order.</p>

      <div className="photo-card">
        <div className="avatar avatar--lg">
          {user.hasAvatar ? <img src={`${AVATAR_URL}?v=${avatarVersion}`} alt="" /> : initials}
        </div>
        <div className="photo-card__info">
          <h2>Profile photo</h2>
          <p>PNG, JPG or WebP, up to 1 MB.</p>
        </div>
        <div className="photo-card__actions">
          <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" onChange={handleFile} />
          <button type="button" className="btn btn--sm" disabled={avatarBusy} onClick={() => fileRef.current?.click()}>
            Upload photo
          </button>
          <button type="button" className="photo-card__remove" disabled={avatarBusy || !user.hasAvatar} onClick={handleRemove}>
            Remove
          </button>
        </div>
      </div>

      <form className="profile-form" onSubmit={handleSubmit}>
        <div className="profile-form__grid">
          <div className="field">
            <label htmlFor="pf-first">First name</label>
            <input id="pf-first" className="input" value={form.firstName} onChange={(e) => setField('firstName', e.target.value)} />
            {error('firstName')}
          </div>
          <div className="field">
            <label htmlFor="pf-last">Last name</label>
            <input id="pf-last" className="input" value={form.lastName} onChange={(e) => setField('lastName', e.target.value)} />
            {error('lastName')}
          </div>
          <div className="field profile-form__full">
            <label htmlFor="pf-email">Email</label>
            <input id="pf-email" type="email" className="input" value={user.email} readOnly />
          </div>
          <div className="field">
            <label htmlFor="pf-phone">Phone</label>
            <input id="pf-phone" type="tel" className="input" placeholder="+919876543210" value={form.phone} onChange={(e) => setField('phone', e.target.value)} />
            {error('phone')}
          </div>
          <div className="field">
            <label htmlFor="pf-dob">Date of birth</label>
            <input id="pf-dob" type="date" className="input" value={form.dateOfBirth} onChange={(e) => setField('dateOfBirth', e.target.value)} />
            {error('dateOfBirth')}
          </div>
          <div className="field">
            <label htmlFor="pf-country">Country</label>
            <select id="pf-country" className="input" value={form.country} onChange={(e) => setField('country', e.target.value)}>
              <option value="">Select country</option>
              {countries.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name}
                </option>
              ))}
            </select>
            {error('country')}
          </div>
        </div>

        <div className="profile-form__actions">
          <button type="submit" className="btn btn--gold btn--lg-pill" disabled={!isDirty || saving}>
            Save changes
          </button>
          <button type="button" className="btn btn--lg-pill" onClick={handleDiscard} disabled={!isDirty || saving}>
            Discard
          </button>
        </div>
      </form>
    </section>
  )
}
