// All home page content lives here so it is easy to edit.
// Copy and images come from the current Koolchaas site; change SITE when it moves to its own domain
// (and the matching proxy target in vite.config.js and vercel.json).
export const SITE = 'https://linen-dugong-150136.hostingersite.com'
// Images are served through a same-origin proxy (/wp -> SITE/wp-content/uploads) so WebGL can use them as textures.
const WP = '/wp'
export const CONTACT_URL = `${SITE}/contact-us/`
export const FRANCHISE_URL = `${SITE}/franchise/`
export const MENU_URL = `${SITE}/menu/`
export const STORES_URL = `${SITE}/store-locator/`
export const ABOUT_URL = `${SITE}/about-us/`
export const LOGO = `${WP}/2026/06/koolchaas-logo-WHT.webp`
export const MASCOT = `${WP}/2026/12/2.png`
export const KULCHA_TOP = "/kulcha.png"
export const STOREFRONT = `${WP}/2026/12/Koolchaas-1024-x-702-Banner.png`
export const STORE_MAP = `${WP}/2026/11/Koolchaas-1024-x-702-Map.gif`
export const INSTAGRAM = 'https://www.instagram.com/koolchaas01/'
export const email = 'crm@koolchaas.com'
export const address = 'Sector 42, Gurugram 122002'

export const nav = [
  { label: 'Featured', href: '#featured', img: `${WP}/2026/11/Aloo-Pyaaz-Amritsari-Kulcha-with-Chana-Punjabi.webp` },
  { label: 'Menu', href: '#menu', img: `${WP}/2026/11/Aloo-Pyaaz-Special-Thali.webp` },
  { label: 'Anatomy', href: '#anatomy', img: KULCHA_TOP },
  { label: 'Build a meal', href: '#build', img: `${WP}/2026/11/Street-Style-Tawa-Kulcha-with-Matra-Chatka.webp` },
  { label: 'Stores', href: '#visit', img: STOREFRONT },
  { label: 'Franchise', href: '#franchise', img: STOREFRONT },
]

export const ribbon = ['100% Pure Veg', 'Maa ke haath ka Kulcha', "India's No. 1 Kulcha Brand", '98.53% Food Safety Audit Score', 'Excellent Hygiene Rating', 'Open Kitchen Concept', 'Swiggy par bhi, Zomato par bhi', 'Same taste since 2018']

export const manifesto = 'It began in 2018 with one outlet, one tawa, and one strong belief: a kulcha should be flavourful, and made in a kitchen you can trust. People came. They loved the taste. And the rest is history.'
export const manifestoHighlights = ['kulcha', 'trust.', 'history.']

/** Exploded kulcha, top layer first. */
export const anatomy = [
  { word: 'Masala.', name: 'Coriander & masala', text: 'A last shower of fresh coriander and our own spice mix, scattered over the top.' },
  { word: 'Makhan.', name: 'White butter', text: 'A generous dollop of makhan that melts into every flaky crack.' },
  { word: 'Crust.', name: 'The golden crust', text: 'Baked till crisp and blistered outside, soft and layered within.' },
  { word: 'Stuffing.', name: 'Aloo-pyaaz stuffing', text: 'Spiced potato, onion and green chilli, packed right to the edges.' },
  { word: 'Dough.', name: 'The dough', text: 'Our original recipe, unchanged since day one, made in an open kitchen you can watch.' },
]

/** Meal builder: pick a kulcha and a curry. `curry` tints the 3D katori, `bits` picks what floats in it. */
export const kulchas = [
  { id: 'amritsari', name: 'Amritsari Kulcha', note: 'Stuffed, layered, baked crisp. The original.' },
  { id: 'tawa', name: 'Street Style Tawa Kulcha', note: 'Soft kulcha toasted on the tawa, street style.' },
]
export const curries = [
  { id: 'chana', name: 'Chana Punjabi', color: '#8a4a1c' },
  { id: 'dal', name: 'Dal Makhani', color: '#5b2412' },
  { id: 'paneer', name: 'Paneer Makhani', color: '#d9581f' },
  { id: 'chaap', name: 'Soya Chaap Makhani', color: '#c8501d' },
  { id: 'nutri', name: 'Nutri Masala', color: '#7a3414' },
  { id: 'matar', name: 'Matra Chatka', color: '#9a7b2a', tawaOnly: true },
]
// descriptions are the live site's, one per meal
export const meals = {
  'amritsari-chana': 'A little crunch, a little spice, and a whole lot of hearty flavour!',
  'amritsari-dal': 'Buttery, creamy, and oh-so comforting!',
  'amritsari-paneer': 'A rich, creamy delight that makes every bite feel special!',
  'amritsari-chaap': 'A little indulgence, a lot of masala, and full-on desi goodness!',
  'amritsari-nutri': 'Bold, chatpata flavours with just the right amount of crunch!',
  'tawa-matar': 'Tangy, spicy, and totally addictive!',
  'tawa-dal': 'Rich, comforting, and impossible to resist!',
  'tawa-chaap': 'Smoky, creamy, and worth every bite!',
  'tawa-nutri': 'Desi flavours that are oh-so satisfying!',
  'tawa-chana': 'Spicy, hearty, and packed with Punjabi punch!',
  'tawa-paneer': 'Creamy, flavourful, and a total crowd-pleaser!',
}

/** Horizontal "signature plates" reel. */
export const signatures = [
  { name: 'Aloo Pyaaz Amritsari Kulcha', tag: 'With Chana Punjabi', text: 'Crisp, flaky layers stuffed with spiced aloo-pyaaz, served with Chana Punjabi and a dollop of makhan.', img: `${WP}/2026/12/Aloo-Pyaaz-Amritsari-Kulcha-with-Chana-Punjabi.png` },
  { name: 'Street Style Tawa Kulcha', tag: 'With Matra Chatka', text: 'Soft kulcha toasted on the tawa the way Delhi streets do it, paired with tangy Matra Chatka.', img: `${WP}/2026/12/Street-Style-Tawa-Kulcha-with-Matra-Chatka.png` },
  { name: 'Vada Kulcha', tag: 'Kulcha', text: 'A crunchy vada tucked inside a soft kulcha with chutneys. Street food, Koolchaas style.', img: `${WP}/2026/12/Artboard-1.webp` },
  { name: 'Bheega Kulcha', tag: 'Kulcha', text: 'Kulcha soaked in hot, spiced chana gravy and finished with onions and coriander.', img: `${WP}/2026/12/Artboard-3.webp` },
  { name: 'Combo Meals & Thalis', tag: 'Meals', text: 'A full spread on one plate: kulcha, curry, sides and something sweet.', img: `${WP}/2026/12/Artboard-10.webp` },
  { name: 'Paneer Tikka', tag: 'Tikka', text: 'Smoky, marinated paneer straight from the tandoor.', img: `${WP}/2026/12/Artboard-7.webp` },
  { name: 'Soya Chaap Tikka', tag: 'Tikka', text: 'Tender soya chaap, char-grilled in our house masala.', img: `${WP}/2026/12/Artboard-9.webp` },
  { name: 'Chana Papdi Chaat', tag: 'Chaat', text: 'Crisp papdi, chana, curd and chutneys. Sweet, tangy, crunchy.', img: `${WP}/2026/12/Artboard-2.webp` },
  { name: 'Sweet Lassi', tag: 'Drinks', text: 'Thick, chilled and creamy. The perfect end to a kulcha meal.', img: `${WP}/2026/12/Artboard-13.webp` },
]

export const stats = [
  { value: 7, suffix: '', label: 'Outlets' },
  { value: 3, suffix: '', label: 'Cities' },
  { value: 8, suffix: '+', label: 'Years' },
  { value: 98, suffix: '.53%', label: 'Food safety score' },
]

/** "India's No. 1 Kulcha Brand": hover a row to see a photo follow the cursor. */
export const reasons = [
  { title: '100% Pure Veg', text: 'Every kulcha, curry and chaat. Always has been.', img: `${WP}/2026/07/g2.webp` },
  { title: 'Maa ke haath ka Kulcha', text: 'Original recipes, unchanged since day one.', img: `${WP}/2026/07/bheegakulcha-horizontal.webp` },
  { title: 'Open Kitchen Concept', text: 'Nothing to hide. Everything to taste.', img: STOREFRONT },
  { title: '98.53% Food Safety', text: 'Our audit score from Equinox Labs.', img: `${WP}/2026/07/Vada-Kulcha.webp` },
  { title: 'Excellent Hygiene Rating', text: 'A kitchen that leaves no room for doubt.', img: `${WP}/2026/07/g3.webp` },
  { title: 'Swiggy par bhi, Zomato par bhi', text: 'Made fresh, served hot. At the outlet or at your door.', img: `${WP}/2026/07/CHANA-PAPDI-CHAAT.webp` },
]

// From the store locator on the current site
export const stores = [
  { city: 'Delhi', name: 'Ambience Mall, Vasant Kunj', address: '3rd Floor, Extended Food Court, Ambience Mall, Vasant Kunj, New Delhi' },
  { city: 'Delhi', name: 'V3S Mall, Laxmi Nagar', address: 'Food Court, 3rd Floor, V3S Mall, Laxmi Nagar, Delhi' },
  { city: 'Delhi', name: 'Pacific Mall, NSP', address: 'Food Court (Lower Ground), Pacific Mall, Netaji Subhash Place, Shakurpur, Delhi 110034' },
  { city: 'Delhi', name: 'Unity One Elegante Mall', address: 'Unity One Elegante Mall, Delhi' },
  { city: 'Gurugram', name: 'Ambience Mall, Gurugram', address: 'Kiosk No. 11, Food Court, Ambience Mall, Gurugram' },
  { city: 'Rewa', name: 'Atal Park, Civil Lines', address: 'Ground Floor, Food Court by Vijay Villas, Atal Park, Civil Lines, Rewa, Madhya Pradesh 486001', isNew: true },
].map((s) => ({ ...s, hours: '11am – 11pm daily', map: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Koolchaas ${s.name} ${s.city}`)}` }))
export const storeCities = ['All', ...new Set(stores.map((s) => s.city))]

export const SWIGGY_LOGO = `${WP}/2026/06/Swiggy-Symbol-300x169.png`
export const ZOMATO_LOGO = `${WP}/2026/06/Zomato-logo-300x169.png`
export const MOOD = {
  thali: `${WP}/2026/07/g2.webp`,
  kulcha: `${WP}/2026/07/k-l-1.webp`,
  lassi: `${WP}/2026/07/g6.webp`,
}

export const varieties = ['Amritsari Kulcha', 'Whole Wheat Amritsari Kulcha', 'Street Style Tawa Kulcha', 'Whole Wheat Street Style Tawa Kulcha', 'Vada Kulcha', 'Bheega Kulcha', 'Garlic Kulcha', 'Chocolate Kulcha']

export const gallery = [
  `${WP}/2026/07/g2.webp`, `${WP}/2026/07/Vada-Kulcha.webp`, `${WP}/2026/07/g1.webp`, `${WP}/2026/07/bheegakulcha-horizontal.webp`,
  `${WP}/2026/07/g3.webp`, `${WP}/2026/07/CHANA-PAPDI-CHAAT.webp`, `${WP}/2026/07/g6.webp`, `${WP}/2026/07/SHUT5868.webp`,
]

export const enquiryChoices = ['Franchise', 'Bulk order', 'Feedback', 'Career']

export const footerLinks = [
  { label: 'About us', href: ABOUT_URL },
  { label: 'Menu', href: MENU_URL },
  { label: 'Franchise', href: FRANCHISE_URL },
  { label: 'Store locator', href: STORES_URL },
  { label: 'Gallery', href: `${SITE}/gallery/` },
  { label: 'FAQs', href: `${SITE}/faqs/` },
  { label: 'Career', href: `${SITE}/career/` },
  { label: 'Contact us', href: CONTACT_URL },
]

// Real dish photos from the current site (transparent cut-outs), used by the featured showcase and the menu grid.
const CUT = (name) => `${WP}/2026/11/${name}.webp`

export const featured = [
  { name: 'Aloo Pyaaz Amritsari Kulcha', word: 'Amritsari', tag: 'With Chana Punjabi', kind: 'Kulcha', color: '#c2581b', img: CUT('Aloo-Pyaaz-Amritsari-Kulcha-with-Chana-Punjabi'), text: 'Crisp, flaky layers stuffed with spiced aloo-pyaaz, served with Chana Punjabi and a dollop of makhan.' },
  { name: 'Street Style Tawa Kulcha', word: 'Tawa', tag: 'With Matra Chatka', kind: 'Kulcha', color: '#5f7d2a', img: CUT('Street-Style-Tawa-Kulcha-with-Matra-Chatka'), text: 'Soft kulcha toasted on the tawa, street style, paired with tangy Matra Chatka.' },
  { name: 'Vada Kulcha', word: 'Vada', tag: 'Street favourite', kind: 'Kulcha', color: '#b0482a', img: CUT('Vada-Kulcha'), text: 'A crunchy vada tucked inside a soft kulcha with chutneys. Street food, Koolchaas style.' },
  { name: 'Bheega Kulcha', word: 'Bheega', tag: 'Soaked in chana', kind: 'Kulcha', color: '#8f2f1c', img: CUT('Bheega-Kulcha'), text: 'Kulcha soaked in hot, spiced chana gravy and finished with onions and coriander.' },
  { name: 'Aloo Pyaaz Special Thali', word: 'Thali', tag: 'The full spread', kind: 'Thali', color: '#a8761c', img: CUT('Aloo-Pyaaz-Special-Thali'), text: 'Kulcha, curry, chaat and a chilled lassi. Everything you want, on one plate.' },
  { name: 'Chocolate Kulcha', word: 'Choco', tag: 'Sweet ending', kind: 'Dessert', color: '#5a3020', img: CUT('chocolate-kulcha-2'), text: 'A warm kulcha loaded with melting chocolate. Dessert, the Koolchaas way.' },
]

// From the menu page on the current site: names, photos, notes and prices (₹, inclusive of taxes)
export const menuTabs = ['Amritsari', 'Tawa Kulcha', 'Thalis & combos', 'Tikka & bites', 'Drinks & dessert']
export const menuNotes = {
  Amritsari: 'Base price includes Chana Punjabi or Dal Makhani (any 1). Paneer Makhani, Soya Chaap Makhani or Nutri Masala at +₹60. Desi Ghee price applies to whole-wheat kulcha.',
  'Tawa Kulcha': '2 pieces per plate. Choice of Masala Dhania or Whole Wheat base.',
  'Thalis & combos': 'Full meals, big savings.',
  'Tikka & bites': 'Smoky tikkas and small plates with big flavour.',
  'Drinks & dessert': 'Cool, refreshing sips to go with your kulcha. And something sweet.',
}
export const menu = [
  { tab: "Amritsari", name: "Aloo Pyaaz Amritsari Kulcha with Chana Punjabi", desc: "Spiced potato stuffing", badge: "", img: CUT("Aloo-Pyaaz-Amritsari-Kulcha-with-Chana-Punjabi"), prices: [{l: "Regular", v: 129}, {l: "Masala", v: 149}, {l: "Desi Ghee", v: 179}] },
  { tab: "Amritsari", name: "Aloo Pyaaz Amritsari Kulcha with Dal Makhani", desc: "Potato & onion stuffing, our most-loved classic", badge: "Bestseller", img: CUT("Aloo-Pyaaz-Amritsari-Kulcha-with-Dal-Makhani"), prices: [{l: "Regular", v: 149}, {l: "Masala", v: 169}, {l: "Desi Ghee", v: 199}] },
  { tab: "Amritsari", name: "Aloo Pyaaz Paneer Amritsari Kulcha with Nutri Masala", desc: "Potato, onion & cottage cheese stuffing", badge: "", img: CUT("Aloo-Pyaaz-Paneer-Amritsati-Kulcha-with-Nutri-Masala"), prices: [{l: "Regular", v: 179}, {l: "Masala", v: 199}, {l: "Desi Ghee", v: 229}] },
  { tab: "Amritsari", name: "Paneer Masala Amritsari Kulcha with Soya Chaap Makhani", desc: "Generously stuffed with spiced paneer", badge: "", img: CUT("Paneer-Masala-Amritsari-Kulcha-with-Soya-Chaap-Makhani"), prices: [{l: "Regular", v: 209}, {l: "Masala", v: 229}, {l: "Desi Ghee", v: 259}] },
  { tab: "Amritsari", name: "Aloo Pyaaz Amritsari Kulcha with Paneer Makhani", desc: "Our giant kulcha: 3X the size of a regular Amritsari Kulcha, 3X the indulgence", badge: "New", img: CUT("Aloo-Pyaaz-Amritsari-Kulcha-with-Paneer-Makhani"), prices: [{l: "Regular", v: 349}, {l: "Masala", v: 389}, {l: "Desi Ghee", v: 449}] },
  { tab: "Amritsari", name: "Aloo Pyaaz Baahubali Kulcha with Chana Punjabi", desc: "Our giant kulcha: 3X the size of a regular Amritsari Kulcha, 3X the indulgence", badge: "New", img: CUT("Aloo-Pyaaz-Baahubali-Kulcha-with-Chana-Punjabi"), prices: [{l: "Regular", v: 349}, {l: "Masala", v: 389}, {l: "Desi Ghee", v: 449}] },
  { tab: "Tawa Kulcha", name: "Street Style Tawa Kulcha with Chana Punjabi", desc: "", badge: "", img: CUT("Street-Style-Tawa-Kulcha-with-Chana-Punjabi"), prices: [{l: "Masala Dhania", v: 129}, {l: "Whole Wheat", v: 149}] },
  { tab: "Tawa Kulcha", name: "Street Style Tawa Kulcha with Dal Makhani", desc: "", badge: "", img: CUT("Street-Style-Tawa-Kulcha-with-Dal-Makhani"), prices: [{l: "Masala Dhania", v: 149}, {l: "Whole Wheat", v: 169}] },
  { tab: "Tawa Kulcha", name: "Street Style Tawa Kulcha with Matra Chatka", desc: "", badge: "Bestseller", img: CUT("Street-Style-Tawa-Kulcha-with-Matra-Chatka"), prices: [{l: "Masala Dhania", v: 169}, {l: "Whole Wheat", v: 189}] },
  { tab: "Tawa Kulcha", name: "Street Style Tawa Kulcha with Nutri Masala", desc: "", badge: "Bestseller", img: CUT("Street-Style-Tawa-Kulcha-with-Nutri-Masala"), prices: [{l: "Masala Dhania", v: 189}, {l: "Whole Wheat", v: 209}] },
  { tab: "Tawa Kulcha", name: "Street Style Tawa Kulcha with Soya Chaap Makhani", desc: "", badge: "", img: CUT("Street-Style-Tawa-Kulcha-with-Soya-Chaap-Makhani"), prices: [{l: "Masala Dhania", v: 219}, {l: "Whole Wheat", v: 239}] },
  { tab: "Tawa Kulcha", name: "Street Style Tawa Kulcha with Paneer Makhani", desc: "", badge: "", img: CUT("Street-Style-Tawa-Kulcha-with-Paneer-Makhani"), prices: [{l: "Masala Dhania", v: 239}, {l: "Whole Wheat", v: 259}] },
  { tab: "Thalis & combos", name: "Aloo Masala Thali", desc: "2 Aloo Masala Amritsari Kulcha + Chana Punjabi + Dal Makhani / Nutri Masala (any 1) + Soya Chaap Tikka + Masala Chaach", badge: "", img: CUT("Aloo-Masala-Thali"), prices: [{l: "Regular", v: 349}, {l: "Masala", v: 379}, {l: "Desi Ghee", v: 429}] },
  { tab: "Thalis & combos", name: "Aloo Pyaaz Special Thali", desc: "2 Aloo Pyaaz Amritsari Kulcha + Chana Punjabi + Dal Makhani / Paneer Makhani (any 1) + Paneer Tikka (Small) + Sweet Lassi / Shikanji", badge: "", img: CUT("Aloo-Pyaaz-Special-Thali"), prices: [{l: "Regular", v: 479}, {l: "Masala", v: 509}, {l: "Desi Ghee", v: 559}] },
  { tab: "Thalis & combos", name: "Amritsari Combo Meal", desc: "Aloo Pyaaz Amritsari Kulcha with Chana Punjabi + Sweet Lassi / Shikanji + Chana Papdi Chaat (Single)", badge: "", img: CUT("Amritsari-Combo-Meal"), prices: [{l: "Regular", v: 267}, {l: "Masala", v: 287}, {l: "Desi Ghee", v: 317}] },
  { tab: "Thalis & combos", name: "Street Style Tawa Kulcha Combo Meal", desc: "Paneer Masala Amritsari Kulcha with Dal Makhani + Sweet Lassi / Shikanji + Chana Papdi Chaat (Single)", badge: "", img: CUT("Street-Style-Tawa-Kulcha-Combo-Meal"), prices: [{l: "Regular", v: 327}, {l: "Masala", v: 347}, {l: "Desi Ghee", v: 377}] },
  { tab: "Tikka & bites", name: "Soya Chaap Tikka", desc: "Smoky and flavour-packed, sold by the plate", badge: "Bestseller", img: CUT("Soya-Chaap-Tikka-1"), prices: [{l: "Small · 4 pc", v: 139}, {l: "Medium · 6 pc", v: 189}] },
  { tab: "Tikka & bites", name: "Paneer Tikka", desc: "Smoky and flavour-packed, sold by the plate", badge: "Bestseller", img: CUT("Paneer-Tikka-1"), prices: [{l: "Small · 4 pc", v: 169}, {l: "Medium · 6 pc", v: 219}] },
  { tab: "Tikka & bites", name: "Bheega Kulcha", desc: "", badge: "Bestseller", img: CUT("Bheega-Kulcha"), prices: [{l: "Masala Dhania", v: 119}, {l: "Whole Wheat", v: 129}] },
  { tab: "Tikka & bites", name: "Chana Papdi Chaat", desc: "", badge: "Bestseller", img: CUT("Chana-Papdi-Chaat"), prices: [{l: "Single", v: 89}, {l: "Double", v: 149}] },
  { tab: "Tikka & bites", name: "Vada Kulcha", desc: "", badge: "", img: CUT("Vada-Kulcha"), prices: [{l: "Masala Dhania", v: 49}, {l: "Whole Wheat", v: 59}] },
  { tab: "Tikka & bites", name: "Garlic Kulcha", desc: "", badge: "", img: CUT("Garlic-Kulcha-2"), prices: [{l: "Price", v: 89}] },
  { tab: "Drinks & dessert", name: "Sweet Lassi", desc: "", badge: "", img: CUT("Sweet-Lassi"), prices: [{l: "Price", v: 89}] },
  { tab: "Drinks & dessert", name: "Shikanji (Water / Soda)", desc: "", badge: "", img: CUT("Shikanji"), prices: [{l: "Price", v: 89}] },
  { tab: "Drinks & dessert", name: "Masala Chaach", desc: "", badge: "", img: CUT("Masala-Chaach"), prices: [{l: "Price", v: 59}] },
  { tab: "Drinks & dessert", name: "Chocolate Kulcha", desc: "", badge: "", img: CUT("chocolate-kulcha-2"), prices: [{l: "Price", v: 89}] },
]
