import { useState } from 'react'
import { api, useApi, USE_MOCK } from '../../api/client'
import type { Annonce } from '../../api/types'
import { useAuth } from '../../auth/AuthProvider'
import { useI18n } from '../../i18n/I18nProvider'
import { NIVEAUX } from '../../lib/niveaux'
import { Button, EmptyState, Modal, PageHeader, Segmented, Skeleton, useToast } from '../../components/ui'
import { AnnonceCard, AnnonceForm, AnnonceModal, type AnnonceDraft } from '../../components/annonces/Annonces'

export default function AnnoncesPage() {
  const { t } = useI18n()
  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'
  const { data, reload } = useApi<Annonce[]>('/api/annonces')
  const [open, setOpen] = useState<Annonce | null>(null)
  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState<Annonce | null>(null)
  const [filter, setFilter] = useState<'all' | Annonce['cible']>('all')
  const { toast, toastNode } = useToast()
  const list = (data ?? []).filter((a) => filter === 'all' || a.cible === filter)
  const closeForm = () => { setCreating(false); setEditing(null) }

  const save = async (d: AnnonceDraft) => {
    const path = editing ? `/api/annonces/${editing.id}` : '/api/annonces'
    if (USE_MOCK) {
      // En démo, les aperçus locaux tiennent lieu d'URL d'image.
      const body = { titre: d.titre, contenu: d.contenu, cible: d.cible, niveau: d.niveau, images: d.images.map((i) => i.src) }
      await (editing ? api.put(path, body) : api.post(path, body))
    } else {
      // API réelle (multipart) : nouveaux fichiers dans images[] ; ordre final dans ordre[]
      // (URL conservée, ou « new:N » = N-ième fichier). Le premier élément = couverture.
      const fd = new FormData()
      fd.append('titre', d.titre); fd.append('contenu', d.contenu); fd.append('cible', d.cible)
      if (d.niveau) fd.append('niveau', d.niveau)
      let n = 0
      for (const im of d.images) {
        if (im.file) { fd.append('images[]', im.file); fd.append('ordre[]', `new:${n++}`) } else fd.append('ordre[]', im.src)
      }
      if (editing) fd.append('_method', 'PUT')
      await api.post(path, fd)
    }
    toast(editing ? t('annonces.updated') : t('annonces.published'))
    closeForm(); reload()
  }

  return (
    <>
      <PageHeader title={t('annonces.title')} sub={t('annonces.subtitle')}
        actions={isAdmin && <Button icon="plus" onClick={() => setCreating(true)}>{t('annonces.new')}</Button>} />
      {isAdmin && (
        <div style={{ marginBottom: 18 }}>
          <Segmented value={filter} onChange={setFilter} options={[
            { value: 'all', label: t('annonces.filterAll') },
            { value: 'tous', label: t('annonces.targets.tous') },
            { value: 'etudiants', label: t('annonces.targets.etudiants') },
            { value: 'professeurs', label: t('annonces.targets.professeurs') },
          ]} />
        </div>
      )}
      {!data ? <div className="ann-grid">{[1, 2, 3].map((i) => <Skeleton key={i} h={330} />)}</div>
        : list.length ? (
          <div className="ann-grid">
            {list.map((a) => <AnnonceCard key={a.id} a={a} onOpen={setOpen} onEdit={isAdmin ? setEditing : undefined} />)}
          </div>
        ) : <EmptyState icon="megaphone" title={t('annonces.empty')} />}

      <AnnonceModal a={open} onClose={() => setOpen(null)}
        onDelete={isAdmin ? async (a) => { await api.del(`/api/annonces/${a.id}`); setOpen(null); reload(); toast(t('annonces.deleted')) } : undefined}
        onEdit={isAdmin ? (a) => { setOpen(null); setEditing(a) } : undefined} />
      <Modal open={creating || !!editing} onClose={closeForm} title={editing ? t('annonces.edit') : t('annonces.new')}>
        <AnnonceForm key={editing?.id ?? 'new'} niveaux={NIVEAUX.map((n) => n.code)} initial={editing} onSubmit={save} onCancel={closeForm} />
      </Modal>
      {toastNode}
    </>
  )
}
