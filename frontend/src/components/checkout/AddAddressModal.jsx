import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

export default function AddAddressModal({ isOpen, onClose, onSave }) {
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    full_name: '',
    phone: '',
    house_no: '',
    street: '',
    gst_number: '',
    save_next_time: true
  })

  const isFormValid = form.full_name && form.phone.length === 10 && form.street

  const handleUseLocation = () => {
    if (navigator.geolocation) {
      setLoading(true)
      navigator.geolocation.getCurrentPosition(
        (position) => {
          // TODO: Use a reverse geocoding API to get address from lat/long
          console.log('Location:', position.coords)
          setLoading(false)
        },
        () => setLoading(false)
      )
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (isFormValid) {
      onSave(form)
      onClose()
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 z-[200] backdrop-blur-sm"
          />
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-x-4 top-1/2 -translate-y-1/2 md:inset-x-auto md:left-1/2 md:-translate-x-1/2 w-full max-w-lg bg-white z-[210] rounded-2xl shadow-2xl overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h2 className="text-lg font-black text-slate-800 uppercase tracking-tight">Add Address</h2>
              <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
                <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Details</label>
                <button 
                  type="button"
                  onClick={handleUseLocation}
                  className="flex items-center gap-2 text-green-600 font-bold text-xs hover:underline"
                >
                  <span className="text-sm">📍</span> Use my location
                </button>
              </div>

              <div className="space-y-4">
                <div className="group">
                  <input
                    type="text"
                    placeholder="Full Name *"
                    className="w-full px-4 py-3.5 bg-slate-50 border border-slate-100 rounded-xl focus:bg-white focus:border-green-500 outline-none transition-all font-bold text-sm"
                    value={form.full_name}
                    onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                    required
                  />
                </div>

                <div className="flex gap-2">
                  <div className="bg-slate-100 px-4 py-3.5 rounded-xl border border-slate-200 text-slate-400 font-bold text-sm">+91</div>
                  <input
                    type="tel"
                    placeholder="Mobile Number *"
                    className="flex-1 px-4 py-3.5 bg-slate-50 border border-slate-100 rounded-xl focus:bg-white focus:border-green-500 outline-none transition-all font-bold text-sm"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                    required
                  />
                </div>

                <input
                  type="text"
                  placeholder="Flat / House No (optional)"
                  className="w-full px-4 py-3.5 bg-slate-50 border border-slate-100 rounded-xl focus:bg-white focus:border-green-500 outline-none transition-all font-bold text-sm"
                  value={form.house_no}
                  onChange={(e) => setForm({ ...form, house_no: e.target.value })}
                />

                <input
                  type="text"
                  placeholder="Street / Area / Colony / Village / Mandal / Taluk *"
                  className="w-full px-4 py-3.5 bg-slate-50 border border-slate-100 rounded-xl focus:bg-white focus:border-green-500 outline-none transition-all font-bold text-sm"
                  value={form.street}
                  onChange={(e) => setForm({ ...form, street: e.target.value })}
                  required
                />

                <div className="space-y-1">
                  <input
                    type="text"
                    placeholder="GST Number (optional)"
                    className="w-full px-4 py-3.5 bg-slate-50 border border-slate-100 rounded-xl focus:bg-white focus:border-green-500 outline-none transition-all font-bold text-sm uppercase"
                    value={form.gst_number}
                    onChange={(e) => setForm({ ...form, gst_number: e.target.value.toUpperCase() })}
                  />
                  <p className="text-[10px] text-slate-400 font-medium ml-1 italic">For business/bulk orders (15-digit alphanumeric)</p>
                </div>

                <label className="flex items-center gap-3 cursor-pointer select-none py-2">
                  <input 
                    type="checkbox" 
                    className="w-5 h-5 rounded border-slate-200 text-green-600 focus:ring-0"
                    checked={form.save_next_time}
                    onChange={(e) => setForm({ ...form, save_next_time: e.target.checked })}
                  />
                  <span className="text-sm font-bold text-slate-600">Save this information for next time</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={!isFormValid || loading}
                className="w-full bg-green-600 hover:bg-green-700 disabled:bg-slate-200 disabled:text-slate-400 text-white py-4 rounded-xl font-black text-lg transition-all shadow-lg shadow-green-500/10 active:scale-[0.98]"
              >
                {loading ? 'Processing...' : 'Submit'}
              </button>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}