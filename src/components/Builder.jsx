import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { FINISHES, MODULES, MODULE_BY_ID, SHOP, TOPS, WALLS, inr, lakh, quote } from '../lib/content'
import SceneBoundary from './SceneBoundary'

const Scene = lazy(() => import('../three/Scene'))
const ease = [0.23, 1, 0.32, 1]

export default function Builder({ theme, mounted, mods, setMods, wall, setWall, finish, setFinish, top, setTop }) {
  const stage = useRef()
  const labels = useRef({})
  const [view, setView] = useState('3q')
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState(null)
  const [msg, setMsg] = useState('')
  const [running, setRunning] = useState(true)

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setRunning(e.isIntersecting), { rootMargin: '100px' })
    io.observe(stage.current)
    return () => io.disconnect()
  }, [])

  const wallMm = WALLS.find((w) => w.id === wall).mm
  const used = (row) => mods.filter((m) => MODULE_BY_ID[m.kind].row === row).reduce((s, m) => s + MODULE_BY_ID[m.kind].mm, 0)
  // wall units can't sit in front of a tall unit, so that space counts as used on the wall row too
  const tallMm = mods.filter((m) => m.kind === 'tall').reduce((s, m) => s + MODULE_BY_ID[m.kind].mm, 0)
  const room = { base: wallMm - used('base'), wall: wallMm - used('wall') - tallMm }
  const q = useMemo(() => quote(mods, finish, top), [mods, finish, top])
  const sel = mods.find((m) => m.uid === selected)

  const add = (kind) => {
    const d = MODULE_BY_ID[kind]
    if (d.mm > room[d.row]) {
      setMsg(`Only ${Math.max(0, room[d.row])} mm left on the ${d.row === 'base' ? 'counter' : 'wall'} row. Remove something or pick a longer wall.`)
      return
    }
    const uid = `${kind}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`
    setMods((l) => [...l, { uid, kind }])
    setSelected(uid)
    setMsg(`${d.name} added.`)
  }
  const remove = (uid) => {
    setMods((l) => l.filter((m) => m.uid !== uid))
    setSelected(null)
    setMsg('Removed.')
  }
  const nudge = (uid, dir) =>
    setMods((l) => {
      const row = MODULE_BY_ID[l.find((m) => m.uid === uid).kind].row
      const same = l.filter((m) => MODULE_BY_ID[m.kind].row === row)
      const i = same.findIndex((m) => m.uid === uid)
      const j = i + dir
      if (j < 0 || j >= same.length) return l
      ;[same[i], same[j]] = [same[j], same[i]]
      const other = l.filter((m) => MODULE_BY_ID[m.kind].row !== row)
      return row === 'base' ? [...same, ...other] : [...other, ...same]
    })
  const changeWall = (id) => {
    const mm = WALLS.find((w) => w.id === id).mm
    // drop modules from the end of each row until they fit
    setMods((l) => {
      let base = 0
      let wl = 0
      const tall = l.filter((m) => m.kind === 'tall').reduce((s, m) => s + MODULE_BY_ID[m.kind].mm, 0)
      return l.filter((m) => {
        const d = MODULE_BY_ID[m.kind]
        if (d.row === 'base') return (base += d.mm) <= mm
        return (wl += d.mm) <= mm - tall
      })
    })
    setWall(id)
    setMsg('')
  }

  return (
    <section id="top" className="hero" aria-labelledby="hero-title">
      <div className="hero__copy">
        <h1 id="hero-title" className="h1">
          Modular kitchens in Ahmedabad. Build yours and see the price.
        </h1>
        <p className="summary">{SHOP.summary}</p>
      </div>

      <div className="builder">
        <div className="k" ref={stage}>
          <div className="k__stage" ref={(el) => (labels.current.wrap = el)} data-view={view}>
            {mounted && (
              <SceneBoundary>
                <Suspense fallback={null}>
                  <Scene
                    theme={theme}
                    wallMm={wallMm}
                    mods={mods}
                    finish={finish}
                    top={top}
                    view={view}
                    open={open}
                    selected={selected}
                    onSelect={setSelected}
                    onReorder={setMods}
                    labelRefs={labels}
                    running={running}
                  />
                </Suspense>
              </SceneBoundary>
            )}
            {mounted &&
              mods.map((m) => (
                <span key={m.uid} ref={(el) => (labels.current[m.uid] = el)} className="dim" aria-hidden="true">
                  {MODULE_BY_ID[m.kind].mm}
                </span>
              ))}
            <div className="k__tools">
              <div className="seg" role="radiogroup" aria-label="View">
                {[
                  ['3q', '3/4 view'],
                  ['front', 'Elevation'],
                ].map(([id, label]) => (
                  <label key={id} className="seg__opt">
                    <input type="radio" name="view" checked={view === id} onChange={() => setView(id)} />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
              <button className="chipbtn" aria-pressed={open} onClick={() => setOpen((o) => !o)}>
                {open ? 'Close all' : 'Open all'}
              </button>
            </div>
            <p className="k__hint" aria-hidden="true">
              Tap a unit to open it. Drag it sideways to move it.
            </p>
          </div>
          <div className="rows" aria-live="polite">
            {[
              ['base', 'Counter row'],
              ['wall', 'Wall row'],
            ].map(([row, label]) => {
              const left = room[row]
              return (
                <div key={row} className="row">
                  <span>{label}</span>
                  <span className="bar">
                    <span style={{ transform: `scaleX(${Math.min(1, 1 - left / wallMm)})` }} />
                  </span>
                  <span className="row__left">{left} mm free</span>
                </div>
              )
            })}
          </div>
        </div>

        <aside className="side" aria-label="Kitchen builder">
          <div className="block">
            <h2 className="block__title">Wall length</h2>
            <div className="seg" role="radiogroup" aria-label="Wall length">
              {WALLS.map((w) => (
                <label key={w.id} className="seg__opt">
                  <input type="radio" name="wall" checked={wall === w.id} onChange={() => changeWall(w.id)} />
                  <span>{w.name}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="block">
            <h2 className="block__title">Add a unit</h2>
            <ul className="cat">
              {MODULES.map((m) => (
                <li key={m.id}>
                  <button className="cat__item" onClick={() => add(m.id)} disabled={m.mm > room[m.row]}>
                    <span className="cat__name">{m.name}</span>
                    <span className="cat__meta">
                      {m.mm} mm, {inr(m.price)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <p className="msg" role="status">
              {msg}
            </p>
          </div>

          <AnimatePresence mode="popLayout" initial={false}>
            {sel && (
              <motion.div
                key={sel.uid}
                className="block selcard"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.12 } }}
                transition={{ duration: 0.2, ease }}
              >
                <p className="selcard__name">{MODULE_BY_ID[sel.kind].name}</p>
                <p className="selcard__text">{MODULE_BY_ID[sel.kind].text}</p>
                <div className="selcard__actions">
                  <button className="chipbtn" onClick={() => nudge(sel.uid, -1)} aria-label="Move left">
                    ← Move
                  </button>
                  <button className="chipbtn" onClick={() => nudge(sel.uid, 1)} aria-label="Move right">
                    Move →
                  </button>
                  <button className="link" onClick={() => remove(sel.uid)}>
                    Remove
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="block">
            <h2 className="block__title">Shutters</h2>
            <div className="swatches" role="radiogroup" aria-label="Shutter finish">
              {FINISHES.map((f) => (
                <label key={f.id} className="sw">
                  <input type="radio" name="finish" checked={finish === f.id} onChange={() => setFinish(f.id)} />
                  <span style={{ '--c': f.colour }}>{f.name}</span>
                </label>
              ))}
            </div>
            <h2 className="block__title">Countertop</h2>
            <div className="swatches" role="radiogroup" aria-label="Countertop">
              {TOPS.map((t) => (
                <label key={t.id} className="sw">
                  <input type="radio" name="top" checked={top === t.id} onChange={() => setTop(t.id)} />
                  <span style={{ '--c': t.colour }}>{t.name}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="block quote">
            <h2 className="block__title">Estimate</h2>
            <dl>
              <div>
                <dt>Cabinets and appliances</dt>
                <dd>{inr(q.cabinets)}</dd>
              </div>
              <div>
                <dt>Countertop, {q.topFt} running ft</dt>
                <dd>{inr(q.counter)}</dd>
              </div>
              <div>
                <dt>Installation</dt>
                <dd>{inr(q.install)}</dd>
              </div>
              <div>
                <dt>GST 18%</dt>
                <dd>{inr(q.gst)}</dd>
              </div>
            </dl>
            <p className="quote__total">
              {lakh(q.total)}
              <span>{inr(q.total)}</span>
            </p>
            <a className="btn" href={`tel:${SHOP.phone.replace(/\s/g, '')}`}>
              Book a free measurement
            </a>
          </div>
        </aside>
      </div>
    </section>
  )
}
