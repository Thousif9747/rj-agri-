import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Copy, MessageCircle, Send, Share2 } from 'lucide-react'

function copyWithFallback(value) {
  if (navigator.clipboard?.writeText && window.isSecureContext) {
    return navigator.clipboard.writeText(value)
  }

  const input = document.createElement('textarea')
  input.value = value
  input.setAttribute('readonly', '')
  input.style.position = 'fixed'
  input.style.opacity = '0'
  document.body.appendChild(input)
  input.select()
  const copied = document.execCommand('copy')
  input.remove()
  return copied ? Promise.resolve() : Promise.reject(new Error('Copy failed'))
}

export default function ProductShare({ name, price, variantName, slug, showToast }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const menuId = useId()

  const shareDetails = useMemo(() => {
    const rawSlug = slug || window.location.pathname.split('/').filter(Boolean).at(-1) || ''
    let decodedSlug = rawSlug
    try {
      decodedSlug = decodeURIComponent(rawSlug)
    } catch {
      // Keep malformed percent sequences as literal slug characters.
    }
    const url = `${window.location.origin}/products/${encodeURIComponent(decodedSlug)}`
    const parts = [`Check out ${name} on RJ Agri Mart`]
    if (variantName) parts.push(`Pack: ${variantName}`)
    parts.push(`Price: ₹${Number(price || 0).toLocaleString('en-IN')}`)
    const text = `${parts.join('\n')}\nShop now on RJ Agri Mart.`
    return {
      title: `${name} | RJ Agri Mart`,
      url,
      text,
      message: `${text}\n${url}`,
    }
  }, [name, price, slug, variantName])

  useEffect(() => {
    if (!open) return undefined
    const closeOnOutsideClick = event => {
      if (!rootRef.current?.contains(event.target)) setOpen(false)
    }
    const closeOnEscape = event => {
      if (event.key === 'Escape') {
        setOpen(false)
        rootRef.current?.querySelector('button')?.focus()
      }
    }
    document.addEventListener('pointerdown', closeOnOutsideClick)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [open])

  const nativeShare = async () => {
    try {
      await navigator.share({
        title: shareDetails.title,
        text: shareDetails.text,
        url: shareDetails.url,
      })
      setOpen(false)
    } catch (error) {
      if (error?.name !== 'AbortError') {
        showToast({ title: 'Could not share', message: 'Please try another sharing option.', type: 'error' })
      }
    }
  }

  const copyLink = async () => {
    try {
      await copyWithFallback(shareDetails.url)
      showToast({ title: 'Link copied', message: 'Product link is ready to paste.', type: 'success' })
      setOpen(false)
    } catch {
      showToast({ title: 'Could not copy', message: 'Please copy the link from your browser address bar.', type: 'error' })
    }
  }

  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent)
  const smsHref = `sms:${isIOS ? '&' : '?'}body=${encodeURIComponent(shareDetails.message)}`
  const itemClass = 'flex min-h-11 w-full items-center gap-3 border-b border-slate-100 px-4 text-left text-sm font-bold text-slate-700 transition last:border-b-0 hover:bg-green-50 hover:text-green-800 focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-yellow-400'

  return (
    <div ref={rootRef} className="relative mt-4 inline-block max-w-full">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen(value => !value)}
        className="group flex min-h-11 items-center gap-2.5 border border-green-800/15 bg-gradient-to-r from-green-800 to-green-700 py-1.5 pl-1.5 pr-4 text-xs font-black uppercase tracking-[.1em] text-white shadow-[0_7px_18px_rgba(21,128,61,.22)] transition duration-200 hover:-translate-y-0.5 hover:from-green-700 hover:to-green-600 hover:shadow-[0_10px_24px_rgba(21,128,61,.3)] active:translate-y-0 active:scale-[.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-400 motion-reduce:transform-none motion-reduce:transition-none"
      >
        <span className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/25">
          <Share2 size={17} strokeWidth={2.5} className="transition-transform duration-200 group-hover:rotate-[-8deg] group-hover:scale-110 motion-reduce:transform-none" aria-hidden="true" />
          <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-green-700 bg-yellow-400 shadow-[0_0_0_2px_rgba(250,204,21,.16)]" aria-hidden="true" />
        </span>
        Share product
      </button>

      {open && (
        <div
          id={menuId}
          role="group"
          aria-label="Share product options"
          className="absolute left-0 top-[calc(100%+.65rem)] z-40 w-[min(18rem,calc(100vw-2rem))] max-w-[calc(100vw-2rem)] border border-green-900/10 bg-white shadow-[0_18px_44px_rgba(15,38,20,.2)]"
        >
          <p className="border-b border-slate-200 bg-slate-50 px-4 py-2 text-[10px] font-black uppercase tracking-[.16em] text-slate-500">Send this product</p>
          {typeof navigator.share === 'function' && (
            <button type="button" onClick={nativeShare} className={itemClass}>
              <Share2 size={18} className="text-green-700" aria-hidden="true" /> Share via device
            </button>
          )}
          <a
            href={`https://wa.me/?text=${encodeURIComponent(shareDetails.message)}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className={itemClass}
          >
            <MessageCircle size={18} className="text-green-700" aria-hidden="true" /> WhatsApp
          </a>
          <a href={smsHref} onClick={() => setOpen(false)} className={itemClass}>
            <Send size={18} className="text-green-700" aria-hidden="true" /> SMS
          </a>
          <button type="button" onClick={copyLink} className={itemClass}>
            <Copy size={18} className="text-green-700" aria-hidden="true" />
            Copy link
          </button>
        </div>
      )}
    </div>
  )
}
