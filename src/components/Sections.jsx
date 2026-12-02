import { FINISHES, MODULES, PROCESS, SHOP, TOPS, inr } from '../lib/content'

export default function Sections() {
  return (
    <>
      <section id="units" className="band" aria-labelledby="units-title">
        <div className="band__head">
          <h2 id="units-title" className="h2">
            Units and prices
          </h2>
          <p className="lede">Prices with matte laminate shutters, BWP plywood carcass and Hettich soft-close hardware, before GST. Other finishes change the shutter price.</p>
        </div>
        <table className="units">
          <caption className="sr-only">Kitchen units, sizes and prices</caption>
          <thead>
            <tr>
              <th scope="col">Unit</th>
              <th scope="col">Width</th>
              <th scope="col">Price</th>
            </tr>
          </thead>
          <tbody>
            {MODULES.map((m) => (
              <tr key={m.id}>
                <th scope="row">
                  {m.name}
                  <span>{m.text}</span>
                </th>
                <td>{m.mm} mm</td>
                <td>{inr(m.price)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="finishes">
          <div>
            <h3 className="h3">Shutter finishes</h3>
            <ul>
              {FINISHES.map((f) => (
                <li key={f.id}>
                  <span className="dot" style={{ '--c': f.colour }} aria-hidden="true" />
                  {f.name}
                  {f.factor === 1 ? ', base price' : `, +${Math.round((f.factor - 1) * 100)}% on units`}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="h3">Countertops</h3>
            <ul>
              {TOPS.map((t) => (
                <li key={t.id}>
                  <span className="dot" style={{ '--c': t.colour }} aria-hidden="true" />
                  {t.name}, {inr(t.perFt)} per running ft
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="process" className="band" aria-labelledby="pr-title">
        <div className="band__head">
          <h2 id="pr-title" className="h2">
            From measurement to first meal in {SHOP.installDays} days
          </h2>
        </div>
        <ol className="process">
          {PROCESS.map((s) => (
            <li key={s.title}>
              <h3 className="h3">{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  )
}
