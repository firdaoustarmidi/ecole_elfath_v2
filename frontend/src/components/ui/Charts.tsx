import { useI18n } from '../../i18n/I18nProvider'

/** Barres verticales, une seule série (pas de légende : le titre de la carte la nomme).
    Survol/focus = infobulle ; le dernier mois est accentué ; un tableau caché sert aux lecteurs d'écran. */
export function BarChart({ data, format, highlightLast = true }: { data: { label: string; value: number }[]; format: (v: number) => string; highlightLast?: boolean }) {
  const { number } = useI18n()
  const max = Math.max(1, ...data.map((d) => d.value))
  const step = niceStep(max)
  const top = Math.ceil(max / step) * step
  const ticks = Array.from({ length: Math.floor(top / step) + 1 }, (_, i) => i * step)
  return (
    <div>
      <div className="bars" aria-hidden>
        {ticks.slice(1).map((v) => (
          <div key={v} className="gridline" style={{ bottom: `${(v / top) * 100}%` }}><span className="num">{number(v)}</span></div>
        ))}
        {data.map((d, i) => {
          const h = `${(d.value / top) * 100}%`
          return (
            <div key={d.label} className={`bar-col ${highlightLast && i === data.length - 1 ? 'current' : ''}`} style={{ ['--h' as string]: h }} tabIndex={0}>
              <span className="tip num">{d.label} · {format(d.value)}</span>
              <div className="bar" style={{ height: h }} />
            </div>
          )
        })}
      </div>
      <div className="bar-labels" aria-hidden>{data.map((d) => <span key={d.label}>{d.label}</span>)}</div>
      <table className="sr-only"><tbody>{data.map((d) => <tr key={d.label}><th>{d.label}</th><td>{format(d.value)}</td></tr>)}</tbody></table>
    </div>
  )
}

function niceStep(max: number) {
  const raw = max / 4
  const p = 10 ** Math.floor(Math.log10(raw))
  return [1, 2, 2.5, 5, 10].map((m) => m * p).find((s) => s >= raw) ?? p * 10
}

/** Ligne libellé + jauge + pourcentage (ex. présence par classe). */
export function MeterRow({ label, value }: { label: string; value: number }) {
  const { number } = useI18n()
  return (
    <div className="meter-row">
      <span style={{ fontWeight: 700 }}>{label}</span>
      <div className="meter" role="meter" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} aria-label={label}><span style={{ width: `${value}%` }} /></div>
      <span className="num" style={{ textAlign: 'end', fontWeight: 700 }}>{number(value, 1)}%</span>
    </div>
  )
}

/** Répartition des statuts en une barre segmentée + légende (icône + libellé + nombre). */
export function StatusBar({ parts }: { parts: { label: string; value: number; color: string }[] }) {
  const total = parts.reduce((s, p) => s + p.value, 0) || 1
  return (
    <div>
      <div style={{ display: 'flex', gap: 2, height: 14, borderRadius: 999, overflow: 'hidden', background: '#e7eef6' }}>
        {parts.filter((p) => p.value).map((p) => <span key={p.label} title={`${p.label}: ${p.value}`} style={{ width: `${(p.value / total) * 100}%`, background: p.color }} />)}
      </div>
      <div className="row" style={{ marginTop: 12, gap: 16 }}>
        {parts.map((p) => (
          <span key={p.label} className="row" style={{ gap: 6, fontSize: 13.5 }}>
            <i style={{ width: 10, height: 10, borderRadius: 3, background: p.color, display: 'inline-block' }} />
            <span className="muted">{p.label}</span><b className="num">{p.value}</b>
          </span>
        ))}
      </div>
    </div>
  )
}
