import { useEffect, useState } from 'react'
import { get, post, patch, del, extractList } from '../../api/client'
import { useToast } from '../../context/ToastContext'
import { FESTIVAL_PRESETS, getFestivalPreset } from '../../config/festivalPresets'
import { AdminPageHeader } from '../../components/admin/AdminSurface'

const emptyForm = () => ({ name: 'Makar Sankranti', preset: 'sankranti', message: 'Happy Makar Sankranti!', primary_color: '#17683A', accent_color: '#E9A11B', background_color: '#FFF5DA', effect: 'none', toran: true, toran_style: 'marigold', starts_at: '', ends_at: '', priority: 0, is_active: false, artwork: null })
const inputClass = 'mt-1 w-full min-h-11 rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm'

export default function FestivalThemesManagement() {
  const [items, setItems] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const { showToast } = useToast()

  const load = async () => {
    try {
      const res = await get('/announcements/themes/admin/')
      if (res.ok) setItems(extractList(res.data))
      else showToast({ title: 'Could not load themes', message: res.data?.detail || 'Please sign in as an administrator.', type: 'error' })
    } catch { showToast({ title: 'Could not load themes', message: 'Check the local API connection.', type: 'error' }) }
  }
  useEffect(() => { load() }, [])

  const change = (key, value) => setForm(current => ({ ...current, [key]: value }))
  const choosePreset = key => {
    const p = getFestivalPreset(key)
    setForm(current => ({ ...current, preset: key, name: p.name === 'Custom theme' ? '' : p.name, message: p.message, primary_color: p.primary, accent_color: p.accent, background_color: p.background, effect: p.effect, toran_style: p.toranStyle }))
  }
  const reset = () => { setForm(emptyForm()); setEditing(null) }
  const edit = item => {
    setEditing(item.id)
    setForm({ ...item, starts_at: item.starts_at?.slice(0, 16) || '', ends_at: item.ends_at?.slice(0, 16) || '', artwork: null })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const save = async event => {
    event.preventDefault()
    setSaving(true)
    const data = new FormData()
    for (const key of ['name', 'preset', 'message', 'primary_color', 'accent_color', 'background_color', 'effect', 'toran_style', 'starts_at', 'ends_at', 'priority']) data.append(key, form[key] ?? '')
    data.append('toran', String(form.toran))
    data.append('is_active', String(form.is_active))
    if (form.artwork instanceof File) data.append('artwork', form.artwork)
    try {
      const res = editing ? await patch(`/announcements/themes/admin/${editing}/`, data) : await post('/announcements/themes/admin/', data)
      if (!res.ok) throw new Error(Object.values(res.data || {}).flat().join(', ') || 'Could not save theme')
      showToast({ title: 'Theme saved', message: 'The schedule and design are ready.', type: 'success' })
      reset(); await load()
    } catch (error) { showToast({ title: 'Could not save theme', message: error.message, type: 'error' }) }
    finally { setSaving(false) }
  }
  const toggle = async item => {
    const res = await patch(`/announcements/themes/admin/${item.id}/`, { is_active: !item.is_active })
    if (res.ok) await load()
    else showToast({ title: 'Could not update theme', message: res.data?.detail || 'Please try again.', type: 'error' })
  }
  const remove = async item => {
    if (!window.confirm(`Delete ${item.name}?`)) return
    const res = await del(`/announcements/themes/admin/${item.id}/`)
    if (res.ok) await load()
    else showToast({ title: 'Could not delete theme', message: res.data?.detail || 'Please try again.', type: 'error' })
  }
  const preview = item => {
    sessionStorage.setItem('festival_theme_preview', JSON.stringify(item))
    window.location.assign('/?festival_preview=1')
  }

  return <div className="space-y-5">
    <AdminPageHeader eyebrow="Storefront design" title="Festival themes" description="Schedule a theme once; it appears on the website and app during its selected dates. Festival dates change each year, so enter this year's dates." />
    <form onSubmit={save} className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-5">
      <h2 className="text-lg font-bold text-[#173524]">{editing ? 'Edit theme' : 'Create theme'}</h2>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="text-sm font-semibold">Festival or day preset<select className={inputClass} value={form.preset} onChange={e => choosePreset(e.target.value)}>{FESTIVAL_PRESETS.map(p => <option key={p.key} value={p.key}>{p.name}</option>)}</select></label>
        <label className="text-sm font-semibold">Display name<input className={inputClass} required maxLength={120} value={form.name} onChange={e => change('name', e.target.value)} /></label>
        <label className="text-sm font-semibold md:col-span-2">Greeting or message<input className={inputClass} maxLength={220} value={form.message} onChange={e => change('message', e.target.value)} /></label>
        <label className="text-sm font-semibold">Starts at<input className={inputClass} type="datetime-local" required value={form.starts_at} onChange={e => change('starts_at', e.target.value)} /></label>
        <label className="text-sm font-semibold">Ends at<input className={inputClass} type="datetime-local" required value={form.ends_at} onChange={e => change('ends_at', e.target.value)} /></label>
        <label className="text-sm font-semibold">Primary color<input className="mt-1 h-11 w-full rounded-lg border border-stone-300" type="color" value={form.primary_color} onChange={e => change('primary_color', e.target.value)} /></label>
        <label className="text-sm font-semibold">Accent color<input className="mt-1 h-11 w-full rounded-lg border border-stone-300" type="color" value={form.accent_color} onChange={e => change('accent_color', e.target.value)} /></label>
        <label className="text-sm font-semibold">Banner background<input className="mt-1 h-11 w-full rounded-lg border border-stone-300" type="color" value={form.background_color} onChange={e => change('background_color', e.target.value)} /></label>
        <label className="text-sm font-semibold">Animation<select className={inputClass} value={form.effect} onChange={e => change('effect', e.target.value)}><option value="petals">Flowers</option><option value="leaves">Leaves</option><option value="confetti">Confetti</option><option value="stars">Stars</option><option value="fireworks">Fireworks</option><option value="none">None</option></select></label>
        <label className="text-sm font-semibold">Torana style<select className={inputClass} value={form.toran_style || 'marigold'} onChange={e => change('toran_style', e.target.value)}><option value="marigold">Mango leaves + marigold</option><option value="jasmine">Mango leaves + jasmine</option></select></label>
        <label className="text-sm font-semibold">Optional banner artwork<input className={inputClass} type="file" accept="image/png,image/jpeg,image/webp" onChange={e => change('artwork', e.target.files?.[0] || null)} /></label>
        <label className="text-sm font-semibold">Priority when dates overlap<input className={inputClass} type="number" min="0" max="100" value={form.priority} onChange={e => change('priority', Number(e.target.value))} /></label>
      </div>
      <div className="flex flex-wrap gap-5 text-sm font-semibold"><label><input type="checkbox" checked={form.toran} onChange={e => change('toran', e.target.checked)} /> Show torana</label><label><input type="checkbox" checked={form.is_active} onChange={e => change('is_active', e.target.checked)} /> Enabled</label></div>
      <div className="flex gap-3"><button disabled={saving} className="rounded-lg bg-[#087F08] px-5 py-2.5 font-bold text-white">{saving ? 'Saving…' : editing ? 'Update theme' : 'Save theme'}</button>{editing && <button type="button" onClick={reset} className="rounded-lg border px-5 py-2.5">Cancel</button>}</div>
    </form>
    <section className="rounded-2xl border border-stone-200 bg-white p-5"><h2 className="mb-4 text-lg font-bold">Scheduled themes</h2>
      {items.length === 0 && <p className="text-sm text-stone-500">No themes scheduled yet.</p>}
      <div className="space-y-3">{items.map(item => <article key={item.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-stone-200 p-3">
        <div className="min-w-48 flex-1"><strong>{item.name}</strong><p className="text-xs text-stone-500">{new Date(item.starts_at).toLocaleString()} – {new Date(item.ends_at).toLocaleString()} · {item.is_active ? 'Enabled' : 'Disabled'}</p></div>
        <button onClick={() => preview(item)} className="rounded-lg border px-3 py-2 text-sm">Preview</button>
        <button onClick={() => edit(item)} className="rounded-lg border px-3 py-2 text-sm">Edit</button>
        <button onClick={() => toggle(item)} className="rounded-lg border px-3 py-2 text-sm">{item.is_active ? 'Disable' : 'Enable'}</button>
        <button onClick={() => remove(item)} className="rounded-lg border border-red-200 px-3 py-2 text-sm text-red-700">Delete</button>
      </article>)}</div>
    </section>
  </div>
}
