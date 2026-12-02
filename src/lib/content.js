// Every fact on the page, in the JSON-LD and in llms.txt comes from this file.
export const SITE_URL = (
  (typeof process !== 'undefined' && process.env && process.env.VITE_SITE_URL) ||
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_SITE_URL) ||
  'https://www.example.com'
).replace(/\/$/, '')

export const LAST_UPDATED = '2026-12-02'

export const SHOP = {
  name: 'Rasoi Works',
  legalName: 'Rasoi Works Interiors Pvt. Ltd.',
  summary:
    'Rasoi Works designs, builds and installs modular kitchens in Ahmedabad. Cabinets are made in our factory in Changodar from BWP plywood with Hettich soft-close hardware, and installed in about 21 days from sign-off with a 10-year warranty on the carcass. A 10-foot straight kitchen typically costs ₹1.6 to ₹2.6 lakh including countertop and GST.',
  street: '3rd Floor, Shivalik Arcade, near Prahlad Nagar Garden, Satellite',
  city: 'Ahmedabad',
  region: 'Gujarat',
  postcode: '380015',
  country: 'IN',
  phone: '+91 79 4900 4400',
  phoneDisplay: '079 4900 4400',
  email: 'hello@rasoiworks.example',
  geo: { lat: 23.0126, lng: 72.5108 },
  warrantyYears: 10,
  installDays: 21,
}

export const HOURS = [
  { day: 'Monday', short: 'Mo', open: '10:30', close: '19:30' },
  { day: 'Tuesday', short: 'Tu', open: '10:30', close: '19:30' },
  { day: 'Wednesday', short: 'We', open: null, close: null },
  { day: 'Thursday', short: 'Th', open: '10:30', close: '19:30' },
  { day: 'Friday', short: 'Fr', open: '10:30', close: '19:30' },
  { day: 'Saturday', short: 'Sa', open: '10:30', close: '20:00' },
  { day: 'Sunday', short: 'Su', open: '11:00', close: '19:00' },
]

export const WALLS = [
  { id: 8, name: '8 ft', mm: 2440 },
  { id: 10, name: '10 ft', mm: 3050 },
  { id: 12, name: '12 ft', mm: 3660 },
]

// Prices are for matte laminate shutters; other finishes apply a factor.
// row: base (floor) or wall (hung); front: what opens.
export const MODULES = [
  { id: 'drawers', name: 'Drawer stack', row: 'base', mm: 600, price: 18500, front: 'drawers', n: 3, text: 'Three soft-close drawers for cutlery, pans and dabbas.' },
  { id: 'sink', name: 'Sink unit', row: 'base', mm: 900, price: 16000, front: 'doors', n: 2, text: 'Double-door cabinet under a stainless steel sink, with a plinth-level tray.' },
  { id: 'hob', name: 'Hob unit', row: 'base', mm: 900, price: 24000, front: 'drawers', n: 2, text: 'Two deep drawers under a 4-burner glass hob (hob included).' },
  { id: 'cabinet', name: 'Base cabinet', row: 'base', mm: 450, price: 9500, front: 'doors', n: 1, text: 'A single-door cabinet with one adjustable shelf.' },
  { id: 'pullout', name: 'Bottle pull-out', row: 'base', mm: 300, price: 14000, front: 'pullout', n: 1, text: 'A narrow pull-out for oil bottles and masalas next to the hob.' },
  { id: 'tall', name: 'Tall unit', row: 'base', mm: 600, price: 38000, front: 'tall', n: 2, text: 'A floor-to-ceiling column for an oven and microwave, with storage above and below.' },
  { id: 'wall', name: 'Wall cabinet', row: 'wall', mm: 600, price: 11000, front: 'doors', n: 2, text: 'A two-door cabinet hung at eye level.' },
  { id: 'lift', name: 'Lift-up cabinet', row: 'wall', mm: 900, price: 15500, front: 'lift', n: 1, text: 'A wide cabinet with a gas-strut lift-up door.' },
  { id: 'chimney', name: 'Chimney', row: 'wall', mm: 900, price: 28000, front: 'none', n: 0, text: 'A 1,200 m³/h auto-clean chimney, ducted outside.' },
]
export const MODULE_BY_ID = Object.fromEntries(MODULES.map((m) => [m.id, m]))

export const FINISHES = [
  { id: 'matte', name: 'Matte laminate', colour: '#c9cfc3', factor: 1 },
  { id: 'walnut', name: 'Walnut laminate', colour: '#7a5236', factor: 1.1 },
  { id: 'acrylic', name: 'Gloss acrylic', colour: '#f3f1ec', factor: 1.25 },
  { id: 'pu', name: 'Charcoal PU', colour: '#33363a', factor: 1.4 },
]
export const TOPS = [
  { id: 'granite', name: 'Black granite', colour: '#1c1c1e', perFt: 1400 },
  { id: 'quartz', name: 'White quartz', colour: '#ecebe7', perFt: 3200 },
]
export const INSTALL = 0.06
export const GST = 0.18

export const STARTER = ['tall', 'hob', 'drawers', 'sink', 'wall', 'chimney', 'wall']

export const PROCESS = [
  { title: 'Measure', text: 'A designer measures your kitchen and marks plumbing, gas and electrical points. Free within Ahmedabad.' },
  { title: 'Design and quote', text: 'You get a 3D design and an itemised quote in two days, and can change modules and finishes before you sign.' },
  { title: 'Factory build', text: 'Cabinets are cut, edge-banded and pre-drilled in our Changodar factory over about two weeks.' },
  { title: 'Install', text: 'A team of two installs the cabinets, countertop, sink and appliances in two to three days.' },
  { title: 'Handover', text: 'We adjust every hinge and drawer with you, and hand over the warranty card and care guide.' },
]

export const FAQ = [
  {
    q: 'How much does a modular kitchen cost in Ahmedabad?',
    a: 'A 10-foot straight kitchen with matte laminate shutters, granite and Hettich hardware typically costs ₹1.6 to ₹2.6 lakh including installation and GST, depending on the modules. Gloss acrylic or PU shutters add 25 to 40% to the cabinets.',
  },
  {
    q: 'How long does it take to install a modular kitchen?',
    a: 'About 21 days from design sign-off: two weeks in the factory and two to three days of installation on site.',
  },
  {
    q: 'What material are the cabinets made of?',
    a: 'BWP (boiling water proof) plywood for the carcass, with laminate, acrylic or PU on the shutters. We do not use particle board in wet areas such as the sink unit.',
  },
  {
    q: 'What warranty do you give?',
    a: '10 years on the cabinet carcass and shutters against manufacturing defects, and the maker’s warranty on hardware and appliances (Hettich gives lifetime on hinges).',
  },
  {
    q: 'Is the quote on this page final?',
    a: 'It is an estimate from our standard prices. The final quote comes after we measure your kitchen, because wall lengths, plumbing and electrical points can change the module sizes.',
  },
  {
    q: 'Do you include the hob, chimney and sink?',
    a: 'Yes, when you choose the hob unit and chimney modules: a 4-burner glass hob and a 1,200 m³/h auto-clean chimney are included. The sink unit includes a stainless steel sink; the tap is extra.',
  },
  {
    q: 'Where is the Rasoi Works studio?',
    a: '3rd Floor, Shivalik Arcade, near Prahlad Nagar Garden, Satellite, Ahmedabad 380015. Open every day except Wednesday, 10:30 am to 7:30 pm (8 pm on Saturday, 11 am to 7 pm on Sunday).',
  },
]

export function quote(mods, finishId, topId) {
  const f = FINISHES.find((x) => x.id === finishId)
  const t = TOPS.find((x) => x.id === topId)
  const cabinets = mods.reduce((s, m) => s + MODULE_BY_ID[m.kind].price * (MODULE_BY_ID[m.kind].front === 'none' ? 1 : f.factor), 0)
  const topMm = mods.filter((m) => MODULE_BY_ID[m.kind].row === 'base' && m.kind !== 'tall').reduce((s, m) => s + MODULE_BY_ID[m.kind].mm, 0)
  const topFt = Math.ceil((topMm / 304.8) * 2) / 2
  const counter = topFt * t.perFt
  const install = Math.round((cabinets + counter) * INSTALL)
  const pre = cabinets + counter + install
  const gst = Math.round(pre * GST)
  return { cabinets: Math.round(cabinets), counter, topFt, install, gst, total: Math.round(pre + gst) }
}
export const inr = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`
export const lakh = (n) => `₹${(n / 1e5).toFixed(2)} lakh`
