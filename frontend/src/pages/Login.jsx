import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { Check, Eye, EyeOff, LockKeyhole, Mail, Smartphone } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function parseIdentifier(value) {
  const trimmed = value.trim()
  if (EMAIL_PATTERN.test(trimmed)) return { type: 'email', value: trimmed.toLowerCase() }
  if (/^[\d +()-]+$/.test(trimmed)) {
    let digits = trimmed.replace(/\D/g, '')
    if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1)
    else if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2)
    if (/^[6-9]\d{9}$/.test(digits)) return { type: 'phone', value: `+91${digits}` }
  }
  return null
}

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const reduceMotion = useReducedMotion()
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const parsed = parseIdentifier(identifier)

  async function submit(event) {
    event.preventDefault()
    if (loading) return
    setError('')
    const nextErrors = {}
    if (!parsed) nextErrors.identifier = 'Enter a valid email address or 10-digit Indian mobile number.'
    if (!password) nextErrors.password = 'Enter your password.'
    setFieldErrors(nextErrors)
    if (Object.keys(nextErrors).length) return
    setLoading(true)
    try {
      const data = await login({ [parsed.type]: parsed.value }, password)
      const redirect = sessionStorage.getItem('redirect_after_login')
      sessionStorage.removeItem('redirect_after_login')
      const customerPath = redirect?.startsWith('/') && !redirect.startsWith('//') ? redirect : '/'
      navigate(data.user?.role === 'ADM' ? '/admin' : data.user?.role === 'DLV' ? '/delivery' : customerPath, { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-shell min-h-screen min-w-0 px-3 py-5 sm:px-4 sm:py-12">
      <motion.section initial={reduceMotion ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="auth-panel mx-auto grid min-h-0 w-full min-w-0 max-w-5xl overflow-hidden rounded-[18px] bg-white shadow-[0_24px_70px_rgba(18,45,29,.14)] sm:min-h-[680px] sm:rounded-[24px] lg:grid-cols-2">
        <aside className="auth-story hidden p-10 text-white lg:flex lg:flex-col">
          <img src="/icons/ChatGPT%20Image%20Jul%2019,%202026,%2008_29_50%20AM.png" alt="RJ Agri Mart" className="h-20 w-20 rounded-2xl bg-white object-contain p-2" />
          <div className="mt-auto">
            <p className="text-sm font-bold uppercase tracking-[.2em] text-[#f0c85a]">Welcome back</p>
            <h1 className="mt-4 text-5xl font-black leading-[1.06]">Better farming starts here.</h1>
            <p className="mt-5 max-w-sm leading-7 text-white/75">Trusted products, transparent prices, and dependable delivery for every growing season.</p>
          </div>
        </aside>
        <div className="flex min-w-0 flex-col justify-center p-5 sm:p-12">
          <div className="mb-6 flex min-w-0 items-center gap-3 sm:mb-8 lg:hidden">
            <img src="/icons/ChatGPT%20Image%20Jul%2019,%202026,%2008_29_50%20AM.png" alt="" className="h-12 w-12 shrink-0 object-contain" />
            <span className="min-w-0 font-black text-[#173524]">RJ Agri Mart</span>
          </div>
          <p className="text-sm font-bold text-[#168344]">CUSTOMER SIGN IN</p>
          <h2 className="mt-2 text-3xl font-black text-[#11251a] sm:text-4xl">Good to see you.</h2>
          <p className="mt-3 text-[#647067]">Sign in to shop and manage your orders.</p>
          {error && <div role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">{error}</div>}
          <form onSubmit={submit} noValidate className="mt-7 min-w-0 space-y-5">
            <div className="min-w-0">
              <label htmlFor="login-identifier" className="mb-2 block text-sm font-bold">Email address or mobile number</label>
              <div className="relative min-w-0">
                <span className={`pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 ${fieldErrors.identifier ? 'text-red-600' : parsed ? 'text-[#168344]' : 'text-[#7a847d]'}`}>
                  {parsed?.type === 'phone' ? <Smartphone size={19} /> : <Mail size={19} />}
                </span>
                <input id="login-identifier" type="text" inputMode="email" value={identifier}
                  onChange={(event) => { setIdentifier(event.target.value); setFieldErrors((old) => ({ ...old, identifier: '' })); setError('') }}
                  autoComplete="username" aria-invalid={Boolean(fieldErrors.identifier)}
                  aria-describedby={fieldErrors.identifier ? 'identifier-error' : 'identifier-help'}
                  className={`block min-h-14 w-full min-w-0 rounded-xl border py-3.5 pl-12 pr-12 outline-none transition focus:ring-4 ${fieldErrors.identifier ? 'border-red-400 focus:border-red-500 focus:ring-red-100' : parsed ? 'border-[#75b98c] focus:border-[#168344] focus:ring-[#168344]/10' : 'border-[#d8ddd5] focus:border-[#168344] focus:ring-[#168344]/10'}`} />
                {parsed && <Check size={18} aria-hidden="true" className="absolute right-4 top-1/2 -translate-y-1/2 text-[#168344]" />}
              </div>
              {fieldErrors.identifier
                ? <p id="identifier-error" className="mt-2 text-sm font-medium text-red-700">{fieldErrors.identifier}</p>
                : <p id="identifier-help" className="mt-2 text-xs text-[#647067]">{parsed ? `Ready to sign in with ${parsed.type === 'phone' ? 'mobile' : 'email'}.` : 'Use your registered email or Indian mobile number.'}</p>}
            </div>
            <div className="min-w-0">
              <label htmlFor="login-password" className="mb-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-sm font-bold">
                Password <Link to="/forgot-password" className="font-semibold text-[#168344]">Forgot password?</Link>
              </label>
              <div className="relative min-w-0">
                <LockKeyhole size={19} aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#7a847d]" />
                <input id="login-password" type={show ? 'text' : 'password'} value={password}
                  onChange={(event) => { setPassword(event.target.value); setFieldErrors((old) => ({ ...old, password: '' })); setError('') }}
                  autoComplete="current-password" aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={fieldErrors.password ? 'password-error' : undefined}
                  className={`block min-h-14 w-full min-w-0 rounded-xl border py-3.5 pl-12 pr-14 outline-none focus:ring-4 ${fieldErrors.password ? 'border-red-400 focus:border-red-500 focus:ring-red-100' : 'border-[#d8ddd5] focus:border-[#168344] focus:ring-[#168344]/10'}`} />
                <button type="button" onClick={() => setShow((value) => !value)} aria-pressed={show} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-1.5 top-1/2 flex min-h-11 min-w-11 -translate-y-1/2 items-center justify-center rounded-lg text-[#168344] hover:bg-[#eaf5ed] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#168344]">
                  {show ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              {fieldErrors.password && <p id="password-error" className="mt-2 text-sm font-medium text-red-700">{fieldErrors.password}</p>}
            </div>
            <button disabled={loading} className="flex min-h-14 w-full items-center justify-center gap-2 rounded-xl bg-[#137a3e] py-4 font-black text-white shadow-[0_10px_24px_rgba(19,122,62,.22)] transition hover:bg-[#0d6332] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#168344]/25 disabled:cursor-not-allowed disabled:bg-[#7da48b] disabled:shadow-none">
              {loading && <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white motion-reduce:animate-none" />}
              {loading ? 'Signing in…' : 'Sign in securely'}
            </button>
          </form>
          <div className="my-7 h-px bg-[#e5e9e3]" />
          <p className="text-center text-sm leading-6 text-[#647067]">New to RJ Agri Mart? <Link to="/signup" className="font-black text-[#137a3e]">Create an account</Link></p>
          <p className="mt-6 text-center text-xs leading-5 text-[#7a847d]">By continuing, you agree to our <Link to="/terms" className="underline">Terms</Link> and <Link to="/privacy" className="underline">Privacy Policy</Link>.</p>
        </div>
      </motion.section>
    </main>
  )
}
