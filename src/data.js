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
export const LOGO = `${WP}/2026/06/koolchaas-logo-WHT.webp`
export const MASCOT = `${WP}/2026/12/2.png`
export const KULCHA_TOP = `${WP}/2026/07/Koolchaas_10801080_1.png`

export const nav = [
  { label: 'Menu', href: '#menu' },
  { label: 'Our Story', href: '#about' },
  { label: 'Franchise', href: '#franchise' },
  { label: 'Stores', href: '#stores' },
  { label: 'Gallery', href: '#gallery' },
]

export const heroText = 'It began in 2018 with one outlet, one tawa and one strong belief: a Kulcha should be flavourful and made in a kitchen you can trust. People came, they loved the taste, and the rest is history.'

export const HERO_BG = '#fff6df'

// Each chapter: a background colour, a giant word behind the 3D thali, and the dish photo shown on the thali.
export const chapters = [
  { word: 'Chana', color: '#5a1d0a', ink: '#ffffff', wordInk: 'rgba(255,200,0,0.35)', img: `${WP}/2026/12/Aloo-Pyaaz-Amritsari-Kulcha-with-Chana-Punjabi.png`, title: 'Amritsari Kulcha with Chana Punjabi.', text: 'A little crunch, a little spice, and a whole lot of hearty flavour!' },
  { word: 'Tawa', color: '#d81f50', ink: '#ffffff', wordInk: 'rgba(255,255,255,0.32)', img: `${WP}/2026/12/Street-Style-Tawa-Kulcha-with-Matra-Chatka.png`, title: 'Street Style Tawa Kulcha with Matra Chatka.', text: 'Tangy, spicy, and totally addictive!' },
  { word: 'Vada', color: '#ffc800', ink: '#2c1503', wordInk: 'rgba(44,21,3,0.22)', img: `${WP}/2026/12/Artboard-1.webp`, title: 'Vada Kulcha.', text: 'A crisp vada tucked into a soft, buttery kulcha, with chutneys on the side.' },
  { word: 'Bheega', color: '#2c1503', ink: '#ffffff', wordInk: 'rgba(230,41,92,0.45)', img: `${WP}/2026/12/Artboard-3.webp`, title: 'Bheega Kulcha.', text: 'Kulcha soaked in spicy chole, piled with onions and chutney. Messy in the best way.' },
  { word: 'Thali', color: '#fdf3d8', ink: '#2c1503', wordInk: 'rgba(230,41,92,0.3)', img: `${WP}/2026/12/Artboard-10.webp`, title: 'Combo Meals & Thalis.', text: 'Kulcha, curry and a cold drink on one plate. Everything you crave, in one order.' },
]

/** "Explore our range of Kulcha Meals". `curry` tints the 3D katori, `bits` picks what floats in it. */
const AK = 'Amritsari Kulcha', TK = 'Street Style Tawa Kulcha'
export const meals = [
  { base: AK, with: 'Chana Punjabi', text: 'A little crunch, a little spice, and a whole lot of hearty flavour!', curry: '#8a4a1c', bits: 'chana' },
  { base: AK, with: 'Dal Makhani', text: 'Buttery, creamy, and oh-so comforting!', curry: '#5b2412', bits: 'dal' },
  { base: AK, with: 'Paneer Makhani', text: 'A rich, creamy delight that makes every bite feel special!', curry: '#d9581f', bits: 'paneer' },
  { base: AK, with: 'Soya Chaap Makhani', text: 'A little indulgence, a lot of masala, and full-on desi goodness!', curry: '#c8501d', bits: 'chaap' },
  { base: AK, with: 'Nutri Masala', text: 'Bold, chatpata flavours with just the right amount of crunch!', curry: '#7a3414', bits: 'nutri' },
  { base: TK, with: 'Matra Chatka', text: 'Tangy, spicy, and totally addictive!', curry: '#9a7b2a', bits: 'matar' },
  { base: TK, with: 'Dal Makhani', text: 'Rich, comforting, and impossible to resist!', curry: '#5b2412', bits: 'dal' },
  { base: TK, with: 'Soya Chaap Makhani', text: 'Smoky, creamy, and worth every bite!', curry: '#c8501d', bits: 'chaap' },
  { base: TK, with: 'Nutri Masala', text: 'Desi flavours that are oh-so satisfying!', curry: '#7a3414', bits: 'nutri' },
  { base: TK, with: 'Chana Punjabi', text: 'Spicy, hearty, and packed with Punjabi punch!', curry: '#8a4a1c', bits: 'chana' },
  { base: TK, with: 'Paneer Makhani', text: 'Creamy, flavourful, and a total crowd-pleaser!', curry: '#d9581f', bits: 'paneer' },
]

/** Plates on the drag-to-turn wheel: everything beyond the kulcha. */
export const extras = [
  { name: 'Paneer Tikka', title: 'Smoky from the tandoor.', text: 'Paneer, peppers and onion, marinated, skewered and charred, served with mint chutney.', img: `${WP}/2026/12/Artboard-7.webp` },
  { name: 'Paneer Malai Tikka', title: 'Soft, creamy, mild.', text: 'Paneer in a rich malai marinade, grilled till just golden. For anyone who likes it gentle.', img: `${WP}/2026/12/Artboard-8.webp` },
  { name: 'Soya Chaap Tikka', title: 'Chaap, the Delhi way.', text: 'Masala-coated soya chaap, roasted on skewers and finished with lemon and onion.', img: `${WP}/2026/12/Artboard-9.webp` },
  { name: 'Chana Papdi Chaat', title: 'Crunch, tang, repeat.', text: 'Crisp papdi, chana, curd and chutneys with a shake of chaat masala.', img: `${WP}/2026/12/Artboard-2.webp` },
  { name: 'Masala Chaach', title: 'The perfect partner.', text: 'Chilled spiced buttermilk to cool down a hot, buttery kulcha.', img: `${WP}/2026/12/Artboard-11.webp` },
  { name: 'Shikanji', title: 'Nimbu, but better.', text: 'Fresh lime, black salt and a little masala, poured over ice.', img: `${WP}/2026/12/Artboard-12.webp` },
  { name: 'Sweet Lassi', title: 'Thick, cold, Punjabi.', text: 'Churned curd, sugar and a lot of love. Dessert in a glass.', img: `${WP}/2026/12/Artboard-13.webp` },
]

export const stats = [
  { value: 7, suffix: '', label: 'outlets and counting' },
  { value: 3, suffix: '', label: 'cities across Delhi-NCR and MP' },
  { value: 8, suffix: '+', label: 'years of the same taste' },
  { value: 98, suffix: '.53%', label: 'food safety audit score, Equinox Labs' },
]

export const trust = ['100% Pure Veg', 'Maa ke haath ka Kulcha', "India's No. 1 Kulcha Brand", 'Equinox Labs: 98.53% Food Safety', 'Excellent Hygiene Rating', 'Open Kitchen Concept', 'Swiggy par bhi, Zomato par bhi', 'Same taste since 2018']

/** "India's No. 1 Kulcha Brand": why people trust the kitchen. */
export const reasons = [
  { title: '100% Pure Veg', text: 'Every kulcha, curry and chaat on our menu is pure vegetarian. Always has been.' },
  { title: 'Maa ke haath ka Kulcha', text: 'Original recipes that have not changed since day one, made the way they are at home.' },
  { title: 'Open Kitchen Concept', text: 'Watch your kulcha being rolled, stuffed and baked. Nothing to hide, everything to taste.' },
  { title: '98.53% Food Safety', text: 'Our Food Safety Audit Score from Equinox Labs, earned by a kitchen that leaves no room for doubt.' },
  { title: 'Excellent Hygiene Rating', text: 'Hygiene and quality are not a checklist for us. They are why you can order with confidence.' },
  { title: 'Swiggy par bhi, Zomato par bhi', text: 'Made fresh, served hot. At the outlet, or at your door.' },
]

export const varieties = ['Amritsari Kulcha', 'Whole Wheat Amritsari Kulcha', 'Street Style Tawa Kulcha', 'Whole Wheat Street Style Tawa Kulcha', 'Vada Kulcha', 'Bheega Kulcha', 'Garlic Kulcha', 'Chocolate Kulcha']

export const stores = [
  { city: 'Gurugram', region: 'Delhi-NCR', note: 'Head office · Sector 42, Gurugram 122002', lat: 28.46, lon: 77.03 },
  { city: 'Rewa', region: 'Madhya Pradesh', note: 'Newest outlet · Atal Park, Civil Lines · 11am to 11pm', lat: 24.53, lon: 81.3 },
]

export const email = 'crm@koolchaas.com'
export const address = 'Sector 42, Gurugram 122002'
export const INSTAGRAM = 'https://www.instagram.com/koolchaas01/'

export const enquiryChoices = ['Franchise', 'Bulk order', 'Feedback', 'Career']

/** Gallery deck ("Feed your feed") */
export const gallery = [
  { title: 'Aloo Pyaaz Amritsari Kulcha', tag: 'Kulcha', img: `${WP}/2026/07/g2.webp` },
  { title: 'Vada Kulcha', tag: 'Kulcha', img: `${WP}/2026/07/Vada-Kulcha.webp` },
  { title: 'Bheega Kulcha', tag: 'Kulcha', img: `${WP}/2026/07/bheegakulcha-horizontal.webp` },
  { title: 'Paneer Tikka', tag: 'Tikka', img: `${WP}/2026/07/g3.webp` },
  { title: 'Chana Papdi Chaat', tag: 'Chaat', img: `${WP}/2026/07/CHANA-PAPDI-CHAAT.webp` },
  { title: 'Paneer Malai Tikka', tag: 'Tikka', img: `${WP}/2026/07/SHUT5868.webp` },
  { title: 'Sweet Lassi', tag: 'Drinks', img: `${WP}/2026/07/g6.webp` },
  { title: 'Shikanji', tag: 'Drinks', img: `${WP}/2026/07/g1.webp` },
]

export const footerLinks = [
  { label: 'About us', href: `${SITE}/about-us/` },
  { label: 'Menu', href: MENU_URL },
  { label: 'Franchise', href: FRANCHISE_URL },
  { label: 'Store locator', href: STORES_URL },
  { label: 'Gallery', href: `${SITE}/gallery/` },
  { label: 'FAQs', href: `${SITE}/faqs/` },
  { label: 'Career', href: `${SITE}/career/` },
  { label: 'Contact us', href: CONTACT_URL },
]
