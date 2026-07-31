import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowRight,
  BadgeIndianRupee,
  Boxes,
  CheckCircle2,
  Mail,
  MapPin,
  MessageCircle,
  PackageCheck,
  Phone,
  Sprout,
} from 'lucide-react'
import {
  COMPANY_EMAIL,
  COMPANY_PHONE,
  COMPANY_PHONE_LINK,
  COMPANY_WHATSAPP_LINK,
} from '../../utils/constants'

const PHONE_DISPLAY = COMPANY_PHONE
const PHONE_LINK = COMPANY_PHONE_LINK
const EMAIL = COMPANY_EMAIL
const EMAIL_LINK = `mailto:${EMAIL}`
const WHATSAPP_LINK = COMPANY_WHATSAPP_LINK
const MAPS_LINK = 'https://maps.app.goo.gl/R3X47donA88PoSnP8?g_st=ic'

const contactActions = [
  {
    title: 'Call us',
    value: PHONE_DISPLAY,
    note: 'Talk directly with our team',
    href: PHONE_LINK,
    icon: Phone,
    accent: 'bg-[#D9A441] text-[#0f2614]',
  },
  {
    title: 'WhatsApp',
    value: 'Chat with our team',
    note: 'The fastest way to reach us',
    href: WHATSAPP_LINK,
    icon: MessageCircle,
    accent: 'bg-[#3A7D44] text-white',
    external: true,
  },
  {
    title: 'Email',
    value: EMAIL,
    note: 'Best for detailed enquiries',
    href: EMAIL_LINK,
    icon: Mail,
    accent: 'bg-[#0f2614] text-white',
  },
]

const helpTopics = [
  {
    title: 'Product & crop guidance',
    description: 'Tell us what you grow and what you need. We will help you explore suitable products from our range.',
    action: 'Ask on WhatsApp',
    href: `${WHATSAPP_LINK}?text=${encodeURIComponent('Hello RJ Agri Mart, I need help choosing a product for my crop.')}`,
    icon: Sprout,
  },
  {
    title: 'Orders & delivery',
    description: 'Need an update or have a delivery question? Keep your order details handy and speak with our team.',
    action: 'Call about an order',
    href: PHONE_LINK,
    icon: PackageCheck,
  },
  {
    title: 'Bulk purchases',
    description: 'Request pricing and availability for larger farm, retail, or institutional requirements.',
    action: 'Discuss bulk pricing',
    href: `${WHATSAPP_LINK}?text=${encodeURIComponent('Hello RJ Agri Mart, I would like to enquire about a bulk purchase.')}`,
    icon: Boxes,
  },
  {
    title: 'Dealer & partnership enquiries',
    description: 'Introduce your business and talk to us about resale, dealership, and partnership opportunities.',
    action: 'Email RJ Enterprises',
    href: `mailto:${EMAIL}?subject=${encodeURIComponent('Dealer / Partnership Enquiry')}`,
    icon: BadgeIndianRupee,
  },
]

export default function Contact() {
  const reduceMotion = useReducedMotion()
  const reveal = reduceMotion
    ? { initial: false }
    : { initial: { opacity: 0, y: 22 }, whileInView: { opacity: 1, y: 0 } }

  return (
    <main className="overflow-hidden bg-[#FAF8F2] text-[#0f2614]">
      <section className="relative isolate overflow-hidden bg-[#0f2614] text-white">
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-50 bg-[radial-gradient(circle_at_78%_22%,rgba(217,164,65,0.22),transparent_25%),radial-gradient(circle_at_20%_90%,rgba(58,125,68,0.42),transparent_34%)]"
        />

        {/* Cultivated field rows */}
        <div aria-hidden="true" className="absolute -bottom-24 -right-24 h-[30rem] w-[42rem] max-w-[90vw] rotate-[-8deg] opacity-25">
          {[0, 1, 2, 3, 4, 5].map((row) => (
            <div
              key={row}
              className="absolute inset-x-0 rounded-[50%] border-t border-[#D9A441]"
              style={{ height: `${9 + row * 12}%`, bottom: `${row * 8}%` }}
            />
          ))}
        </div>

        <div className="relative mx-auto grid max-w-[1440px] gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.25fr_0.75fr] lg:items-center lg:px-10 lg:py-28">
          <motion.div
            initial={reduceMotion ? false : 'hidden'}
            animate="show"
            variants={{ show: { transition: { staggerChildren: reduceMotion ? 0 : 0.09 } } }}
            className="max-w-3xl"
          >
            {[
              <p key="eyebrow" className="mb-5 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.24em] text-[#E9BE69]">
                <span className="h-px w-8 bg-[#D9A441]" />
                Real people. Practical support.
              </p>,
              <h1 key="heading" className="font-display text-[clamp(2.8rem,9vw,6.8rem)] leading-[0.92] tracking-[-0.035em]">
                Let&apos;s grow
                <span className="block italic text-[#E9BE69]">something good.</span>
              </h1>,
              <p key="copy" className="mt-7 max-w-2xl text-base leading-7 text-white/75 sm:text-lg sm:leading-8">
                RJ Agri Mart is here for product guidance, order questions, bulk purchases, and dealership enquiries.
              </p>,
              <div key="actions" className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a
                  href={WHATSAPP_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex min-h-12 items-center justify-center gap-2 bg-[#D9A441] px-6 py-3 font-semibold text-[#0f2614] shadow-[0_12px_35px_rgba(217,164,65,0.2)] transition hover:-translate-y-1 hover:bg-[#E4B85E] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E9BE69]"
                >
                  <MessageCircle className="h-5 w-5 transition-transform group-hover:rotate-[-7deg]" aria-hidden="true" />
                  Start on WhatsApp
                </a>
                <a
                  href={PHONE_LINK}
                  className="group inline-flex min-h-12 items-center justify-center gap-2 border border-white/30 px-6 py-3 font-semibold text-white transition hover:-translate-y-1 hover:border-white/60 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                >
                  <Phone className="h-5 w-5 transition-transform group-hover:-rotate-6" aria-hidden="true" />
                  Call {PHONE_DISPLAY}
                </a>
              </div>,
              <p key="trust" className="mt-6 flex items-center gap-2 text-sm text-white/65">
                <CheckCircle2 className="h-4 w-4 text-[#E9BE69]" aria-hidden="true" />
                Fastest response on WhatsApp
              </p>,
            ].map((item) => (
              <motion.div
                key={item.key}
                variants={reduceMotion ? {} : { hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0 } }}
              >
                {item}
              </motion.div>
            ))}
          </motion.div>

          <motion.a
            href={MAPS_LINK}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open RJ Agri Mart's verified location in Google Maps in a new tab"
            initial={reduceMotion ? false : { opacity: 0, x: 26, rotate: 1.5 }}
            animate={{ opacity: 1, x: 0, rotate: 0 }}
            transition={{ duration: 0.7, delay: reduceMotion ? 0 : 0.25, ease: 'easeOut' }}
            whileHover={reduceMotion ? undefined : { y: -6, rotate: -0.5 }}
            className="group relative mx-auto block w-full max-w-[430px] border border-[#E9BE69]/55 bg-[#F4EEDC] p-2 text-[#0f2614] shadow-[0_28px_80px_rgba(0,0,0,0.34)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E9BE69]"
          >
            <div className="relative min-h-[250px] overflow-hidden border border-[#c9c3a8] bg-[#e8e4cf] sm:min-h-[300px]">
              <div
                aria-hidden="true"
                className="absolute inset-0 opacity-70 [background-image:linear-gradient(31deg,transparent_45%,rgba(58,125,68,.28)_46%,rgba(58,125,68,.28)_49%,transparent_50%),linear-gradient(90deg,rgba(15,38,20,.11)_1px,transparent_1px),linear-gradient(rgba(15,38,20,.11)_1px,transparent_1px)] [background-size:160px_160px,54px_54px,54px_54px]"
              />
              <div aria-hidden="true" className="absolute -left-8 top-[42%] h-2 w-[115%] rotate-[-9deg] bg-[#faf7ea] shadow-[0_0_0_1px_rgba(15,38,20,.12)]" />
              <div aria-hidden="true" className="absolute left-[48%] -top-12 h-[130%] w-2 rotate-[24deg] bg-[#faf7ea] shadow-[0_0_0_1px_rgba(15,38,20,.12)]" />
              <div aria-hidden="true" className="absolute left-[12%] top-[12%] h-20 w-28 border border-[#6a955e]/40 bg-[#bad0a5]/55" />
              <div aria-hidden="true" className="absolute bottom-[12%] right-[8%] h-24 w-32 border border-[#6a955e]/40 bg-[#c9d8aa]/70" />

              <div aria-hidden="true" className="absolute left-[22%] top-[66%] h-16 w-[51%]">
                <div className="absolute left-0 top-8 h-1 w-1/2 rotate-[-14deg] bg-[#3A7D44]" />
                <div className="absolute left-[44%] top-3 h-1 w-[45%] rotate-[-24deg] bg-[#3A7D44]" />
                <span className="absolute left-0 top-[1.65rem] h-3 w-3 rounded-full border-2 border-[#3A7D44] bg-[#F4EEDC]" />
              </div>

              <div className="absolute left-[61%] top-[30%] -translate-x-1/2">
                <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-[#D9A441] text-[#0f2614] shadow-[0_10px_24px_rgba(88,60,8,.3)] transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-105">
                  <MapPin className="h-7 w-7" aria-hidden="true" />
                  <span aria-hidden="true" className="absolute -bottom-2 h-4 w-4 rotate-45 bg-[#D9A441]" />
                </span>
              </div>

              <div className="absolute left-3 top-3 border border-[#d7cfb5] bg-[#fffdf5]/95 px-3 py-2 shadow-sm sm:left-5 sm:top-5 sm:px-4 sm:py-3">
                <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#3A7D44]">Verified location</span>
                <span className="mt-0.5 block font-display text-lg font-semibold sm:text-xl">RJ Agri Mart</span>
              </div>
            </div>
            <div className="flex min-h-20 items-center justify-between gap-3 px-3 py-3 sm:px-5">
              <span>
                <span className="block text-xs font-semibold uppercase tracking-[0.16em] text-[#3A7D44]">Find your way</span>
                <span className="mt-1 block text-sm text-[#516455]">Open our verified location</span>
              </span>
              <span className="inline-flex shrink-0 items-center gap-1.5 font-semibold text-[#0f2614]">
                <span className="hidden sm:inline">Get directions</span>
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </span>
            </div>
          </motion.a>
        </div>
      </section>

      <section aria-labelledby="contact-actions-title" className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <h2 id="contact-actions-title" className="sr-only">Contact RJ Agri Mart</h2>
        <div className="-mt-6 grid gap-3 sm:grid-cols-3 lg:-mt-10 lg:grid-cols-3 lg:gap-5">
          {contactActions.map((item, index) => {
            const Icon = item.icon
            return (
              <motion.a
                key={item.title}
                href={item.href}
                target={item.external ? '_blank' : undefined}
                rel={item.external ? 'noopener noreferrer' : undefined}
                initial={reduceMotion ? false : { opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: reduceMotion ? 0 : 0.25 + index * 0.08 }}
                whileHover={reduceMotion ? undefined : { y: -4 }}
                className="group flex min-h-36 items-center gap-4 border border-[#dfe6dc] bg-white p-5 shadow-[0_14px_45px_rgba(15,38,20,0.08)] transition-colors hover:border-[#3A7D44]/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3A7D44] sm:items-start sm:flex-col lg:min-h-44 lg:p-7"
                aria-label={`${item.title}: ${item.value}`}
              >
                <span className={`flex h-11 w-11 shrink-0 items-center justify-center ${item.accent}`}>
                  <Icon className="h-5 w-5 transition-transform group-hover:scale-110" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-bold uppercase tracking-[0.18em] text-[#3A7D44]">{item.title}</span>
                  <span className="mt-1 block break-words text-base font-semibold leading-snug text-[#0f2614] lg:text-lg">{item.value}</span>
                  <span className="mt-2 hidden text-sm text-[#516455] lg:block">{item.note}</span>
                </span>
              </motion.a>
            )
          })}
        </div>
      </section>

      <section aria-labelledby="help-title" className="mx-auto max-w-[1440px] px-4 py-20 sm:px-6 lg:px-10 lg:py-28">
        <motion.div {...reveal} viewport={{ once: true, amount: 0.35 }} transition={{ duration: 0.55 }} className="mb-10 max-w-2xl">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.24em] text-[#3A7D44]">Choose the right route</p>
          <h2 id="help-title" className="font-display text-4xl leading-tight tracking-tight text-[#0f2614] sm:text-5xl">
            How can we help?
          </h2>
          <p className="mt-4 leading-7 text-[#516455]">Start with the topic closest to your question. Each link takes you straight to the most useful channel.</p>
        </motion.div>

        <div className="border-t border-[#cfd9cc]">
          {helpTopics.map((topic, index) => {
            const Icon = topic.icon
            return (
              <motion.article
                key={topic.title}
                {...reveal}
                viewport={{ once: true, amount: 0.35 }}
                transition={{ duration: 0.5, delay: reduceMotion ? 0 : index * 0.05 }}
                className="group grid gap-4 border-b border-[#cfd9cc] py-7 sm:grid-cols-[3.5rem_1fr_auto] sm:items-center lg:py-9"
              >
                <span className="flex h-12 w-12 items-center justify-center bg-[#e8f1e6] text-[#3A7D44]">
                  <Icon className="h-6 w-6 transition-transform group-hover:-translate-y-0.5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display text-2xl text-[#0f2614]">{topic.title}</h3>
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-[#516455] sm:text-base">{topic.description}</p>
                </div>
                <a
                  href={topic.href}
                  target={topic.href.startsWith('https://') ? '_blank' : undefined}
                  rel={topic.href.startsWith('https://') ? 'noopener noreferrer' : undefined}
                  className="inline-flex min-h-11 items-center gap-2 justify-self-start font-semibold text-[#2e6637] underline decoration-[#D9A441] decoration-2 underline-offset-4 transition hover:text-[#0f2614] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3A7D44] sm:justify-self-end"
                >
                  {topic.action}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </a>
              </motion.article>
            )
          })}
        </div>
      </section>

      <section className="px-4 pb-16 sm:px-6 lg:px-10 lg:pb-24">
        <motion.div
          {...reveal}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55 }}
          className="relative mx-auto max-w-[1360px] overflow-hidden bg-[#17351d] px-6 py-12 text-white sm:px-10 lg:grid lg:grid-cols-[1fr_auto] lg:items-end lg:px-14 lg:py-16"
        >
          <div aria-hidden="true" className="absolute -right-24 -top-28 h-80 w-80 rounded-full border-[55px] border-[#D9A441]/10" />
          <div className="relative max-w-3xl">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.24em] text-[#E9BE69]">RJ Enterprises</p>
            <h2 className="font-display text-4xl leading-tight sm:text-5xl">A good conversation is the best place to start.</h2>
            <div className="mt-6 flex flex-col gap-2 text-sm text-white/75 sm:flex-row sm:flex-wrap sm:gap-x-7">
              <a className="break-all hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E9BE69]" href={EMAIL_LINK}>{EMAIL}</a>
              <a className="hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E9BE69]" href={PHONE_LINK}>{PHONE_DISPLAY}</a>
            </div>
          </div>
          <a
            href={WHATSAPP_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="relative mt-8 inline-flex min-h-12 items-center justify-center gap-2 bg-[#D9A441] px-6 py-3 font-semibold text-[#0f2614] transition hover:-translate-y-1 hover:bg-[#E4B85E] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white lg:mt-0"
          >
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
            Message us
          </a>
        </motion.div>
      </section>
    </main>
  )
}
