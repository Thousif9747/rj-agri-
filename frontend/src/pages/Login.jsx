import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'

export default function Login() {
  const { login, register, user } = useAuth()
  const navigate = useNavigate()
  const [tab, setTab] = useState('login')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const [loginForm, setLoginForm] = useState({ email: '', password: '' })
  const [regForm, setRegForm] = useState({ email: '', full_name: '', phone: '', password: '', confirm_password: '' })
  const [errors, setErrors] = useState({})

  if (user) {
    if (user.role === 'ADM') navigate('/admin', { replace: true })
    else navigate('/', { replace: true })
  }

  function handleLogin(e) {
    e.preventDefault()
    setError('')
    if (!loginForm.email || !loginForm.password) { setError('All fields are required'); return }
    setLoading(true)
    login(loginForm.email, loginForm.password)
      .then(d => { navigate(d.user?.role === 'ADM' ? '/admin' : '/', { replace: true }) })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }

  function handleRegister(e) {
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
    register({ email: regForm.email, full_name: regForm.full_name, phone: regForm.phone, password: regForm.password, confirm_password: regForm.confirm_password })
      .then(() => { setTab('login'); setError('Registration successful! Please login.') })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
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
                onClick={() => { setTab(t); setError(''); setErrors({}) }}
                className={`flex-1 py-3 text-sm font-medium text-center transition-colors ${
                  tab === t ? 'text-primary-600 border-b-2 border-primary-500 bg-primary-50/50' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {t === 'login' ? 'Login' : 'Register'}
              </button>
            ))}
          </div>

          <div className="p-6">
            {error && (
              <div className={`text-sm p-3 rounded-lg mb-4 ${error.includes('successful') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'}`}>
                {error}
              </div>
            )}

            {tab === 'login' ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <Input label="Email" name="email" type="email" value={loginForm.email} onChange={e => setLoginForm({ ...loginForm, email: e.target.value })} />
                <Input label="Password" name="password" type="password" value={loginForm.password} onChange={e => setLoginForm({ ...loginForm, password: e.target.value })} />
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? 'Logging in...' : 'Login'}
                </Button>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-4">
                <Input label="Full Name" name="full_name" value={regForm.full_name} onChange={e => setRegForm({ ...regForm, full_name: e.target.value })} error={errors.full_name} />
                <Input label="Email" name="email" type="email" value={regForm.email} onChange={e => setRegForm({ ...regForm, email: e.target.value })} error={errors.email} />
                <Input label="Phone" name="phone" type="tel" value={regForm.phone} onChange={e => setRegForm({ ...regForm, phone: e.target.value })} />
                <Input label="Password" name="password" type="password" value={regForm.password} onChange={e => setRegForm({ ...regForm, password: e.target.value })} error={errors.password} />
                <Input label="Confirm Password" name="confirm_password" type="password" value={regForm.confirm_password} onChange={e => setRegForm({ ...regForm, confirm_password: e.target.value })} error={errors.confirm_password} />
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? 'Registering...' : 'Register'}
                </Button>
              </form>
            )}
          </div>
        </Card>
      </motion.div>
    </div>
  )
}
