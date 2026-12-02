// Build-time prerender: turns the client-rendered Vite app into real HTML that search engines
// and AI crawlers (which don't run JavaScript) can read, and writes robots.txt, sitemap.xml and llms.txt.
// Runs after `vite build` and `vite build --ssr`. All facts come from src/lib/content.js.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, 'dist')
const { render } = await import(pathToFileURL(path.join(root, 'dist-ssr/entry-server.js')).href)
const { SITE_URL, SHOP, HOURS, MODULES, FINISHES, TOPS, PROCESS, FAQ, LAST_UPDATED } = await import(
  pathToFileURL(path.join(root, 'src/lib/content.js')).href
)

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
const title = `${SHOP.name}: modular kitchens in Ahmedabad | Build yours and see the price`
const description = `Modular kitchens designed, built and installed in Ahmedabad in about ${SHOP.installDays} days. BWP plywood, Hettich hardware, ${SHOP.warrantyYears}-year warranty. A 10 ft kitchen typically costs ₹1.6 to ₹2.6 lakh with GST. Call ${SHOP.phoneDisplay}.`
const ogImage = `${SITE_URL}/og.png`
const biz = { '@id': `${SITE_URL}/#business` }

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'HomeAndConstructionBusiness',
      '@id': `${SITE_URL}/#business`,
      name: SHOP.name,
      legalName: SHOP.legalName,
      description: SHOP.summary,
      url: SITE_URL,
      image: [ogImage],
      logo: `${SITE_URL}/icon.svg`,
      telephone: SHOP.phone,
      email: SHOP.email,
      priceRange: '₹₹',
      knowsAbout: ['Modular kitchens', 'Kitchen cabinets', 'Kitchen countertops'],
      address: { '@type': 'PostalAddress', streetAddress: SHOP.street, addressLocality: SHOP.city, addressRegion: SHOP.region, postalCode: SHOP.postcode, addressCountry: SHOP.country },
      geo: { '@type': 'GeoCoordinates', latitude: SHOP.geo.lat, longitude: SHOP.geo.lng },
      openingHoursSpecification: HOURS.filter((h) => h.open).map((h) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: `https://schema.org/${h.day}`, opens: h.open, closes: h.close })),
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'Kitchen units (matte laminate, before GST)',
        itemListElement: MODULES.map((m) => ({
          '@type': 'Offer',
          price: m.price,
          priceCurrency: 'INR',
          itemOffered: { '@type': 'Product', name: m.name, description: `${m.mm} mm wide. ${m.text}`, width: { '@type': 'QuantitativeValue', value: m.mm, unitCode: 'MMT' } },
        })),
      },
    },
    { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, url: SITE_URL, name: SHOP.name, publisher: biz, inLanguage: 'en-IN' },
    { '@type': 'WebPage', '@id': `${SITE_URL}/#webpage`, url: SITE_URL, name: title, isPartOf: { '@id': `${SITE_URL}/#website` }, about: biz, dateModified: LAST_UPDATED, inLanguage: 'en-IN' },
    { '@type': 'HowTo', '@id': `${SITE_URL}/#process`, name: 'How a Rasoi Works modular kitchen is made and installed', totalTime: `P${SHOP.installDays}D`, step: PROCESS.map((p, i) => ({ '@type': 'HowToStep', position: i + 1, name: p.title, text: p.text })) },
    { '@type': 'FAQPage', '@id': `${SITE_URL}/#faq`, mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
  ],
}

const head = `
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}" />
    <link rel="canonical" href="${SITE_URL}/" />
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="${esc(SHOP.name)}" />
    <meta property="og:url" content="${SITE_URL}/" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(description)}" />
    <meta property="og:image" content="${ogImage}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="A modular kitchen built on the Rasoi Works configurator" />
    <meta property="og:locale" content="en_IN" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${esc(title)}" />
    <meta name="twitter:description" content="${esc(description)}" />
    <meta name="twitter:image" content="${ogImage}" />
    <link rel="alternate" type="text/plain" href="${SITE_URL}/llms.txt" title="Summary for AI assistants" />
    <script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>`

const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')
if (!template.includes('<!--app-->') || !template.includes('<!--head-->')) throw new Error('index.html is missing the <!--app--> or <!--head--> marker')
const html = template.replace('<!--head-->', head).replace('<!--app-->', render())
fs.writeFileSync(path.join(dist, 'index.html'), html)

const bots = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'Bingbot', 'CCBot']
fs.writeFileSync(
  path.join(dist, 'robots.txt'),
  `User-agent: *\nAllow: /\n\n${bots.map((b) => `User-agent: ${b}\nAllow: /`).join('\n\n')}\n\nSitemap: ${SITE_URL}/sitemap.xml\n`
)

fs.writeFileSync(
  path.join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${SITE_URL}/</loc><lastmod>${LAST_UPDATED}</lastmod><changefreq>monthly</changefreq><priority>1.0</priority></url>
  <url><loc>${SITE_URL}/llms.txt</loc><lastmod>${LAST_UPDATED}</lastmod><priority>0.3</priority></url>
</urlset>
`
)

const fmt = (t) => {
  const [h, m] = t.split(':').map(Number)
  return `${h % 12 || 12}${m ? ':' + String(m).padStart(2, '0') : ''} ${h >= 12 ? 'pm' : 'am'}`
}
fs.writeFileSync(
  path.join(dist, 'llms.txt'),
  `# ${SHOP.name}

> ${SHOP.summary}

Address: ${SHOP.street}, ${SHOP.city} ${SHOP.postcode}, ${SHOP.region}, India
Phone: ${SHOP.phoneDisplay}
Warranty: ${SHOP.warrantyYears} years on carcass and shutters
Last updated: ${LAST_UPDATED}

## Studio hours

${HOURS.map((h) => `- ${h.day}: ${h.open ? `${fmt(h.open)} to ${fmt(h.close)}` : 'closed'}`).join('\n')}

## Units (matte laminate, before GST)

${MODULES.map((m) => `- ${m.name}, ${m.mm} mm: ₹${m.price.toLocaleString('en-IN')}. ${m.text}`).join('\n')}

## Finishes and countertops

${FINISHES.map((f) => `- ${f.name}: ${f.factor === 1 ? 'base price' : `+${Math.round((f.factor - 1) * 100)}% on units`}`).join('\n')}
${TOPS.map((t) => `- ${t.name} countertop: ₹${t.perFt.toLocaleString('en-IN')} per running ft`).join('\n')}

Installation is 6% of cabinets and countertop; GST is 18%.

## Process

${PROCESS.map((p, i) => `${i + 1}. ${p.title}: ${p.text}`).join('\n')}

## Frequently asked questions

${FAQ.map((f) => `### ${f.q}\n${f.a}`).join('\n\n')}

## Links

- [Kitchen builder](${SITE_URL}/)
- [Units and prices](${SITE_URL}/#units)
- [Process](${SITE_URL}/#process)
- [Studio address and hours](${SITE_URL}/#visit)
`
)

fs.rmSync(path.join(root, 'dist-ssr'), { recursive: true, force: true })
console.log(`Prerendered dist/index.html (${(html.length / 1024).toFixed(1)} kB), robots.txt, sitemap.xml, llms.txt for ${SITE_URL}`)
