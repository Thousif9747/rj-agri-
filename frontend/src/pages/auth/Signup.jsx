import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { useAuth } from '../../context/AuthContext'

const fieldClass = 'w-full rounded-xl border border-[#d8ddd5] bg-white px-4 py-3.5 text-[#14251b] outline-none transition focus:border-[#168344] focus:ring-4 focus:ring-[#168344]/10'

export default function Signup() {
  const { registerWithPhone } = useAuth()
  const navigate = useNavigate()
  const reduced = useReducedMotion()
  const [form, setForm] = useState({ full_name: '', email: '', phone: '', password: '', confirm_password: '', terms: false })
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const update = e => setForm(v => ({ ...v, [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  async function submit(e) {
    e.preventDefault()
    if (form.full_name.trim().length < 2) return setError('Please enter your full name.')
    if (form.password.length < 8) return setError('Password must be at least 8 characters.')
    if (form.password !== form.confirm_password) return setError('Passwords do not match.')
    if (!form.terms) return setError('Please accept the Terms and Privacy Policy.')
    setLoading(true); setError('')
    try {
      const payload = { full_name: form.full_name.trim(), email: form.email.trim(), phone: form.phone.trim(), password: form.password, confirm_password: form.confirm_password, accepted_terms: true }
      const result = await registerWithPhone(payload)
      navigate('/verify-email', { replace: true, state: { channel: 'phone', phone: result.phone, maskedPhone: `+91 ••••••${result.phone.slice(-4)}`, email: form.email.trim(), registration: true, registrationPayload: payload, testOtp: result.test_otp } })
    } catch (err) { setError(err.message) } finally { setLoading(false) }
  }

  return (
    <main className="auth-shell min-h-screen px-4 py-8 sm:py-12">
      <motion.section initial={reduced ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="auth-panel mx-auto grid w-full max-w-5xl overflow-hidden rounded-[24px] bg-white shadow-[0_24px_70px_rgba(18,45,29,.14)] lg:grid-cols-[.82fr_1.18fr]">
        <aside className="auth-story hidden p-10 text-white lg:flex lg:flex-col">
          <img src="/icons/ChatGPT%20Image%20Jul%2019,%202026,%2008_29_50%20AM.png" alt="RJ Agri Mart" className="h-20 w-20 rounded-2xl bg-white object-contain p-2" />
          <div className="mt-auto">
            <p className="text-sm font-bold uppercase tracking-[.2em] text-[#f0c85a]">Grow with confidence</p>
            <h1 className="mt-4 text-4xl font-black leading-tight">Farm essentials, delivered with care.</h1>
            <p className="mt-4 text-sm leading-6 text-white/75">Create your account to shop trusted products, track every order, and reorder in seconds.</p>
          </div>
        </aside>
        <div className="p-6 sm:p-10 lg:p-12">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <img src="/icons/ChatGPT%20Image%20Jul%2019,%202026,%2008_29_50%20AM.png" alt="" className="h-12 w-12 object-contain" />
            <span className="font-bold text-[#173524]">RJ Agri Mart</span>
          </div>
          <p className="text-sm font-bold text-[#168344]">CREATE ACCOUNT</p>
          <h2 className="mt-2 text-3xl font-black text-[#11251a]">Join RJ Agri Mart</h2>
          <p className="mt-2 text-sm text-[#647067]">Your trusted agricultural marketplace is one step away.</p>
          {error && <div role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700">{error}</div>}
          <form onSubmit={submit} className="mt-7 grid gap-5 sm:grid-cols-2">
            <label className="sm:col-span-2"><span className="mb-2 block text-sm font-bold">Full name</span><input className={fieldClass} name="full_name" value={form.full_name} onChange={update} autoComplete="name" required /></label>
            <label><span className="mb-2 block text-sm font-bold">Email address</span><input className={fieldClass} name="email" type="email" value={form.email} onChange={update} autoComplete="email" required aria-describedby="email-help" /><small id="email-help" className="mt-2 block text-[#647067]">Use this email to sign in and receive order confirmations and delivery updates.</small></label>
            <label><span className="mb-2 block text-sm font-bold">Mobile number</span><input className={fieldClass} name="phone" value={form.phone} onChange={update} autoComplete="tel" inputMode="tel" required aria-describedby="phone-help" /><small id="phone-help" className="mt-2 block text-[#647067]">We’ll verify this number before creating your account.</small></label>
            <label><span className="mb-2 block text-sm font-bold">Password</span><input className={fieldClass} name="password" type={show ? 'text' : 'password'} value={form.password} onChange={update} autoComplete="new-password" required /></label>
            <label><span className="mb-2 block text-sm font-bold">Confirm password</span><input className={fieldClass} name="confirm_password" type={show ? 'text' : 'password'} value={form.confirm_password} onChange={update} autoComplete="new-password" required /></label>
            <label className="flex min-h-11 items-center gap-3 text-sm sm:col-span-2"><input type="checkbox" checked={show} onChange={() => setShow(v => !v)} className="h-5 w-5 accent-[#168344]" /> Show passwords</label>
            <label className="flex items-start gap-3 text-sm leading-5 sm:col-span-2"><input name="terms" type="checkbox" checked={form.terms} onChange={update} className="mt-1 accent-[#168344]" /><span>I agree to the <Link className="font-bold text-[#168344]" to="/terms">Terms</Link> and <Link className="font-bold text-[#168344]" to="/privacy">Privacy Policy</Link>.</span></label>
            <button disabled={loading} className="rounded-xl bg-[#137a3e] px-5 py-4 font-black text-white shadow-[0_10px_24px_rgba(19,122,62,.22)] transition hover:bg-[#0d6332] focus-visible:outline focus-visible:outline-4 focus-visible:outline-[#137a3e]/30 disabled:opacity-60 sm:col-span-2">{loading ? 'Sending verification code…' : 'Continue to mobile verification'}</button>
          </form>
          <p className="mt-6 text-center text-sm text-[#647067]">Already registered? <Link to="/login" className="font-black text-[#137a3e]">Sign in</Link></p>
        </div>
      </motion.section>
    </main>
  )
}
