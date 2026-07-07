import { useState } from 'react'
import { useNavigate, useLocation, Link, Navigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
}

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
}

function EyeIcon({ open }) {
  return open ? (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
    </svg>
  ) : (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  )
}

function PasswordInput({ id, name, value, onChange, placeholder, error, label }) {
  const [show, setShow] = useState(false)
  return (
    <div className="space-y-1.5">
      {label && <label htmlFor={id} className="block text-sm font-medium text-eco-800">{label}</label>}
      <div className="relative">
        <input
          id={id}
          name={name}
          type={show ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`w-full px-4 py-3 pr-11 rounded-xl border bg-white/90 text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-eco-400 focus:border-eco-400 input-glow ${
            error ? 'border-red-400 focus:ring-red-300 focus:border-red-400' : 'border-beige-300 hover:border-eco-200'
          }`}
        />
        <button
          type="button"
          onClick={() => setShow(s => !s)}
          tabIndex={-1}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-eco-600 transition-colors"
        >
          <EyeIcon open={show} />
        </button>
      </div>
      {error && <p className="text-xs text-red-500 mt-0.5">{error}</p>}
    </div>
  )
}

export default function Login() {
  const { login, register, completeRegistration, registerWithPhone, completeRegistrationViaPhone, user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [tab, setTab] = useState('login')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(location.state?.message || '')
  const [loading, setLoading] = useState(false)

  const [loginForm, setLoginForm] = useState({ email: '', password: '' })
  const [loginIdentifier, setLoginIdentifier] = useState('')
  const [regForm, setRegForm] = useState({ email: '', full_name: '', phone: '', password: '', confirm_password: '' })
  const [errors, setErrors] = useState({})
  const [regStep, setRegStep] = useState('form')
  const [channel, setChannel] = useState('email')
  const [otp, setOtp] = useState('')
  const [agreedToTerms, setAgreedToTerms] = useState(false)

  function getHomeRoute(role) {
    if (role === 'ADM') return '/admin'
    if (role === 'DLV') return '/delivery'
    return '/'
  }

  if (user) {
    const redirectTo = sessionStorage.getItem('redirect_after_login')
    if (redirectTo) { sessionStorage.removeItem('redirect_after_login'); return <Navigate to={redirectTo} replace /> }
    return <Navigate to={getHomeRoute(user.role)} replace />
  }

  function handleLogin(e) {
    e.preventDefault()
    setError('')
    if (!loginIdentifier) { setError('Email or phone number is required'); return }
    if (!loginForm.password) { setError('Password is required'); return }
    const isEmail = loginIdentifier.includes('@')
    setLoading(true)
    login(isEmail ? loginIdentifier : null, loginForm.password, isEmail ? null : loginIdentifier)
      .then(d => {
        const redirectTo = sessionStorage.getItem('redirect_after_login')
        if (redirectTo) { sessionStorage.removeItem('redirect_after_login'); navigate(redirectTo, { replace: true }) }
        else navigate(getHomeRoute(d.user?.role), { replace: true })
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }

  async function handleSendOtp(e) {
    e.preventDefault()
    setError(''); setErrors({})
    const errs = {}
    if (!regForm.email) errs.email = 'Email is required'
    if (!regForm.full_name) errs.full_name = 'Full name is required'
    if (!regForm.password) errs.password = 'Password is required'
    if (regForm.password !== regForm.confirm_password) errs.confirm_password = 'Passwords do not match'
    if (!agreedToTerms) errs.agreedToTerms = 'You must agree to the Terms of Service and Privacy Policy'
    if (Object.keys(errs).length) { setErrors(errs); return }
    setLoading(true)
    const payload = { email: regForm.email, full_name: regForm.full_name, phone: regForm.phone, password: regForm.password, confirm_password: regForm.confirm_password, accepted_terms: true }
    try {
      if (channel === 'phone') {
        await registerWithPhone({ ...payload })
      } else {
        await register({ ...payload })
      }
      setRegStep('otp')
    } catch (err) { setError(err.message) }
    setLoading(false)
  }

  async function handleCompleteRegistration(e) {
    e.preventDefault()
    setError('')
    if (!otp || otp.length !== 6) { setError('Please enter the 6-digit OTP'); return }
    setLoading(true)
    try {
      if (channel === 'phone') {
        await completeRegistrationViaPhone(regForm.phone, otp)
      } else {
        await completeRegistration(regForm.email, otp)
      }
      setTab('login'); setError(''); setSuccess('Registration complete! Please log in.')
      setRegStep('form'); setOtp(''); setChannel('email'); setAgreedToTerms(false)
      setRegForm({ email: '', full_name: '', phone: '', password: '', confirm_password: '' })
    } catch (err) { setError(err.message) }
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex">

      {/* ── Left panel (decorative, hidden on mobile) ── */}
      <div className="hidden lg:flex lg:w-[52%] relative overflow-hidden bg-gradient-to-br from-eco-900 via-eco-800 to-eco-900 flex-col items-center justify-center p-12">
        {/* Patterns */}
        <div className="absolute inset-0 opacity-[0.05] bg-[linear-gradient(rgba(255,255,255,0.2)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.2)_1px,transparent_1px)] bg-[size:40px_40px]" />
        <div className="absolute top-0 right-0 w-80 h-80 rounded-full bg-eco-600/20 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-72 h-72 rounded-full bg-gold-500/15 blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-eco-700/10 blur-3xl" />

        {/* Floating leaves */}
        {[
          { top: '10%', left: '15%', delay: 0 }, { top: '70%', right: '10%', delay: 1 },
          { top: '40%', left: '5%', delay: 2 }, { bottom: '15%', left: '25%', delay: 0.5 },
          { top: '20%', right: '20%', delay: 1.5 },
        ].map((s, i) => (
          <motion.div
            key={i}
            className="absolute text-eco-300/30 text-3xl pointer-events-none"
            style={s}
            animate={{ y: [-8, 8], rotate: [-6, 6] }}
            transition={{ duration: 4 + i, repeat: Infinity, ease: 'easeInOut', delay: s.delay }}
          >
            🌿
          </motion.div>
        ))}

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="relative z-10 text-center max-w-md"
        >
          <Link to="/" className="inline-block mb-8">
            <span className="text-5xl font-display font-bold gradient-text-gold">Grow Nest</span>
          </Link>

          <h2 className="font-display text-3xl lg:text-4xl text-white mb-4 leading-tight">
            Eco-Friendly Products for a Greener Tomorrow
          </h2>
          <p className="text-eco-100/70 text-base leading-relaxed mb-10">
            Join thousands of businesses choosing sustainable paper products from India's most trusted manufacturer.
          </p>

          {/* Feature pills */}
          <div className="flex flex-wrap justify-center gap-3">
            {['100% Biodegradable', 'Bulk Orders Welcome', 'Fast Dispatch', 'Premium Quality'].map(f => (
              <span key={f} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 border border-white/15 text-sm text-eco-100/80 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-eco-400" />
                {f}
              </span>
            ))}
          </div>

          {/* Stats row */}
          <div className="mt-10 grid grid-cols-3 gap-4">
            {[
              { value: '500+', label: 'Partners' },
              { value: '10+', label: 'Yrs Experience' },
              { value: '98%', label: 'Satisfaction' },
            ].map(s => (
              <div key={s.label} className="rounded-2xl bg-white/8 border border-white/10 p-3 text-center">
                <p className="text-2xl font-bold text-white">{s.value}</p>
                <p className="text-[11px] text-eco-100/60 mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* ── Right panel (form) ── */}
      <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-[#f8fff8] via-[#faf8f2] to-[#f0f7f0] p-6 sm:p-10">
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          {/* Mobile brand */}
          <div className="lg:hidden text-center mb-8">
            <Link to="/">
              <span className="text-4xl font-display font-bold gradient-text-eco">Grow Nest</span>
            </Link>
            <p className="text-gray-500 mt-1 text-sm">Eco-Friendly Paper Products</p>
          </div>

          <div className="mb-6">
            <h1 className="text-2xl font-bold text-eco-900">
              {tab === 'login' ? 'Welcome back' : 'Create an account'}
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              {tab === 'login' ? 'Sign in to your Grow Nest account' : 'Join Grow Nest today — it\'s free'}
            </p>
          </div>

          {/* Tabs */}
          <div className="flex rounded-2xl border border-beige-200 bg-white/80 p-1 mb-6">
            {['login', 'register'].map(t => (
              <button
                key={t}
                onClick={() => { setTab(t); setError(''); setErrors({}); setRegStep('form'); setOtp(''); setAgreedToTerms(false) }}
                className={`flex-1 py-2.5 text-sm font-semibold rounded-xl transition-all ${
                  tab === t
                    ? 'bg-gradient-to-r from-eco-500 to-eco-700 text-white shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {t === 'login' ? 'Sign In' : 'Register'}
              </button>
            ))}
          </div>

          {/* Alerts */}
          <AnimatePresence mode="wait">
            {success && (
              <motion.div key="success" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="flex items-start gap-3 text-sm p-3.5 rounded-xl mb-5 bg-eco-50 text-eco-700 border border-eco-200"
              >
                <span className="text-lg">✅</span>
                {success}
              </motion.div>
            )}
            {error && (
              <motion.div key="error" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="flex items-start gap-3 text-sm p-3.5 rounded-xl mb-5 bg-red-50 text-red-600 border border-red-200"
              >
                <span className="text-lg">⚠️</span>
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Forms */}
          <AnimatePresence mode="wait">
            {tab === 'login' ? (
              <motion.form
                key="login"
                variants={stagger} initial="hidden" animate="show"
                onSubmit={handleLogin}
                className="space-y-4"
              >
                <motion.div variants={fadeUp}>
                  <Input label="Email or Phone number" name="login-identifier" type="text" value={loginIdentifier}
                    onChange={e => setLoginIdentifier(e.target.value)} placeholder="you@example.com / +91 98765 43210"
                  />
                </motion.div>

                <motion.div variants={fadeUp}>
                  <PasswordInput
                    id="login-password" name="password" label="Password"
                    value={loginForm.password}
                    onChange={e => setLoginForm({ ...loginForm, password: e.target.value })}
                    placeholder="••••••••"
                  />
                </motion.div>

                <motion.div variants={fadeUp} className="flex justify-end">
                  <Link to="/forgot-password" className="text-sm text-eco-600 hover:text-eco-700 font-medium hover:underline">
                    Forgot password?
                  </Link>
                </motion.div>

                <motion.div variants={fadeUp}>
                  <Button type="submit" className="w-full !py-3 !text-base" loading={loading}>
                    {loading ? 'Signing in…' : 'Sign In'}
                  </Button>
                </motion.div>

                <motion.div variants={fadeUp} className="text-center text-sm text-gray-500">
                  Don&apos;t have an account?{' '}
                  <button type="button" onClick={() => { setTab('register'); setError('') }} className="text-eco-600 font-semibold hover:text-eco-700">
                    Register here
                  </button>
                </motion.div>
              </motion.form>

            ) : regStep === 'form' ? (
              <motion.form
                key="register"
                variants={stagger} initial="hidden" animate="show"
                onSubmit={handleSendOtp}
                className="space-y-4"
              >
                <motion.div variants={fadeUp}>
                  <Input label="Full Name" name="full_name" value={regForm.full_name}
                    onChange={e => setRegForm({ ...regForm, full_name: e.target.value })}
                    error={errors.full_name} placeholder="John Doe"
                  />
                </motion.div>
                <motion.div variants={fadeUp}>
                  <Input label="Email address" name="email" type="email" value={regForm.email}
                    onChange={e => setRegForm({ ...regForm, email: e.target.value })}
                    error={errors.email} placeholder="you@example.com"
                  />
                </motion.div>
                <motion.div variants={fadeUp}>
                  <Input label="Phone (optional)" name="phone" type="tel" value={regForm.phone}
                    onChange={e => setRegForm({ ...regForm, phone: e.target.value })} placeholder="+91 98765 43210"
                  />
                </motion.div>

                {/* Channel toggle */}
                <motion.div variants={fadeUp}>
                  <label className="block text-sm font-medium text-eco-800 mb-2">Verify via</label>
                  <div className="flex rounded-xl border border-beige-200 bg-white/80 p-0.5">
                    <button
                      type="button"
                      onClick={() => setChannel('email')}
                      className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${
                        channel === 'email'
                          ? 'bg-gradient-to-r from-eco-500 to-eco-700 text-white shadow-sm'
                          : 'text-gray-500 hover:text-gray-700'
                      }`}
                    >
                      <span className="mr-1">📧</span> Email
                    </button>
                    <button
                      type="button"
                      onClick={() => setChannel('phone')}
                      className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${
                        channel === 'phone'
                          ? 'bg-gradient-to-r from-eco-500 to-eco-700 text-white shadow-sm'
                          : 'text-gray-500 hover:text-gray-700'
                      }`}
                    >
                      <span className="mr-1">📱</span> SMS
                    </button>
                  </div>
                </motion.div>

                <motion.div variants={fadeUp}>
                  <PasswordInput id="reg-pass" name="password" label="Password"
                    value={regForm.password}
                    onChange={e => setRegForm({ ...regForm, password: e.target.value })}
                    error={errors.password} placeholder="Minimum 8 characters"
                  />
                </motion.div>
                <motion.div variants={fadeUp}>
                  <PasswordInput id="reg-confirm" name="confirm_password" label="Confirm Password"
                    value={regForm.confirm_password}
                    onChange={e => setRegForm({ ...regForm, confirm_password: e.target.value })}
                    error={errors.confirm_password} placeholder="Repeat your password"
                  />
                </motion.div>

                <motion.div variants={fadeUp}>
                  <label className="flex items-start gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={agreedToTerms}
                      onChange={e => { setAgreedToTerms(e.target.checked); setErrors(prev => ({ ...prev, agreedToTerms: '' })) }}
                      className="mt-0.5 h-4 w-4 rounded border-beige-300 text-eco-600 focus:ring-eco-400 focus:ring-offset-0 cursor-pointer"
                    />
                    <span className="text-sm text-gray-500 group-hover:text-gray-700 transition-colors select-none">
                      I agree to the{' '}
                      <Link to="/terms" target="_blank" rel="noopener noreferrer" className="text-eco-600 font-medium hover:text-eco-700 hover:underline cursor-pointer">
                        Terms of Service
                      </Link>
                      {' '}and{' '}
                      <Link to="/privacy" target="_blank" rel="noopener noreferrer" className="text-eco-600 font-medium hover:text-eco-700 hover:underline cursor-pointer">
                        Privacy Policy
                      </Link>
                    </span>
                  </label>
                  {errors.agreedToTerms && <p className="text-xs text-red-500 mt-1 ml-7">{errors.agreedToTerms}</p>}
                </motion.div>

                <motion.div variants={fadeUp}>
                  <Button type="submit" className="w-full !py-3 !text-base" loading={loading}>
                    {loading ? 'Sending OTP…' : `Send OTP via ${channel === 'email' ? 'Email' : 'SMS'}`}
                  </Button>
                </motion.div>
              </motion.form>

            ) : (
              <motion.div
                key="otp"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-5"
              >
                <div className="text-center py-4">
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center text-3xl mx-auto mb-3 ${channel === 'email' ? 'bg-eco-100' : 'bg-primary-100'}`}>
                    {channel === 'email' ? '📧' : '📱'}
                  </div>
                  <h3 className="font-semibold text-eco-900 text-lg">
                    {channel === 'email' ? 'Check your email' : 'Check your phone'}
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">
                    We sent a 6-digit code to{' '}
                    <strong className="text-eco-700">
                      {channel === 'email' ? regForm.email : regForm.phone}
                    </strong>
                  </p>
                </div>

                <form onSubmit={handleCompleteRegistration} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-eco-800 mb-1.5">OTP Code</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={otp}
                      onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="000000"
                      maxLength={6}
                      className="w-full px-4 py-3 rounded-xl border border-beige-300 bg-white text-center text-2xl font-bold tracking-[0.5em] text-eco-900 focus:outline-none focus:ring-2 focus:ring-eco-400 focus:border-eco-400 transition-all"
                    />
                  </div>
                  <Button type="submit" className="w-full !py-3 !text-base" loading={loading}>
                    {loading ? 'Verifying…' : 'Complete Registration'}
                  </Button>
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    className="w-full text-sm text-eco-600 hover:text-eco-700 font-medium hover:underline text-center"
                    disabled={loading}
                  >
                    Didn&apos;t receive it? Resend OTP
                  </button>
                  <button
                    type="button"
                    onClick={() => { setChannel(channel === 'email' ? 'phone' : 'email'); setRegStep('form'); setOtp(''); setError('') }}
                    className="w-full text-xs text-gray-400 hover:text-gray-600 text-center"
                    disabled={loading}
                  >
                    Switch to {channel === 'email' ? 'SMS' : 'Email'} verification
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>

          <p className="mt-8 text-center text-xs text-gray-400">
            By continuing, you agree to Grow Nest&apos;s{' '}
            <Link to="/terms" className="text-eco-600 hover:text-eco-700 hover:underline font-medium">Terms of Service</Link>
            {' '}and{' '}
            <Link to="/privacy" className="text-eco-600 hover:text-eco-700 hover:underline font-medium">Privacy Policy</Link>.
          </p>
        </motion.div>
      </div>
    </div>
  )
}
