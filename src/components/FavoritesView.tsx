import { ArrowUpRight, Search, Trash2, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { normalizeText } from '../lib/bible'
import type { NoteFontStyle, SavedVerse, Tag } from '../types'
import { TornPaperNote } from './TornPaperNote'

interface FavoritesViewProps {
  savedVerses: SavedVerse[]
  tags: Tag[]
  tagsById: Map<string, Tag>
  noteFontStyle: NoteFontStyle
  onJumpToVerse: (bookId: string, chapter: number, verse: number) => void
  onEditVerse: (verse: SavedVerse) => void
  onDeleteVerse: (id: string) => void
  onCopyVerse: (verse: SavedVerse) => void
}

export function FavoritesView({
  savedVerses,
  tags,
  tagsById,
  noteFontStyle,
  onJumpToVerse,
  onEditVerse,
  onDeleteVerse,
  onCopyVerse,
}: FavoritesViewProps) {
  const [query, setQuery] = useState('')
  const [activeTagId, setActiveTagId] = useState<string>('all')

  const filtered = useMemo(() => {
    const q = normalizeText(query)
    return savedVerses
      .filter((v) => {
        if (activeTagId === 'con-nota' && !(v.nota && v.nota.trim())) return false
        if (
          activeTagId !== 'all' &&
          activeTagId !== 'con-nota' &&
          !v.tagIds.includes(activeTagId)
        ) {
          return false
        }
        if (!q) return true
        return (
          normalizeText(v.referencia).includes(q) ||
          normalizeText(v.texto).includes(q) ||
          normalizeText(v.nota ?? '').includes(q)
        )
      })
      .sort((a, b) => b.fechaCreacion.localeCompare(a.fechaCreacion))
  }, [savedVerses, query, activeTagId])

  const notesCount = useMemo(
    () => savedVerses.filter((v) => Boolean(v.nota && v.nota.trim())).length,
    [savedVerses],
  )

  return (
    <section className="view-enter mx-auto w-full max-w-[660px] px-5 sm:px-8 pt-[90px] pb-32">
      <header className="mb-6">
        <p
          className="text-[11px] font-medium uppercase tracking-[0.22em]"
          style={{ color: 'var(--text-muted)' }}
        >
          Archivo personal
        </p>
        <h1
          className="font-scripture mt-1.5 text-[32px] font-normal tracking-[-0.025em]"
          style={{ color: 'var(--text)' }}
        >
          Mis Favoritos
        </h1>
        <p
          className="mt-1.5 text-[12.5px] tabular-nums"
          style={{ color: 'var(--text-muted)' }}
        >
          {savedVerses.length} {savedVerses.length === 1 ? 'pasaje guardado' : 'pasajes guardados'} · {notesCount}{' '}
          {notesCount === 1 ? 'reflexión escrita' : 'reflexiones escritas'}
        </p>
      </header>

      {/* Search bar */}
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
          strokeWidth={1.5}
          style={{ color: 'var(--text-muted)' }}
        />
        <input
          id="favorites-search-input"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar en tus versículos o notas..."
          className="w-full rounded-xl border py-2.5 pl-10 pr-9 text-[13.5px] transition-colors focus:outline-none"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--border)',
            color: 'var(--text)',
          }}
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-0.5 hover:bg-[var(--bg-surface)]"
            style={{ color: 'var(--text-muted)' }}
            aria-label="Limpiar búsqueda"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Dynamic tag filter strip */}
      <div className="no-scrollbar mt-3.5 flex items-center gap-2 overflow-x-auto pb-1">
        {[
          { id: 'all', label: 'Todos' },
          { id: 'con-nota', label: 'Con nota' },
        ].map((chip) => {
          const active = activeTagId === chip.id
          return (
            <button
              key={chip.id}
              type="button"
              onClick={() => setActiveTagId(chip.id)}
              className="shrink-0 rounded-full border px-3.5 py-1.5 text-[12px] transition-all active:scale-95"
              style={{
                backgroundColor: active ? 'var(--text)' : 'var(--bg-elevated)',
                borderColor: active ? 'var(--text)' : 'var(--border)',
                color: active ? 'var(--bg)' : 'var(--text-secondary)',
                fontWeight: active ? 500 : 400,
              }}
            >
              {chip.label}
            </button>
          )
        })}

        {tags.map((tag) => {
          const active = activeTagId === tag.id
          return (
            <button
              key={tag.id}
              type="button"
              onClick={() => setActiveTagId(tag.id)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] transition-all active:scale-95"
              style={{
                backgroundColor: active
                  ? `color-mix(in srgb, ${tag.colorHex} 22%, var(--bg-elevated))`
                  : 'var(--bg-elevated)',
                borderColor: active ? tag.colorHex : 'var(--border)',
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
      </div>

      {/* Cards list */}
      <div className="mt-6 space-y-5">
        {filtered.map((verse) => {
          const resolvedTags = verse.tagIds
            .map((id) => tagsById.get(id))
            .filter((t): t is Tag => Boolean(t))
          const primaryColor = resolvedTags[0]?.colorHex ?? '#8C8275'

          return (
            <article
              key={verse.id}
              className="editorial-card rounded-2xl border p-4 sm:p-5 transition-colors"
              style={{
                borderColor: 'var(--border-subtle)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onJumpToVerse(verse.libro, verse.capitulo, verse.versiculo)}
                  className="group inline-flex items-center gap-1 text-[13px] font-medium transition-opacity hover:opacity-75"
                  style={{ color: 'var(--text)' }}
                >
                  <span
                    className="mr-1 h-2 w-2 rounded-[2px]"
                    style={{ backgroundColor: primaryColor }}
                  />
                  {verse.referencia}
                  <ArrowUpRight
                    className="h-3.5 w-3.5 transition-transform group-hover:translate-x-[1px] group-hover:-translate-y-[1px]"
                    strokeWidth={1.6}
                    style={{ color: 'var(--text-muted)' }}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteVerse(verse.id)}
                  className="flex h-7 w-7 items-center justify-center rounded-md transition-colors hover:bg-red-500/10"
                  style={{ color: 'var(--text-muted)' }}
                  aria-label={`Eliminar ${verse.referencia}`}
                  title="Eliminar favorito"
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                </button>
              </div>

              <p
                className="font-scripture mt-2.5 text-[16px] leading-[1.68]"
                style={{ color: 'var(--text)' }}
              >
                {verse.texto}
              </p>

              <div className="mt-4 px-0.5">
                <TornPaperNote
                  note={verse.nota}
                  tags={resolvedTags}
                  primaryColor={primaryColor}
                  createdAt={verse.fechaCreacion}
                  fontStyle={noteFontStyle}
                  tiltDeg={verse.versiculo % 2 === 0 ? -0.55 : 0.45}
                  staticOpen
                  onEdit={() => onEditVerse(verse)}
                  onCopy={() => onCopyVerse(verse)}
                />
              </div>
            </article>
          )
        })}

        {filtered.length === 0 && (
          <div
            className="rounded-2xl border border-dashed px-6 py-14 text-center"
            style={{ borderColor: 'var(--border)' }}
          >
            <p className="font-scripture text-[18px]" style={{ color: 'var(--text)' }}>
              {savedVerses.length === 0
                ? 'Tu diario aún está en blanco'
                : 'Sin coincidencias para este filtro'}
            </p>
            <p className="mt-1.5 text-[13px]" style={{ color: 'var(--text-muted)' }}>
              {savedVerses.length === 0
                ? 'Pulsa cualquier versículo en el lector para guardarlo y escribir tu primera nota.'
                : 'Prueba limpiando la búsqueda o eligiendo otra etiqueta.'}
            </p>
          </div>
        )}
      </div>
    </section>
  )
}
