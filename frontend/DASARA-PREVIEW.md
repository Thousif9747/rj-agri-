# Dasara local preview

Run `npm --prefix frontend run dev -- --host 127.0.0.1` and open http://127.0.0.1:5173/?dasara_preview=1 . This localhost-only query reopens the popup on reload, even outside the sale dates.

Campaign: 28 October 2026 through 6 November 2026 (10 days), Asia/Kolkata. Automatic exclusive end: 7 November 2026 at 00:00 IST. Normal mode displays the popup once per browser tab session; petals remain during eligible shopping screens. It appears on home, product, offers, about and contact pages; avoids staff and transactional screens. Native dialog supports Escape, focus trapping and backdrop dismissal. Reduced motion hides petals and disables flame motion.

Banner: put the supplied image in frontend/public/images/ and set bannerImage and bannerAlt in frontend/src/config/dasaraSale.js. Empty or failed image uses the typographic design. Displayed dates are derived from the campaign settings. No discounts have been invented.

Customers browse without login; checkout collects name, phone and delivery address. API actions require the local backend on port 8000. No VPS deployment or Android build performed.
