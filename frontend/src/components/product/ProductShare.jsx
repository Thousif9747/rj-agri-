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
  const itemClass = 'flex min-h-10 w-full items-center gap-2.5 border-b border-[#E5E7EB] px-3.5 text-left text-xs font-bold text-[#17251C] transition last:border-b-0 hover:bg-[#EAF5E3] hover:text-[#087F08] focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-[#087F08]'

  return (
    <div ref={rootRef} className="relative inline-block max-w-full">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen(value => !value)}
        className="group inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#087F08]/15 bg-[#EAF5E3] px-3 text-[11px] font-extrabold uppercase tracking-wide text-[#064B20] transition hover:bg-[#087F08] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087F08]"
      >
        <Share2 size={14} strokeWidth={2.2} aria-hidden="true" />
        Share
      </button>

      {open && (
        <div
          id={menuId}
          role="group"
          aria-label="Share product options"
          className="absolute left-0 top-[calc(100%+.5rem)] z-40 w-[min(14rem,calc(100vw-2rem))] max-w-[calc(100vw-2rem)] overflow-hidden rounded-[var(--radius-md)] border border-[#E5E7EB] bg-white shadow-[0_12px_32px_rgba(6,75,32,.14)]"
        >
          <p className="border-b border-[#E5E7EB] bg-[#F8FAF7] px-3.5 py-2 text-[10px] font-extrabold uppercase tracking-wider text-[#647067]">Send this product</p>
          {typeof navigator.share === 'function' && (
            <button type="button" onClick={nativeShare} className={itemClass}>
              <Share2 size={16} className="text-[#087F08]" aria-hidden="true" /> Share via device
            </button>
          )}
          <a
            href={`https://wa.me/?text=${encodeURIComponent(shareDetails.message)}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className={itemClass}
          >
            <MessageCircle size={16} className="text-[#16A34A]" aria-hidden="true" /> WhatsApp
          </a>
          <a href={smsHref} onClick={() => setOpen(false)} className={itemClass}>
            <Send size={16} className="text-[#087F08]" aria-hidden="true" /> SMS
          </a>
          <button type="button" onClick={copyLink} className={itemClass}>
            <Copy size={16} className="text-[#087F08]" aria-hidden="true" />
            Copy link
          </button>
        </div>
      )}
    </div>
  )
}
