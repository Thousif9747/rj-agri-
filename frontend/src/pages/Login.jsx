  import { useState } from 'react'
  import { useNavigate, useLocation, Link } from 'react-router-dom'
  import { motion } from 'framer-motion'
  import { useAuth } from '../context/AuthContext'
  import Input from '../components/ui/Input'
  import Button from '../components/ui/Button'
  import Card from '../components/ui/Card'

  export default function Login() {
    const { login, register, completeRegistration, user } = useAuth()
    const navigate = useNavigate()
    const location = useLocation()
    const [tab, setTab] = useState('login')
    const [error, setError] = useState(location.state?.message ? '' : '')
    const [success, setSuccess] = useState(location.state?.message || '')
    const [loading, setLoading] = useState(false)

    const [loginForm, setLoginForm] = useState({ email: '', password: '' })
    const [regForm, setRegForm] = useState({ email: '', full_name: '', phone: '', password: '', confirm_password: '' })
    const [errors, setErrors] = useState({})
    const [regStep, setRegStep] = useState('form')  // 'form' | 'otp'
    const [otp, setOtp] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [showRegPassword, setShowRegPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)

    function getHomeRoute(userRole) {
      if (userRole === 'ADM') return '/admin'
      if (userRole === 'DLV') return '/delivery'
      return '/'
    }

    if (user) {
      const redirectTo = sessionStorage.getItem('redirect_after_login')
      if (redirectTo) {
        sessionStorage.removeItem('redirect_after_login')
        navigate(redirectTo, { replace: true })
      } else {
        navigate(getHomeRoute(user.role), { replace: true })
      }
    }

    function handleLogin(e) {
      e.preventDefault()
      setError('')
      if (!loginForm.email || !loginForm.password) { setError('All fields are required'); return }
      setLoading(true)
      login(loginForm.email, loginForm.password)
        .then(d => {
          const redirectTo = sessionStorage.getItem('redirect_after_login')
          if (redirectTo) {
            sessionStorage.removeItem('redirect_after_login')
            navigate(redirectTo, { replace: true })
          } else {
            navigate(getHomeRoute(d.user?.role), { replace: true })
          }
        })
        .catch(e => setError(e.message))
        .finally(() => setLoading(false))
    }

    async function handleSendOtp(e) {
      e.preventDefault()
      setError('')
      setErrors({})
      const errs = {}
      if (!regForm.email) errs.email = 'Email is required'
      if (!regForm.full_name) errs.full_name = 'Full name is required'
      if (!regForm.password) errs.password = 'Password is required'
      if (regForm.password !== regForm.confirm_password) errs.confirm_password = 'Passwords do not match'
      if (Object.keys(errs).length) { setErrors(errs); return }
      setLoading(true)
      try {
        await register({
          email: regForm.email,
          full_name: regForm.full_name,
          phone: regForm.phone,
          password: regForm.password,
          confirm_password: regForm.confirm_password,
        })
        setRegStep('otp')
        setError('')
      } catch (err) {
        setError(err.message)
      }
      setLoading(false)
    }

    async function handleCompleteRegistration(e) {
      e.preventDefault()
      setError('')
      if (!otp || otp.length !== 6) { setError('Please enter the 6-digit OTP'); return }
      setLoading(true)
      try {
        await completeRegistration(regForm.email, otp)
        setTab('login')
        setError('')
        setSuccess('Registration complete! Please login.')
        setRegStep('form')
        setOtp('')
        setRegForm({ email: '', full_name: '', phone: '', password: '', confirm_password: '' })
      } catch (err) {
        setError(err.message)
      }
      setLoading(false)
    }

    return (
      <div className="min-h-screen flex items-center justify-center bg-[radial-gradient(circle_at_top_right,rgba(58,125,68,0.08),transparent_30%),linear-gradient(180deg,#faf8f2_0%,#f7f2e7_100%)] p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="text-center mb-8">
            <h1 className="font-display text-4xl font-bold text-eco-800">GNS</h1>
            <p className="text-gray-500 mt-1">Shop Smarter, Live Better</p>
          </div>

          <Card className="!p-0 overflow-hidden">
            <div className="flex border-b border-gray-200">
              {['login', 'register'].map(t => (
                <button
                  key={t}
                  onClick={() => { setTab(t); setError(''); setErrors({}); setRegStep('form'); setOtp('') }}
                  className={`flex-1 py-3 text-sm font-medium text-center transition-colors ${
                    tab === t ? 'text-primary-600 border-b-2 border-primary-500 bg-primary-50/50' : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {t === 'login' ? 'Login' : 'Register'}
                </button>
              ))}
            </div>

            <div className="p-6">
              {success && (
                <div className="text-sm p-3 rounded-lg mb-4 bg-green-50 text-green-700">
                  {success}
                </div>
              )}
              {error && (
                <div className="text-sm p-3 rounded-lg mb-4 bg-red-50 text-red-600">
                  {error}
                </div>
              )}

              {tab === 'login' ? (
                <form onSubmit={handleLogin} className="space-y-4">
                  <Input label="Email" name="email" type="email" value={loginForm.email} onChange={e => setLoginForm({ ...loginForm, email: e.target.value })} />
                  <div className="space-y-1">
                    <label htmlFor="password" className="block text-sm font-medium text-eco-800">Password</label>
                    <div className="relative">
                      <input
                        id="password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        value={loginForm.password}
                        onChange={e => setLoginForm({ ...loginForm, password: e.target.value })}
                        className="w-full px-4 py-3 pr-10 rounded-xl border border-beige-300 bg-white/90 text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                        tabIndex={-1}
                      >
                        {showPassword ? (
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                          </svg>
                        ) : (
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                        )}
                      </button>
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <Link to="/forgot-password" className="text-sm text-primary-600 hover:text-primary-700 hover:underline">
                      Forgot password?
                    </Link>
                  </div>
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? 'Logging in...' : 'Login'}
                  </Button>
                </form>
              ) : regStep === 'form' ? (
                <form onSubmit={handleSendOtp} className="space-y-4">
                  <Input label="Full Name" name="full_name" value={regForm.full_name} onChange={e => setRegForm({ ...regForm, full_name: e.target.value })} error={errors.full_name} />
                  <Input label="Email" name="email" type="email" value={regForm.email} onChange={e => setRegForm({ ...regForm, email: e.target.value })} error={errors.email} />
                  <Input label="Phone" name="phone" type="tel" value={regForm.phone} onChange={e => setRegForm({ ...regForm, phone: e.target.value })} />
                  <div className="space-y-1">
                    <label htmlFor="reg-password" className="block text-sm font-medium text-eco-800">Password</label>
                    <div className="relative">
                      <input
                        id="reg-password"
                        name="password"
                        type={showRegPassword ? 'text' : 'password'}
                        value={regForm.password}
                        onChange={e => setRegForm({ ...regForm, password: e.target.value })}
                        className={`w-full px-4 py-3 pr-10 rounded-xl border bg-white/90 text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${errors.password ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-beige-300'}`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegPassword(!showRegPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                        tabIndex={-1}
                      >
                        {showRegPassword ? (
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                          </svg>
                        ) : (
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                        )}
                      </button>
                    </div>
                    {errors.password && <p className="text-xs text-red-600 mt-0.5">{errors.password}</p>}
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="reg-confirm-password" className="block text-sm font-medium text-eco-800">Confirm Password</label>
                    <div className="relative">
                      <input
                        id="reg-confirm-password"
                        name="confirm_password"
                        type={showConfirmPassword ? 'text' : 'password'}
                        value={regForm.confirm_password}
                        onChange={e => setRegForm({ ...regForm, confirm_password: e.target.value })}
                        className={`w-full px-4 py-3 pr-10 rounded-xl border bg-white/90 text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${errors.confirm_password ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-beige-300'}`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                        tabIndex={-1}
                      >
                        {showConfirmPassword ? (
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                          </svg>
                        ) : (
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                        )}
                      </button>
                    </div>
                    {errors.confirm_password && <p className="text-xs text-red-600 mt-0.5">{errors.confirm_password}</p>}
                  </div>
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? 'Sending OTP...' : 'Send OTP'}
                  </Button>
                </form>
              ) : (
                <form onSubmit={handleCompleteRegistration} className="space-y-4">
                  <div className="text-sm text-gray-600 mb-2 bg-primary-50 p-3 rounded-lg">
                    An OTP was sent to <strong>{regForm.email}</strong>. Check your email (or console logs in dev mode).
                  </div>
                  <Input
                    label="OTP Code"
                    value={otp}
                    onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="000000"
                    maxLength={6}
                  />
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? 'Completing...' : 'Complete Registration'}
                  </Button>
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    className="w-full text-sm text-primary-600 hover:text-primary-700 hover:underline text-center"
                    disabled={loading}
                  >
                    Didn't receive it? Send again
                  </button>
                </form>
              )}
            </div>
          </Card>
        </motion.div>
      </div>
    )
  }
