import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useI18n } from '../../i18n/I18nProvider'
import { Icon } from '../ui'

/** Photos de l'école : public/images/gallery/<id>.jpg — légende traduite via gallery.<id>.
    Pour ajouter une photo : déposer le fichier puis ajouter son id ici et dans fr.ts / ar.ts. */
export const GALLERY = [
  'evenement', 'lecture-jardin', 'football', 'classe', 'fete-nationale', 'atelier-arts',
  'remise-prix', 'bibliotheque-2', 'laboratoire', 'fete-eleves',
] as const

export function Gallery({ ids = GALLERY }: { ids?: readonly string[] }) {
  const { t, dir } = useI18n()
  const [open, setOpen] = useState<number | null>(null)
  const go = useCallback((delta: number) => setOpen((i) => (i === null ? i : (i + delta + ids.length) % ids.length)), [ids.length])

  useEffect(() => {
    if (open === null) return
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null)
      // en RTL, la flèche gauche avance
      if (e.key === 'ArrowRight') go(dir === 'rtl' ? -1 : 1)
      if (e.key === 'ArrowLeft') go(dir === 'rtl' ? 1 : -1)
    }
    document.addEventListener('keydown', k)
    return () => document.removeEventListener('keydown', k)
  }, [open, go, dir])

  return (
    <>
      <div className="gallery">
        {ids.map((id, i) => (
          <button key={id} type="button" onClick={() => setOpen(i)} aria-label={t(`gallery.${id}`)}>
            <img src={`/images/gallery/${id}.jpg`} alt="" loading="lazy" />
            <figcaption>{t(`gallery.${id}`)}</figcaption>
          </button>
        ))}
      </div>
      {open !== null && createPortal(
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={t(`gallery.${ids[open]}`)} onClick={(e) => e.target === e.currentTarget && setOpen(null)}>
          <div>
            <img src={`/images/gallery/${ids[open]}.jpg`} alt={t(`gallery.${ids[open]}`)} />
            <p>{t(`gallery.${ids[open]}`)} · <span className="num">{open + 1}/{ids.length}</span></p>
          </div>
          <button className="lb-btn lb-prev" onClick={() => go(-1)} aria-label={t('common.prev')}><Icon name="chevronLeft" className="flip-rtl" /></button>
          <button className="lb-btn lb-next" onClick={() => go(1)} aria-label={t('common.next')}><Icon name="chevronRight" className="flip-rtl" /></button>
          <button className="lb-btn lb-close" onClick={() => setOpen(null)} aria-label={t('common.close')}><Icon name="x" /></button>
        </div>,
        document.body,
      )}
    </>
  )
}
