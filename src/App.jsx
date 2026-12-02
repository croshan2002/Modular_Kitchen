import { useEffect, useState } from 'react'
import Nav from './components/Nav'
import Builder from './components/Builder'
import Sections from './components/Sections'
import Visit from './components/Visit'
import Faq from './components/Faq'
import Footer from './components/Footer'
import { STARTER } from './lib/content'
import { initSmoothScroll } from './lib/smooth'

const readTheme = () => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light')
const THEME_COLOUR = { light: '#f3f4f6', dark: '#15130f' }

export default function App() {
  const [theme, setTheme] = useState('light')
  const [mounted, setMounted] = useState(false)
  const [mods, setMods] = useState(() => STARTER.map((kind, i) => ({ uid: `${kind}-${i}`, kind })))
  const [wall, setWall] = useState(12)
  const [finish, setFinish] = useState('matte')
  const [top, setTop] = useState('granite')

  useEffect(() => {
    setTheme(readTheme())
    setMounted(true)
    return initSmoothScroll()
  }, [])

  const toggleTheme = () => {
    const next = readTheme() === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    try {
      localStorage.setItem('rasoi-theme', next)
    } catch {
      /* private mode */
    }
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOUR[next])
    setTheme(next)
  }

  return (
    <>
      <Nav onToggleTheme={toggleTheme} theme={mounted ? theme : null} />
      <main id="main">
        <Builder theme={theme} mounted={mounted} mods={mods} setMods={setMods} wall={wall} setWall={setWall} finish={finish} setFinish={setFinish} top={top} setTop={setTop} />
        <Sections />
        <Visit />
        <Faq />
      </main>
      <Footer />
    </>
  )
}
