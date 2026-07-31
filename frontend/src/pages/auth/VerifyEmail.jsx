import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { CheckCircle2, MessageSquareText, ShieldCheck } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

export default function VerifyEmail() {
  const { user, sendOtp, sendOtpToPhone, verifyOtp, completeRegistration, completeRegistrationViaPhone, registerWithPhone } = useAuth()
  const location = useLocation()
  const state = location.state || {}
  const navigate = useNavigate()
  const reduced = useReducedMotion()
  const isPhone = state.channel === 'phone'
  const registration = !!state.registration
  const destination = isPhone ? state.maskedPhone || state.phone : state.email || user?.email
  const [otp, setOtp] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const [cooldown, setCooldown] = useState(registration ? 30 : 0)
  const [testOtp, setTestOtp] = useState(state.testOtp || '')

  useEffect(() => {
    if (!cooldown) return
    const timer = setInterval(() => setCooldown(v => Math.max(0, v - 1)), 1000)
    return () => clearInterval(timer)
  }, [cooldown])

  async function verify(e) {
    e.preventDefault()
    if (otp.length !== 6) return setError('Enter the complete 6-digit verification code.')
    setLoading(true); setError('')
    try {
      if (registration && isPhone) await completeRegistrationViaPhone(state.phone, otp)
      else if (registration) await completeRegistration(state.email, otp)
      else await verifyOtp(state.email || user?.email, otp, isPhone ? 'verify_phone' : 'verify_email', state.phone)
      setSuccess(registration ? 'Mobile verified. Your account is ready.' : 'Verification complete.')
      setTimeout(() => navigate(registration ? '/login' : '/', {
        replace: true, state: registration ? { message: 'Account created successfully. Please sign in.' } : undefined,
      }), reduced ? 0 : 900)
    } catch (err) { setError(err.message) } finally { setLoading(false) }
  }

  async function resend() {
    setLoading(true); setError(''); setSuccess('')
    try {
      if (registration && isPhone) {
        if (!state.registrationPayload) throw new Error('Please return to signup and enter your details again.')
        const result = await registerWithPhone(state.registrationPayload)
        setTestOtp(result.test_otp || '')
      } else if (isPhone) {
        const result = await sendOtpToPhone(state.phone, 'verify_phone')
        setTestOtp(result.test_otp || '')
      } else {
        const result = await sendOtp(state.email || user?.email, 'verify_email')
        setTestOtp(result.test_otp || '')
      }
      setSuccess(`A new code was sent to ${destination}.`)
      setCooldown(30)
    } catch (err) { setError(err.message) } finally { setLoading(false) }
  }

  if (!destination) return <main className="grid min-h-screen place-items-center p-6"><Link className="font-bold text-[#137a3e]" to="/signup">Return to signup</Link></main>

  return (
    <main className="auth-shell grid min-h-screen place-items-center px-4 py-8">
      <motion.section initial={reduced ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="grid w-full max-w-4xl overflow-hidden rounded-[24px] bg-white shadow-[0_24px_70px_rgba(18,45,29,.16)] lg:grid-cols-[.8fr_1.2fr]">
        <aside className="auth-story hidden min-h-[580px] p-10 text-white lg:flex lg:flex-col">
          <ShieldCheck className="h-12 w-12 text-[#f0c85a]" />
          <div className="mt-auto"><p className="font-bold uppercase tracking-[.18em] text-[#f0c85a]">Secure signup</p><h1 className="mt-4 text-4xl font-black">Your number. Your account.</h1><p className="mt-4 text-white/75">Mobile verification protects your orders and helps us send reliable delivery updates.</p></div>
        </aside>
        <div className="p-6 sm:p-10 lg:p-14">
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-[#e9f5ed] text-[#137a3e]"><MessageSquareText /></div>
          <p className="mt-7 text-sm font-black uppercase tracking-[.14em] text-[#137a3e]">One last step</p>
          <h2 className="mt-2 text-3xl font-black text-[#11251a]">{isPhone ? 'Verify mobile number' : 'Verify email address'}</h2>
          <p className="mt-3 leading-6 text-[#647067]">Enter the 6-digit code sent to <strong className="text-[#173524]">{destination}</strong>. It is valid for 10 minutes.</p>
          {testOtp && <div className="mt-5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-center text-sm font-bold text-amber-900" role="status">Local test mode · OTP: <span className="ml-1 text-xl tracking-[.18em]">{testOtp}</span></div>}
          <div className="mt-6 min-h-12" aria-live="polite">
            {error && <p id="otp-error" role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</p>}
            {success && <p className="flex gap-2 rounded-xl border border-green-200 bg-green-50 p-3 text-sm font-semibold text-green-800"><CheckCircle2 className="h-5 w-5" />{success}</p>}
          </div>
          <form onSubmit={verify} className="mt-4">
            <label htmlFor="otp" className="mb-2 block text-sm font-bold text-[#173524]">Verification code</label>
            <input id="otp" autoFocus inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]*" maxLength={6} value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))} aria-invalid={!!error} aria-describedby={error ? 'otp-error otp-hint' : 'otp-hint'} className="h-16 w-full rounded-xl border border-[#cad4ca] px-2 text-center text-2xl font-black tracking-[.22em] text-[#173524] outline-none focus:border-[#168344] focus:ring-4 focus:ring-[#168344]/15 sm:text-3xl sm:tracking-[.34em]" placeholder="000000" />
            <p id="otp-hint" className="mt-2 text-xs text-[#647067]">You can paste the code from your SMS.</p>
            <button disabled={loading || otp.length !== 6} className="mt-6 min-h-12 w-full rounded-xl bg-[#137a3e] px-5 font-black text-white transition hover:bg-[#0d6332] focus:outline-none focus:ring-4 focus:ring-[#137a3e]/25 disabled:opacity-50">{loading ? 'Verifying…' : isPhone ? 'Verify & create account' : 'Verify email'}</button>
          </form>
          <div className="mt-5 flex flex-col items-center gap-3 text-sm">
            <button type="button" onClick={resend} disabled={loading || cooldown > 0} className="min-h-11 font-bold text-[#137a3e] disabled:text-[#829087]">{cooldown ? `Send new code in ${cooldown}s` : 'Send a new code'}</button>
            {isPhone && <Link to="/signup" className="min-h-11 py-3 font-semibold text-[#526158]">Use a different number</Link>}
          </div>
        </div>
      </motion.section>
    </main>
  )
}
