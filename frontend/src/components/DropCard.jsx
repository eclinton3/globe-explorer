/** Today's daily drop: a curated spot you can fly to or look at from street level. */
export default function DropCard({ drop, onFly, onStreetView }) {
  return (
    <section className="card drop">
      <p className="eyebrow">Today&apos;s drop</p>
      <h2 className="drop-name">{drop.name}</h2>
      <p className="muted">{drop.blurb}</p>
      <div className="btn-row">
        <button className="btn amber" onClick={() => onFly(drop.lat, drop.lng, 4)}>Fly there</button>
        <button className="btn ghost" onClick={() => onStreetView(drop.lat, drop.lng, drop.name)}>Street level</button>
      </div>
    </section>
  )
}
