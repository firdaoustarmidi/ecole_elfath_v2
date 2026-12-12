import { useState } from 'react'
import { useI18n } from '../../i18n/I18nProvider'
import { CYCLES, niveauxDuCycle, tarifMinCycle, type Cycle } from '../../lib/niveaux'
import { Icon } from '../ui'

/** Carte d'un cycle : photo, description, niveaux avec mensualité. */
export function CycleCard({ cycle }: { cycle: Cycle }) {
  const { t, level, money } = useI18n()
  const c = CYCLES.find((x) => x.id === cycle)!
  const niveaux = niveauxDuCycle(cycle)
  return (
    <article className="cycle-card" style={{ ['--cc' as string]: c.color, ['--cs' as string]: c.soft }}>
      <div className="cycle-photo">
        <img src={c.photo} alt="" loading="lazy" />
        <span className="cycle-badge"><Icon name={c.icon} />{t(`cycles.${cycle}`)}</span>
      </div>
      <div className="cycle-body">
        <p className="cycle-text">{t(`cycles.${cycle}Text`)}</p>
        <ul className="cycle-levels">
          {niveaux.map((n) => (
            <li key={n.code}>
              <span className="lv-dot" />
              <span className="lv-name">{level(n.code)}</span>
              <span className="lv-price num">{money(n.mensuel)}</span>
            </li>
          ))}
        </ul>
        <div className="cycle-foot">
          <span className="muted">{t('cycles.from')}</span>
          <b className="num">{money(tarifMinCycle(cycle))}</b>
          <span className="muted">{t('cycles.perMonth')}</span>
        </div>
      </div>
    </article>
  )
}

/** Section complète : onglets par cycle sur mobile, grille de 4 cartes sur grand écran. */
export function CyclesSection() {
  const { t } = useI18n()
  const [tab, setTab] = useState<Cycle>('prescolaire')
  return (
    <>
      <div className="cycle-tabs" role="tablist">
        {CYCLES.map((c) => (
          <button key={c.id} role="tab" aria-selected={tab === c.id} onClick={() => setTab(c.id)} style={{ ['--cc' as string]: c.color }}>
            <Icon name={c.icon} size={16} />{t(`cycles.${c.id}`)}
          </button>
        ))}
      </div>
      <div className="cycle-grid">
        {CYCLES.map((c) => <div key={c.id} className={tab === c.id ? 'is-active' : ''}><CycleCard cycle={c.id} /></div>)}
      </div>
      <p className="cycle-note"><Icon name="info" size={16} />{t('cycles.tarifsNote')}</p>
    </>
  )
}
