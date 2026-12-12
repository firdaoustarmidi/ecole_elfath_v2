import { useEffect, useRef, useState } from 'react'
import type { Annonce, CibleAnnonce } from '../../api/types'
import { useI18n } from '../../i18n/I18nProvider'
import { Badge, Button, Field, Icon, Modal } from '../ui'

/** Détecte l'arabe pour orienter correctement un texte saisi par l'école (indépendant de la langue de l'interface). */
const isArabic = (s: string) => /[؀-ۿ]/.test(s)
const textDir = (s: string) => (isArabic(s) ? 'rtl' : 'ltr')

function TargetTags({ a }: { a: Annonce }) {
  const { t, level } = useI18n()
  return (
    <div className="ann-tags">
      <Badge tone={a.cible === 'professeurs' ? 'purple' : a.cible === 'etudiants' ? 'info' : undefined} icon="users">{t(`annonces.targets.${a.cible}`)}</Badge>
      {a.niveau && <Badge tone="yellow">{level(a.niveau)}</Badge>}
    </div>
  )
}

/* ---------- Carte ---------- */
export function AnnonceCard({ a, onOpen, onEdit }: { a: Annonce; onOpen: (a: Annonce) => void; onEdit?: (a: Annonce) => void }) {
  const { t } = useI18n()
  return (
    <div className="ann-card-wrap">
      <AnnonceCardBody a={a} onOpen={onOpen} />
      {onEdit && <button type="button" className="ann-edit" onClick={() => onEdit(a)} aria-label={t('annonces.edit')} title={t('annonces.edit')}><Icon name="pencil" size={16} /></button>}
    </div>
  )
}

function AnnonceCardBody({ a, onOpen }: { a: Annonce; onOpen: (a: Annonce) => void }) {
  const { t, date } = useI18n()
  const d = new Date(a.created_at.replace(' ', 'T'))
  const imgs = a.images ?? []
  return (
    <button type="button" className="ann-card" onClick={() => onOpen(a)}>
      <div className="ann-media">
        {imgs[0] ? <img src={imgs[0]} alt="" loading="lazy" /> : <span className="ph"><Icon name="megaphone" /></span>}
        <span className="ann-date"><b className="num">{d.getDate()}</b><small>{date(d, { month: 'short' })}</small></span>
        {imgs.length > 1 && <span className="count"><Icon name="image" />{imgs.length}</span>}
      </div>
      <div className="ann-body">
        <TargetTags a={a} />
        <h3 dir={textDir(a.titre)}>{a.titre}</h3>
        <p dir={textDir(a.contenu)}>{a.contenu}</p>
        <span className="ann-more">{t('common.readMore')}<Icon name="arrowRight" /></span>
      </div>
    </button>
  )
}

/* ---------- Ligne compacte (tableaux de bord) ---------- */
export function AnnonceRow({ a, onOpen }: { a: Annonce; onOpen: (a: Annonce) => void }) {
  const { date } = useI18n()
  return (
    <button type="button" className="ann-row" onClick={() => onOpen(a)}>
      {a.images?.[0] ? <img src={a.images[0]} alt="" /> : <span className="ph" />}
      <div style={{ flex: 1, minWidth: 0 }}>
        <h4 dir={textDir(a.titre)}>{a.titre}</h4>
        <small>{date(a.created_at)}</small>
      </div>
      <Icon name="chevronRight" size={18} className="flip-rtl" />
    </button>
  )
}

/* ---------- Détail (modal + carrousel) ---------- */
export function AnnonceModal({ a, onClose, onDelete, onEdit }: { a: Annonce | null; onClose: () => void; onDelete?: (a: Annonce) => void; onEdit?: (a: Annonce) => void }) {
  const { t, date } = useI18n()
  const [i, setI] = useState(0)
  useEffect(() => setI(0), [a?.id])
  if (!a) return null
  const imgs = a.images ?? []
  return (
    <Modal open onClose={onClose} title={<span dir={textDir(a.titre)}>{a.titre}</span>}>
      {imgs.length > 0 && (
        <>
          <div className="ann-detail-hero"><img src={imgs[i]} alt="" /></div>
          {imgs.length > 1 && (
            <div className="ann-detail-thumbs">
              {imgs.map((src, k) => <button key={src} aria-current={k === i} onClick={() => setI(k)} aria-label={`${k + 1}/${imgs.length}`}><img src={src} alt="" /></button>)}
            </div>
          )}
        </>
      )}
      <div className="row" style={{ marginTop: 16 }}>
        <TargetTags a={a} />
        <span className="muted row" style={{ gap: 6, fontSize: 13.5 }}><Icon name="calendar" size={16} />{date(a.created_at)}</span>
        {a.auteur && <span className="muted" style={{ fontSize: 13.5 }}>· {t('annonces.by', { name: a.auteur })}</span>}
        <span className="spacer" />
        {onEdit && <Button variant="secondary" size="sm" icon="pencil" onClick={() => onEdit(a)}>{t('common.edit')}</Button>}
        {onDelete && <Button variant="danger" size="sm" icon="trash" onClick={() => confirm(t('common.confirmDelete')) && onDelete(a)}>{t('common.delete')}</Button>}
      </div>
      <p className="ann-detail-text" dir={textDir(a.contenu)}>{a.contenu}</p>
    </Modal>
  )
}

/* ---------- Formulaire (création + modification) ----------
   Une image = { src, file? } :
   - src seul        → image déjà publiée ou photo de l'école (URL conservée)
   - src + file      → nouveau fichier téléversé (src = aperçu local)
   La première image est la couverture affichée sur la carte. */
export interface DraftImage { src: string; file?: File }
export interface AnnonceDraft { titre: string; contenu: string; cible: CibleAnnonce; niveau: string; images: DraftImage[] }

export function AnnonceForm({ niveaux, initial, onSubmit, onCancel }: { niveaux: string[]; initial?: Annonce | null; onSubmit: (d: AnnonceDraft) => Promise<void>; onCancel: () => void }) {
  const { t, level } = useI18n()
  const [d, setD] = useState<AnnonceDraft>(() => ({
    titre: initial?.titre ?? '', contenu: initial?.contenu ?? '', cible: initial?.cible ?? 'tous', niveau: initial?.niveau ?? '',
    images: (initial?.images ?? []).map((src) => ({ src })),
  }))
  const [drag, setDrag] = useState(false)
  const [busy, setBusy] = useState(false)
  const [picker, setPicker] = useState(false)
  const input = useRef<HTMLInputElement>(null)

  const addFiles = (list: FileList | null) => {
    const ok = [...(list ?? [])].filter((f) => /^image\/(jpeg|png|webp)$/.test(f.type) && f.size <= 5 * 1024 * 1024)
    setD((s) => ({ ...s, images: [...s.images, ...ok.map((file) => ({ src: URL.createObjectURL(file), file }))] }))
  }
  const remove = (k: number) => setD((s) => { const im = s.images[k]; if (im.file) URL.revokeObjectURL(im.src); return { ...s, images: s.images.filter((_, j) => j !== k) } })
  const makeCover = (k: number) => setD((s) => ({ ...s, images: [s.images[k], ...s.images.filter((_, j) => j !== k)] }))
  const toggleGallery = (src: string) => setD((s) => s.images.some((x) => x.src === src)
    ? { ...s, images: s.images.filter((x) => x.src !== src) }
    : { ...s, images: [...s.images, { src }] })

  return (
    <form className="form" onSubmit={async (e) => { e.preventDefault(); setBusy(true); try { await onSubmit(d) } finally { setBusy(false) } }}>
      <Field label={t('annonces.titleField')} full><input className="input" required maxLength={150} value={d.titre} dir="auto" onChange={(e) => setD({ ...d, titre: e.target.value })} /></Field>
      <Field label={t('annonces.target')}>
        <select className="select" value={d.cible} onChange={(e) => setD({ ...d, cible: e.target.value as CibleAnnonce })}>
          {(['tous', 'etudiants', 'professeurs'] as const).map((c) => <option key={c} value={c}>{t(`annonces.targets.${c}`)}</option>)}
        </select>
      </Field>
      <Field label={t('annonces.level')}>
        <select className="select" value={d.niveau} onChange={(e) => setD({ ...d, niveau: e.target.value })}>
          <option value="">{t('annonces.allLevels')}</option>
          {niveaux.map((n) => <option key={n} value={n}>{level(n)}</option>)}
        </select>
      </Field>
      <Field label={t('annonces.description')} full><textarea className="textarea" required rows={6} dir="auto" value={d.contenu} onChange={(e) => setD({ ...d, contenu: e.target.value })} /></Field>

      <div className="field full">
        <span className="field-label">{t('annonces.images')}</span>
        <div className={`dropzone ${drag ? 'drag' : ''}`} role="button" tabIndex={0}
          onClick={() => input.current?.click()} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && input.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDrag(true) }} onDragLeave={() => setDrag(false)}
          onDrop={(e) => { e.preventDefault(); setDrag(false); addFiles(e.dataTransfer.files) }}>
          <Icon name="upload" />
          <b>{t('annonces.dropHint')}</b>
          <div className="help">{t('annonces.dropHelp')}</div>
          <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => { addFiles(e.target.files); e.target.value = '' }} />
        </div>

        <button type="button" className="link-btn" onClick={() => setPicker((p) => !p)}>
          <Icon name="image" size={16} />{t('annonces.fromGalleryHint')}<Icon name="chevronRight" size={14} className={picker ? 'rot90' : 'flip-rtl'} />
        </button>
        {picker && (
          <div className="pick-grid">
            {ALL_PHOTOS.map((id) => {
              const src = `/images/gallery/${id}.jpg`
              const on = d.images.some((x) => x.src === src)
              return (
                <button type="button" key={id} className={on ? 'on' : ''} aria-pressed={on} onClick={() => toggleGallery(src)} title={t(`gallery.${id}`)}>
                  <img src={src} alt={t(`gallery.${id}`)} loading="lazy" />{on && <span className="tick"><Icon name="check" size={14} /></span>}
                </button>
              )
            })}
          </div>
        )}

        {d.images.length > 0 && (
          <div className="thumbs">
            {d.images.map((im, k) => (
              <div className={`thumb ${k === 0 ? 'cover' : ''}`} key={im.src}>
                <img src={im.src} alt="" />
                {k === 0 ? <span className="cover-tag">{t('annonces.cover')}</span>
                  : <button type="button" className="make-cover" onClick={() => makeCover(k)} title={t('annonces.cover')}>★</button>}
                <button type="button" className="rm" onClick={() => remove(k)} aria-label={t('common.delete')}>×</button>
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="full row" style={{ justifyContent: 'flex-end' }}>
        <Button type="button" variant="secondary" onClick={onCancel}>{t('common.cancel')}</Button>
        <Button type="submit" icon={initial ? 'check' : 'megaphone'} loading={busy}>{initial ? t('annonces.update') : t('annonces.publish')}</Button>
      </div>
    </form>
  )
}

const ALL_PHOTOS = [
  'batiment', 'campus', 'salle-classe', 'classe', 'bibliotheque', 'bibliotheque-2', 'lecture-jardin', 'laboratoire', 'atelier-arts',
  'dessin', 'football', 'sport', 'fete-nationale', 'evenement', 'fete-eleves', 'remise-prix', 'couloir', 'couloir-2',
]
