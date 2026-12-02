import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import { MODULE_BY_ID, FINISHES, TOPS } from '../lib/content'
import { prefersReducedMotion } from '../lib/store'

/* metres. Base units: 600 deep (z -0.6..0), 720 carcass on a 100 plinth, 40 counter. Wall units hang at 1.45–2.15. */
const PLINTH = 0.1
const CARCASS = 0.72
const TOP = 0.04
const WALL_Y = 1.45
const WALL_H = 0.7
const TALL_H = 2.15
const ease = (k, dt) => (prefersReducedMotion ? 1 : 1 - Math.exp(-dt * k))

/* where each module sits: base row from the left; wall row from the left, stepping over tall units */
export function layout(mods, wallMm) {
  const start = -wallMm / 2000
  let xb = start
  const tall = []
  const out = {}
  mods.forEach((m) => {
    const d = MODULE_BY_ID[m.kind]
    if (d.row !== 'base') return
    out[m.uid] = xb + d.mm / 2000
    if (d.front === 'tall') tall.push([xb, xb + d.mm / 1000])
    xb += d.mm / 1000
  })
  let xw = start
  mods.forEach((m) => {
    const d = MODULE_BY_ID[m.kind]
    if (d.row !== 'wall') return
    const w = d.mm / 1000
    let moved = true
    while (moved) {
      moved = false
      for (const [a, b] of tall)
        if (xw < b - 1e-6 && xw + w > a + 1e-6) {
          xw = b
          moved = true
        }
    }
    out[m.uid] = xw + w / 2
    xw += w
  })
  return { x: out, baseEnd: xb, wallEnd: xw, start }
}

/* ---------------- one module ---------------- */
function Module({ m, x, mats, open, selected, onSelect, onDragTo, dragState }) {
  const d = MODULE_BY_ID[m.kind]
  const w = d.mm / 1000 - 0.004
  const g = useRef()
  const fronts = useRef([])
  const isWall = d.row === 'wall'
  const isTall = d.front === 'tall'
  const h = isTall ? TALL_H - PLINTH : isWall ? WALL_H : CARCASS
  const depth = isWall ? 0.35 : 0.58
  const y0 = isWall ? WALL_Y : PLINTH
  const { camera, gl, raycaster } = useThree()
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, 1), -0.05), [])
  const hit = useMemo(() => new THREE.Vector3(), [])
  const ndc = useMemo(() => new THREE.Vector2(), [])
  const drag = useRef(null)

  useFrame((_, dt) => {
    if (!g.current) return
    const dragging = dragState.current?.uid === m.uid
    const tx = dragging ? dragState.current.x : x
    g.current.position.x = THREE.MathUtils.lerp(g.current.position.x, tx, ease(dragging ? 30 : 12, dt))
    g.current.position.z = THREE.MathUtils.lerp(g.current.position.z, dragging ? 0.18 : 0, ease(14, dt))
    // doors swing on their hinges, drawers slide, lift-ups rise
    fronts.current.forEach((f, i) => {
      if (!f) return
      const k = ease(8, dt)
      if (f.userData.kind === 'door') f.rotation.y = THREE.MathUtils.lerp(f.rotation.y, open ? f.userData.dir * 1.75 : 0, k)
      if (f.userData.kind === 'drawer') f.position.z = THREE.MathUtils.lerp(f.position.z, open ? 0.32 + i * 0.04 : 0, k)
      if (f.userData.kind === 'lift') f.rotation.x = THREE.MathUtils.lerp(f.rotation.x, open ? -1.25 : 0, k)
    })
  })

  // fronts
  const items = []
  const gap = 0.004
  if (d.front === 'doors' || d.front === 'tall') {
    const rows = d.front === 'tall' ? [[0, 0.62], [0.62, 1]] : [[0, 1]]
    const cols = d.front === 'tall' ? 1 : d.n
    rows.forEach(([r0, r1], ri) =>
      Array.from({ length: cols }, (_, ci) => {
        const dw = w / cols
        const left = -w / 2 + ci * dw
        const dir = cols === 2 && ci === 1 ? -1 : 1 // hinge on the outer edge
        const hingeX = dir === 1 ? left : left + dw
        items.push({ kind: 'door', dir: dir === 1 ? -1 : 1, hinge: [hingeX, y0 + h * r0, 0.01], size: [dw - gap, h * (r1 - r0) - gap], off: dir === 1 ? dw / 2 : -dw / 2, key: `d${ri}${ci}` })
      })
    )
  } else if (d.front === 'drawers' || d.front === 'pullout') {
    const n = d.n
    const ratios = n === 3 ? [0.28, 0.33, 0.39] : n === 2 ? [0.45, 0.55] : [1]
    let acc = 0
    ratios
      .slice()
      .reverse()
      .forEach((r, i) => {
        items.push({ kind: 'drawer', pos: [0, y0 + h * (acc + r / 2), 0.01], size: [w - gap, h * r - gap], key: `w${i}` })
        acc += r
      })
  } else if (d.front === 'lift') {
    items.push({ kind: 'lift', hinge: [0, y0 + h, 0.01], size: [w - gap, h - gap], key: 'l' })
  }

  const pointerX = (e) => {
    const r = gl.domElement.getBoundingClientRect()
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
    raycaster.setFromCamera(ndc, camera)
    return raycaster.ray.intersectPlane(plane, hit) ? hit.x : null
  }

  return (
    <group
      ref={g}
      position={[x, 0, 0]}
      onPointerDown={(e) => {
        e.stopPropagation()
        e.target.setPointerCapture?.(e.pointerId)
        const px = pointerX(e.nativeEvent || e)
        drag.current = { startX: px, offset: px != null ? g.current.position.x - px : 0, moved: false }
      }}
      onPointerMove={(e) => {
        const dr = drag.current
        if (!dr || dr.startX == null) return
        const px = pointerX(e.nativeEvent || e)
        if (px == null) return
        if (!dr.moved && Math.abs(px - dr.startX) > 0.04) {
          dr.moved = true
          dragState.current = { uid: m.uid, x: px + dr.offset }
        }
        if (dr.moved) {
          dragState.current.x = px + dr.offset
          onDragTo(m.uid, px + dr.offset, false)
        }
      }}
      onPointerUp={(e) => {
        const dr = drag.current
        drag.current = null
        if (dr?.moved) {
          onDragTo(m.uid, dragState.current.x, true)
          dragState.current = null
        } else onSelect(m.uid)
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        document.body.style.cursor = 'grab'
      }}
      onPointerOut={() => (document.body.style.cursor = '')}
    >
      {/* carcass */}
      <mesh position={[0, y0 + h / 2, -depth / 2]} material={mats.carcass} castShadow receiveShadow>
        <boxGeometry args={[w, h, depth]} />
      </mesh>
      {!isWall && !isTall && (
        <>
          <mesh position={[0, PLINTH / 2, -0.06 - (depth - 0.1) / 2]} material={mats.plinth}>
            <boxGeometry args={[w, PLINTH, depth - 0.1]} />
          </mesh>
          <mesh position={[0, PLINTH + CARCASS + TOP / 2, -0.29]} material={mats.top} castShadow receiveShadow>
            <boxGeometry args={[w + 0.004, TOP, 0.62]} />
          </mesh>
        </>
      )}
      {isTall && (
        <mesh position={[0, PLINTH / 2, -0.06 - (depth - 0.1) / 2]} material={mats.plinth}>
          <boxGeometry args={[w, PLINTH, depth - 0.1]} />
        </mesh>
      )}
      {/* fronts */}
      {items.map((it, i) => {
        if (it.kind === 'door')
          return (
            <group key={it.key} ref={(el) => (fronts.current[i] = el && Object.assign(el, { userData: { kind: 'door', dir: it.dir } }))} position={it.hinge}>
              <mesh position={[it.off, it.size[1] / 2, 0]} material={mats.shutter} castShadow>
                <boxGeometry args={[it.size[0], it.size[1], 0.018]} />
              </mesh>
            </group>
          )
        if (it.kind === 'drawer')
          return (
            <group key={it.key} ref={(el) => (fronts.current[i] = el && Object.assign(el, { userData: { kind: 'drawer' } }))}>
              <mesh position={it.pos} material={mats.shutter} castShadow>
                <boxGeometry args={[it.size[0], it.size[1], 0.018]} />
              </mesh>
              <mesh position={[it.pos[0], it.pos[1] + it.size[1] / 2 - 0.012, it.pos[2] + 0.012]} material={mats.handle}>
                <boxGeometry args={[it.size[0] * 0.9, 0.008, 0.006]} />
              </mesh>
              {/* the drawer box, visible when open */}
              <mesh position={[it.pos[0], it.pos[1] - 0.01, -0.25]} material={mats.inner}>
                <boxGeometry args={[it.size[0] - 0.04, it.size[1] - 0.05, 0.48]} />
              </mesh>
            </group>
          )
        return (
          <group key={it.key} ref={(el) => (fronts.current[i] = el && Object.assign(el, { userData: { kind: 'lift' } }))} position={it.hinge}>
            <mesh position={[0, -it.size[1] / 2, 0]} material={mats.shutter} castShadow>
              <boxGeometry args={[it.size[0], it.size[1], 0.018]} />
            </mesh>
          </group>
        )
      })}
      {/* appliances */}
      {m.kind === 'sink' && (
        <>
          <mesh position={[0, PLINTH + CARCASS + TOP + 0.001, -0.29]} material={mats.steel}>
            <boxGeometry args={[0.62, 0.004, 0.42]} />
          </mesh>
          <mesh position={[0, PLINTH + CARCASS + TOP + 0.16, -0.55]} rotation={[0.5, 0, 0]} material={mats.steel}>
            <cylinderGeometry args={[0.014, 0.014, 0.34, 10]} />
          </mesh>
        </>
      )}
      {m.kind === 'hob' && (
        <group position={[0, PLINTH + CARCASS + TOP + 0.003, -0.29]}>
          <mesh material={mats.glass}>
            <boxGeometry args={[0.76, 0.006, 0.5]} />
          </mesh>
          {[
            [-0.2, -0.11],
            [0.2, -0.11],
            [-0.2, 0.12],
            [0.2, 0.12],
          ].map(([bx, bz]) => (
            <mesh key={`${bx}${bz}`} position={[bx, 0.006, bz]} material={mats.steel}>
              <cylinderGeometry args={[0.06, 0.07, 0.012, 20]} />
            </mesh>
          ))}
        </group>
      )}
      {m.kind === 'chimney' && (
        <group position={[0, WALL_Y, 0]}>
          <mesh position={[0, 0.12, -0.25]} rotation={[-0.35, 0, 0]} material={mats.steel} castShadow>
            <boxGeometry args={[w - 0.02, 0.06, 0.5]} />
          </mesh>
          <mesh position={[0, 0.45, -0.38]} material={mats.steel}>
            <boxGeometry args={[0.3, 0.6, 0.24]} />
          </mesh>
        </group>
      )}
      {m.kind === 'tall' && (
        <mesh position={[0, PLINTH + 0.72, 0.006]} material={mats.glass}>
          <boxGeometry args={[w - 0.1, 0.42, 0.012]} />
        </mesh>
      )}
      {selected && (
        <mesh position={[0, y0 - 0.02, 0.02]} material={mats.select}>
          <boxGeometry args={[w - 0.04, 0.012, 0.012]} />
        </mesh>
      )}
    </group>
  )
}

/* ---------------- room ---------------- */
function Room({ wallMm, theme }) {
  const W = wallMm / 1000
  return (
    <group>
      <mesh position={[0, 1.35, -0.62]} receiveShadow>
        <boxGeometry args={[W + 0.2, 2.7, 0.04]} />
        <meshStandardMaterial color={theme === 'dark' ? '#3a362f' : '#ece9e3'} roughness={0.95} />
      </mesh>
      {/* tile backsplash between counter and wall units */}
      <mesh position={[0, 1.18, -0.598]}>
        <boxGeometry args={[W, 0.56, 0.004]} />
        <meshStandardMaterial color={theme === 'dark' ? '#4a463e' : '#f7f6f2'} roughness={0.3} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.6]} receiveShadow>
        <planeGeometry args={[W + 4, 3]} />
        <meshStandardMaterial color={theme === 'dark' ? '#24211c' : '#d9d3c9'} roughness={0.8} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[(s * (W + 0.24)) / 2, 1.35, 0.4]}>
          <boxGeometry args={[0.04, 2.7, 2]} />
          <meshStandardMaterial color={theme === 'dark' ? '#332f29' : '#e4e0d9'} roughness={0.95} />
        </mesh>
      ))}
    </group>
  )
}

/* ---------------- camera: elevation ↔ 3/4 ---------------- */
function Cam({ view, wallMm, labelRefs, mods, lay }) {
  const { camera, size } = useThree()
  const pos = useMemo(() => new THREE.Vector3(), [])
  const look = useMemo(() => new THREE.Vector3(0, 1.1, -0.3), [])
  const v = useMemo(() => new THREE.Vector3(), [])
  useFrame((_, dt) => {
    const W = wallMm / 1000
    const aspect = size.width / size.height
    if (view === 'front') {
      // nearly orthographic: far away with a narrow lens, like a drawing
      const fov = 14
      const need = Math.max((W + 0.5) / aspect, 2.6)
      const dist = need / 2 / Math.tan(THREE.MathUtils.degToRad(fov / 2))
      pos.set(0, 1.15, dist)
      camera.fov = THREE.MathUtils.lerp(camera.fov, fov, ease(4, dt))
    } else {
      const fov = 38
      // fit the run across the width; portrait screens show the middle 60% and can switch to elevation
      const tanH = Math.tan(THREE.MathUtils.degToRad(fov / 2)) * aspect
      const span = aspect < 1 ? W * 0.32 + 0.3 : W / 2 + 0.45
      const dist = Math.max(3.2, span / tanH + 0.6)
      pos.set(W * 0.42, 1.9, dist)
      camera.fov = THREE.MathUtils.lerp(camera.fov, fov, ease(4, dt))
    }
    camera.position.lerp(pos, ease(3.5, dt))
    camera.lookAt(look)
    camera.updateProjectionMatrix()

    // width labels under each module (front view only)
    const el = labelRefs.current
    if (!el.wrap) return
    const Wpx = el.wrap.clientWidth
    const Hpx = el.wrap.clientHeight
    mods.forEach((m) => {
      const b = el[m.uid]
      if (!b) return
      const d = MODULE_BY_ID[m.kind]
      v.set(lay.x[m.uid] ?? 0, d.row === 'wall' ? WALL_Y + WALL_H + 0.06 : -0.06, 0).project(camera)
      b.style.transform = `translate(${((v.x + 1) / 2) * Wpx}px, ${((1 - v.y) / 2) * Hpx}px)`
    })
  })
  return null
}

export default function Scene({ theme, wallMm, mods, finish, top, view, open, selected, onSelect, onReorder, labelRefs, running }) {
  const lay = useMemo(() => layout(mods, wallMm), [mods, wallMm])
  const dragState = useRef(null)
  const [preview, setPreview] = useState(null) // order while dragging
  const fin = FINISHES.find((f) => f.id === finish)
  const tp = TOPS.find((t) => t.id === top)
  const mats = useMemo(
    () => ({
      carcass: new THREE.MeshStandardMaterial({ color: '#e9e5dc', roughness: 0.8 }),
      inner: new THREE.MeshStandardMaterial({ color: '#d8d2c6', roughness: 0.9 }),
      plinth: new THREE.MeshStandardMaterial({ color: '#2a2a2a', roughness: 0.7 }),
      shutter: new THREE.MeshPhysicalMaterial({ color: '#c9cfc3', roughness: 0.6, clearcoat: 0 }),
      top: new THREE.MeshStandardMaterial({ color: '#1c1c1e', roughness: 0.25 }),
      handle: new THREE.MeshStandardMaterial({ color: '#1b1b1b', metalness: 0.6, roughness: 0.4 }),
      steel: new THREE.MeshStandardMaterial({ color: '#c4c8cc', metalness: 1, roughness: 0.25 }),
      glass: new THREE.MeshStandardMaterial({ color: '#0e0f10', roughness: 0.1, metalness: 0.4 }),
      select: new THREE.MeshBasicMaterial({ color: '#d9a21b' }),
    }),
    []
  )
  useEffect(() => {
    mats.shutter.color.set(fin.colour)
    mats.shutter.roughness = finish === 'acrylic' ? 0.08 : finish === 'pu' ? 0.35 : 0.65
    mats.shutter.clearcoat = finish === 'acrylic' ? 1 : 0
    mats.top.color.set(tp.colour)
    mats.select.color.set(theme === 'dark' ? '#f0b93a' : '#d9a21b')
  }, [fin, tp, finish, theme, mats])

  // while dragging, work out where the module would land and slide the others out of the way
  const onDragTo = (uid, x, done) => {
    const moving = mods.find((m) => m.uid === uid)
    const row = MODULE_BY_ID[moving.kind].row
    const same = mods.filter((m) => MODULE_BY_ID[m.kind].row === row && m.uid !== uid)
    let idx = same.findIndex((m) => x < (lay.x[m.uid] ?? 0))
    if (idx < 0) idx = same.length
    same.splice(idx, 0, moving)
    const other = mods.filter((m) => MODULE_BY_ID[m.kind].row !== row)
    const next = row === 'base' ? [...same, ...other] : [...other, ...same]
    if (done) {
      setPreview(null)
      onReorder(next)
    } else setPreview(next)
  }
  const shown = preview || mods
  const shownLay = useMemo(() => layout(shown, wallMm), [shown, wallMm])

  return (
    <Canvas className="k__canvas" shadows dpr={[1, 1.75]} camera={{ position: [0, 1.15, 14], fov: 14, near: 0.05, far: 100 }} frameloop={running ? 'always' : 'never'} gl={{ antialias: true }} onPointerMissed={() => onSelect(null)}>
      <color attach="background" args={[theme === 'dark' ? '#15130f' : '#f3f4f6']} />
      <ambientLight intensity={theme === 'dark' ? 0.35 : 0.6} />
      <directionalLight position={[2, 4, 4]} intensity={theme === 'dark' ? 1.4 : 1.8} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-1} />
      {/* under-cabinet strip light */}
      <mesh position={[0, WALL_Y - 0.008, -0.36]}>
        <boxGeometry args={[wallMm / 1000 - 0.1, 0.01, 0.02]} />
        <meshStandardMaterial color="#fff2d6" emissive="#ffd9a0" emissiveIntensity={theme === 'dark' ? 3 : 1.2} />
      </mesh>
      <pointLight position={[0, WALL_Y - 0.1, -0.3]} intensity={theme === 'dark' ? 3 : 1} distance={2.2} color="#ffd9a0" />
      <Environment resolution={128}>
        <Lightformer form="rect" intensity={2} position={[0, 3, 3]} scale={[6, 2, 1]} />
        <Lightformer form="rect" intensity={1} position={[-4, 1.5, 2]} rotation-y={Math.PI / 2} scale={[4, 2, 1]} />
      </Environment>
      <Room wallMm={wallMm} theme={theme} />
      {mods.map((m) => (
        <Module
          key={m.uid}
          m={m}
          x={shownLay.x[m.uid] ?? 0}
          mats={mats}
          open={open || selected === m.uid}
          selected={selected === m.uid}
          onSelect={onSelect}
          onDragTo={onDragTo}
          dragState={dragState}
        />
      ))}
      <ContactShadows position={[0, 0.002, 0.2]} opacity={0.35} scale={8} blur={2} far={1.5} resolution={512} />
      <Cam view={view} wallMm={wallMm} labelRefs={labelRefs} mods={mods} lay={shownLay} />
    </Canvas>
  )
}
