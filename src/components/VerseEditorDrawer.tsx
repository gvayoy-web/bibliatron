import { AnimatePresence, motion } from 'framer-motion'
import { Check, Copy, Trash2, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { SavedVerse, Tag } from '../types'

interface VerseEditorDrawerProps {
  isOpen: boolean
  reference: string
  verseText: string
  versionBadge: string
  existing: SavedVerse | null
  tags: Tag[]
  onClose: () => void
  onSave: (note: string, tagIds: string[]) => void
  onDelete: () => void
  onCopy: (note: string) => void
}

export function VerseEditorDrawer({
  isOpen,
  reference,
  verseText,
  versionBadge,
  existing,
  tags,
  onClose,
  onSave,
  onDelete,
  onCopy,
}: VerseEditorDrawerProps) {
  const [note, setNote] = useState('')
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([])
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (isOpen) {
      setNote(existing?.nota ?? '')
      setSelectedTagIds(
        existing?.tagIds && existing.tagIds.length > 0
          ? existing.tagIds
          : tags[0]
            ? [tags[0].id]
            : [],
      )
      setCopied(false)
    }
  }, [isOpen, existing, tags])

  useEffect(() => {
    if (!isOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, onClose])

  const toggleTag = (id: string) => {
    setSelectedTagIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    )
  }

  const primaryColor =
    tags.find((t) => selectedTagIds.includes(t.id))?.colorHex ?? '#8C8275'

  const handleCopy = () => {
    onCopy(note)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1400)
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="editor-drawer-title"
        >
          {/* Scrim */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 backdrop-blur-[2px]"
            style={{ backgroundColor: 'var(--scrim)' }}
            onClick={onClose}
          />

          {/* Drawer / Modal Panel */}
          <motion.div
            initial={{ y: 28, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-[520px] max-h-[88vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl border p-5 sm:p-6 pb-safe"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border)',
              color: 'var(--text)',
            }}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h2
                    id="editor-drawer-title"
                    className="font-scripture text-[20px] font-medium tracking-[-0.01em]"
                  >
                    {reference}
                  </h2>
                  <span
                    className="rounded px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.06em]"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      color: 'var(--text-muted)',
                    }}
                  >
                    {versionBadge}
                  </span>
                </div>
                <p className="mt-0.5 text-[12px]" style={{ color: 'var(--text-muted)' }}>
                  {existing ? 'Editar marca y reflexión personal' : 'Guardar en favoritos y anotar'}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-[var(--bg-surface)]"
                style={{ color: 'var(--text-muted)' }}
                aria-label="Cerrar editor"
              >
                <X className="h-4 w-4" strokeWidth={1.6} />
              </button>
            </div>

            {/* Verse quote preview */}
            <blockquote
              className="font-scripture mt-4 border-l-2 pl-3.5 text-[14.5px] leading-[1.65]"
              style={{
                borderColor: primaryColor,
                color: 'var(--text-secondary)',
              }}
            >
              {verseText}
            </blockquote>

            {/* Tag selector */}
            <div className="mt-5">
              <p
                className="mb-2 text-[11px] font-medium uppercase tracking-[0.12em]"
                style={{ color: 'var(--text-muted)' }}
              >
                Etiquetas
              </p>
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => {
                  const active = selectedTagIds.includes(tag.id)
                  return (
                    <button
                      key={tag.id}
                      type="button"
                      onClick={() => toggleTag(tag.id)}
                      className="inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[12.5px] transition-all active:scale-95"
                      style={{
                        borderColor: active ? tag.colorHex : 'var(--border)',
                        backgroundColor: active
                          ? `color-mix(in srgb, ${tag.colorHex} 18%, var(--bg-elevated))`
                          : 'var(--bg)',
                        color: 'var(--text)',
                        fontWeight: active ? 500 : 400,
                      }}
                    >
                      <span
                        className="h-2 w-2 rounded-[2px]"
                        style={{ backgroundColor: tag.colorHex }}
                      />
                      {tag.nombre}
                    </button>
                  )
                })}
                {tags.length === 0 && (
                  <p className="text-[12.5px]" style={{ color: 'var(--text-muted)' }}>
                    Aún no hay etiquetas creadas.
                  </p>
                )}
              </div>
            </div>

            {/* Note textarea */}
            <div className="mt-5">
              <label
                htmlFor="verse-note-textarea"
                className="mb-2 block text-[11px] font-medium uppercase tracking-[0.12em]"
                style={{ color: 'var(--text-muted)' }}
              >
                Nota en papel rasgado (opcional)
              </label>
              <textarea
                id="verse-note-textarea"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={4}
                placeholder="Escribe una reflexión breve, oración o recuerdo..."
                className="font-scripture italic w-full resize-none rounded-xl border p-3.5 text-[15px] leading-[1.6] transition-colors focus:outline-none"
                style={{
                  backgroundColor: `color-mix(in srgb, ${primaryColor} 7%, var(--bg))`,
                  borderColor: 'var(--border)',
                  color: 'var(--text)',
                }}
              />
            </div>

            {/* Actions */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 pt-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-[12.5px] font-medium transition-colors hover:bg-[var(--bg-surface)]"
                  style={{
                    borderColor: 'var(--border)',
                    color: copied ? '#7E9A7B' : 'var(--text-secondary)',
                  }}
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5" strokeWidth={1.8} />
                      Copiado
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
                      Copiar
                    </>
                  )}
                </button>
                {existing && (
                  <button
                    type="button"
                    onClick={onDelete}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-[12.5px] transition-colors hover:bg-red-500/10"
                    style={{ color: '#C25D4E' }}
                    aria-label="Eliminar marca y nota"
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                    Quitar
                  </button>
                )}
              </div>

              <button
                id="btn-save-verse-note"
                type="button"
                onClick={() => onSave(note, selectedTagIds)}
                className="inline-flex h-9 items-center justify-center rounded-lg px-5 text-[13px] font-medium transition-all hover:opacity-90 active:scale-[0.98]"
                style={{
                  backgroundColor: 'var(--text)',
                  color: 'var(--bg)',
                }}
              >
                {existing ? 'Guardar cambios' : 'Guardar versículo'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
