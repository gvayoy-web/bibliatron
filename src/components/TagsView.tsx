import { Check, Pencil, Plus, Trash2, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { TAG_PALETTE, type NoteFontStyle, type SavedVerse, type Tag } from '../types'
import { TornPaperNote } from './TornPaperNote'

interface TagsViewProps {
  tags: Tag[]
  savedVerses: SavedVerse[]
  noteFontStyle: NoteFontStyle
  onCreateTag: (nombre: string, colorHex: string) => void
  onUpdateTag: (tag: Tag) => void
  onDeleteTag: (id: string) => void
}

export function TagsView({
  tags,
  savedVerses,
  noteFontStyle,
  onCreateTag,
  onUpdateTag,
  onDeleteTag,
}: TagsViewProps) {
  const [newName, setNewName] = useState('')
  const [newColor, setNewColor] = useState(TAG_PALETTE[0].hex)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [editColor, setEditColor] = useState(TAG_PALETTE[0].hex)

  const usageCounts = useMemo(() => {
    const counts = new Map<string, number>()
    for (const v of savedVerses) {
      for (const id of v.tagIds) {
        counts.set(id, (counts.get(id) ?? 0) + 1)
      }
    }
    return counts
  }, [savedVerses])

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName.trim()) return
    onCreateTag(newName.trim(), newColor)
    setNewName('')
    const nextIdx = (TAG_PALETTE.findIndex((p) => p.hex === newColor) + 1) % TAG_PALETTE.length
    setNewColor(TAG_PALETTE[nextIdx].hex)
  }

  const startEdit = (tag: Tag) => {
    setEditingId(tag.id)
    setEditName(tag.nombre)
    setEditColor(tag.colorHex)
  }

  const saveEdit = () => {
    if (!editingId || !editName.trim()) return
    onUpdateTag({ id: editingId, nombre: editName.trim(), colorHex: editColor })
    setEditingId(null)
  }

  return (
    <section className="view-enter mx-auto w-full max-w-[660px] px-5 sm:px-8 pt-[90px] pb-32">
      <header className="mb-6">
        <p
          className="text-[11px] font-medium uppercase tracking-[0.22em]"
          style={{ color: 'var(--text-muted)' }}
        >
          Clasificación cromática
        </p>
        <h1
          className="font-scripture mt-1.5 text-[32px] font-normal tracking-[-0.025em]"
          style={{ color: 'var(--text)' }}
        >
          Etiquetas
        </h1>
        <p className="mt-1.5 text-[13.5px]" style={{ color: 'var(--text-secondary)' }}>
          Cada etiqueta tiñe el cuadrado de 8×8 px en el margen y el papel rasgado de tus notas.
        </p>
      </header>

      {/* Create new tag form */}
      <form
        onSubmit={handleCreate}
        className="rounded-2xl border p-4 sm:p-5"
        style={{
          backgroundColor: 'var(--bg-elevated)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <label
          htmlFor="new-tag-name"
          className="block text-[11px] font-medium uppercase tracking-[0.14em]"
          style={{ color: 'var(--text-muted)' }}
        >
          Nueva etiqueta
        </label>
        <div className="mt-2.5 flex items-center gap-2">
          <input
            id="new-tag-name"
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Ej. Oración, Consuelo, Fe..."
            maxLength={28}
            className="flex-1 rounded-xl border px-3.5 py-2 text-[13.5px] focus:outline-none"
            style={{
              backgroundColor: 'var(--bg)',
              borderColor: 'var(--border)',
              color: 'var(--text)',
            }}
          />
          <button
            type="submit"
            disabled={!newName.trim()}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl px-4 text-[13px] font-medium transition-opacity disabled:opacity-40"
            style={{
              backgroundColor: 'var(--text)',
              color: 'var(--bg)',
            }}
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={1.8} />
            Crear
          </button>
        </div>

        {/* Palette swatches */}
        <div className="mt-3.5 flex flex-wrap items-center gap-2">
          {TAG_PALETTE.map((swatch) => {
            const active = newColor.toLowerCase() === swatch.hex.toLowerCase()
            return (
              <button
                key={swatch.hex}
                type="button"
                onClick={() => setNewColor(swatch.hex)}
                className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] transition-all"
                style={{
                  borderColor: active ? swatch.hex : 'var(--border-subtle)',
                  backgroundColor: active
                    ? `color-mix(in srgb, ${swatch.hex} 16%, var(--bg))`
                    : 'transparent',
                  color: 'var(--text-secondary)',
                }}
              >
                <span
                  className="h-2.5 w-2.5 rounded-[2px]"
                  style={{ backgroundColor: swatch.hex }}
                />
                {swatch.name}
              </button>
            )
          })}
          <label
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px]"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-muted)',
            }}
          >
            <input
              type="color"
              value={newColor}
              onChange={(e) => setNewColor(e.target.value)}
              className="h-3.5 w-3.5 cursor-pointer border-0 bg-transparent p-0"
              aria-label="Elegir color personalizado"
            />
            Libre
          </label>
        </div>

        {/* Live torn-paper preview */}
        <div className="mt-5 px-0.5">
          <TornPaperNote
            note="Vista previa de cómo se verá esta etiqueta en una nota de papel real."
            tags={[
              {
                id: 'preview',
                nombre: newName.trim() || 'Tu etiqueta',
                colorHex: newColor,
              },
            ]}
            primaryColor={newColor}
            fontStyle={noteFontStyle}
            tiltDeg={-0.5}
            staticOpen
          />
        </div>
      </form>

      {/* Existing tags list */}
      <div className="mt-6 space-y-2.5">
        {tags.map((tag) => {
          const isEditing = editingId === tag.id
          const count = usageCounts.get(tag.id) ?? 0

          return (
            <div
              key={tag.id}
              className="rounded-2xl border p-4 transition-colors"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              {isEditing ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      maxLength={28}
                      className="flex-1 rounded-lg border px-3 py-1.5 text-[13.5px] focus:outline-none"
                      style={{
                        backgroundColor: 'var(--bg)',
                        borderColor: 'var(--border)',
                        color: 'var(--text)',
                      }}
                    />
                    <button
                      type="button"
                      onClick={saveEdit}
                      className="flex h-8 w-8 items-center justify-center rounded-lg"
                      style={{ backgroundColor: 'var(--text)', color: 'var(--bg)' }}
                      aria-label="Guardar etiqueta"
                    >
                      <Check className="h-4 w-4" strokeWidth={1.8} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border"
                      style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}
                      aria-label="Cancelar edición"
                    >
                      <X className="h-4 w-4" strokeWidth={1.6} />
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {TAG_PALETTE.map((swatch) => (
                      <button
                        key={swatch.hex}
                        type="button"
                        onClick={() => setEditColor(swatch.hex)}
                        className="h-6 w-6 rounded-[4px] border-2 transition-transform hover:scale-110"
                        style={{
                          backgroundColor: swatch.hex,
                          borderColor:
                            editColor.toLowerCase() === swatch.hex.toLowerCase()
                              ? 'var(--text)'
                              : 'transparent',
                        }}
                        aria-label={`Color ${swatch.name}`}
                      />
                    ))}
                    <input
                      type="color"
                      value={editColor}
                      onChange={(e) => setEditColor(e.target.value)}
                      className="h-6 w-7 cursor-pointer border-0 bg-transparent p-0"
                      aria-label="Color personalizado"
                    />
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="h-3.5 w-3.5 shrink-0 rounded-[3px]"
                      style={{ backgroundColor: tag.colorHex }}
                    />
                    <div className="min-w-0">
                      <p className="truncate text-[14.5px] font-medium" style={{ color: 'var(--text)' }}>
                        {tag.nombre}
                      </p>
                      <p className="text-[11.5px]" style={{ color: 'var(--text-muted)' }}>
                        {count === 0
                          ? 'Sin versículos aún'
                          : count === 1
                            ? '1 versículo'
                            : `${count} versículos`}{' '}
                        · {tag.colorHex.toUpperCase()}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => startEdit(tag)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-[var(--bg-surface)]"
                      style={{ color: 'var(--text-secondary)' }}
                      aria-label={`Editar etiqueta ${tag.nombre}`}
                    >
                      <Pencil className="h-3.5 w-3.5" strokeWidth={1.6} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteTag(tag.id)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-red-500/10"
                      style={{ color: 'var(--text-muted)' }}
                      aria-label={`Eliminar etiqueta ${tag.nombre}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}
