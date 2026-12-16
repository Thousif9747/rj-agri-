export const dasaraSale = {
  id: 'dasara-2026',
  startsAt: '2026-10-28T00:00:00+05:30',
  endsAt: '2026-11-07T00:00:00+05:30',
  // Add your supplied image to public/images and set '/images/dasara-sale.jpg'.
  bannerImage: '',
  bannerAlt: 'RJ Agri Mart Dasara and Deepavali CCTV camera sale',
  shopPath: '/products?category=protection',
}

// Derive both labels from the same IST boundaries used to activate the sale.
const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata',
})
export const saleDateLabel = `${dateFormat.format(new Date(dasaraSale.startsAt))} – ${dateFormat.format(new Date(Date.parse(dasaraSale.endsAt) - 1))}`

