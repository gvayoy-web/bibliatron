import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react'
import { useEffect, useMemo, useRef } from 'react'
import type { BibleBook, NoteFontStyle, ReadingDensity, SavedVerse, Tag } from '../types'
import { TornPaperNote } from './TornPaperNote'

const MOTIVATIONAL_PHRASES = [
  'Respira despacio. Hoy basta con dar un paso en paz.',
  'Cada página abierta es un lugar tranquilo para volver.',
  'No hace falta resolver todo hoy; camina con calma.',
  'Lo pequeño y constante también construye una vida serena.',
  'Regálate unos minutos de silencio antes del ruido del día.',
]

/**
 * Splits a verse near its natural midpoint (preferring punctuation like ; : ,)
 * so the torn-paper note literally rips right through the middle of the verse.
 */
function splitVerseForRip(text: string): [string, string] {
  const trimmed = text.trim()
  const words = trimmed.split(/\s+/)
  if (words.length <= 4) {
    const mid = Math.ceil(words.length / 2)
    return [words.slice(0, mid).join(' '), words.slice(mid).join(' ')]
  }

  const targetChar = Math.floor(trimmed.length * 0.48)
  const searchStart = Math.floor(trimmed.length * 0.30)
  const searchEnd = Math.floor(trimmed.length * 0.68)

  // Prefer natural clause break (; : , .) near the middle
  let bestIdx = -1
  let bestDist = Infinity
  for (let i = searchStart; i <= searchEnd; i++) {
    const ch = trimmed[i]
    if ((ch === ';' || ch === ':' || ch === ',') && trimmed[i + 1] === ' ') {
      const dist = Math.abs(i - targetChar)
      if (dist < bestDist) {
        bestDist = dist
        bestIdx = i + 1
      }
    }
  }

  if (bestIdx === -1) {
    // Fallback to nearest word boundary
    let left = targetChar
    let right = targetChar
    while (left > 0 && trimmed[left] !== ' ') left--
    while (right < trimmed.length && trimmed[right] !== ' ') right++
    bestIdx = targetChar - left <= right - targetChar ? left : right
  }

  if (bestIdx <= 0 || bestIdx >= trimmed.length) {
    const mid = Math.ceil(words.length / 2)
    return [words.slice(0, mid).join(' '), words.slice(mid).join(' ')]
  }

  return [trimmed.slice(0, bestIdx).trim(), trimmed.slice(bestIdx).trim()]
}

interface ReaderViewProps {
  book: BibleBook
  chapter: number
  versionBadge: string
  userName: string
  fontSize: number
  density: ReadingDensity
  noteFontStyle: NoteFontStyle
  savedVersesByNumber: Map<number, SavedVerse>
  tagsById: Map<string, Tag>
  expandedVerses: Set<number>
  highlightedVerse: number | null
  prevTarget: { bookId: string; bookName: string; chapter: number } | null
  nextTarget: { bookId: string; bookName: string; chapter: number } | null
  onToggleExpandVerse: (verseNumber: number) => void
  onSelectVerseToEdit: (verseNumber: number, text: string) => void
  onCopyVerse: (verseNumber: number, text: string, note?: string) => void
  onNavigate: (bookId: string, chapter: number) => void
  onOpenMood: () => void
}

export function ReaderView({
  book,
  chapter,
  versionBadge,
  userName,
  fontSize,
  density,
  noteFontStyle,
  savedVersesByNumber,
  tagsById,
  expandedVerses,
  highlightedVerse,
  prevTarget,
  nextTarget,
  onToggleExpandVerse,
  onSelectVerseToEdit,
  onCopyVerse,
  onNavigate,
  onOpenMood,
}: ReaderViewProps) {
  const verses = book.chapters[chapter - 1] ?? []
  const verseRefs = useRef<Map<number, HTMLElement>>(new Map())

  const dailyPhrase = useMemo(() => {
    const dayIdx = Math.floor(Date.now() / (1000 * 60 * 60 * 24))
    return MOTIVATIONAL_PHRASES[dayIdx % MOTIVATIONAL_PHRASES.length]
  }, [])

  useEffect(() => {
    if (highlightedVerse) {
      const el = verseRefs.current.get(highlightedVerse)
      if (el) {
        const timer = window.setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' })
        }, 80)
        return () => window.clearTimeout(timer)
      }
    }
  }, [highlightedVerse, book.id, chapter])

  const annotatedCount = savedVersesByNumber.size
  const lineHeight = density === 'editorial' ? 1.84 : 1.62
  const verseGapClass = density === 'editorial' ? 'py-[7px]' : 'py-1'
  const cleanName = userName.trim() || 'Isaac'

  return (
    <article className="view-enter mx-auto w-full max-w-[660px] px-5 sm:px-8 pt-[82px] pb-32">
      {/* Gentle Bookplate Welcome Greeting */}
      <div
        className="mb-7 rounded-2xl border px-4 py-3.5 text-center"
        style={{
          backgroundColor: 'var(--bg-elevated)',
          borderColor: 'var(--border-subtle)',
          boxShadow: 'var(--card-shadow)',
        }}
      >
        <p
          className="text-[11px] font-medium uppercase tracking-[0.2em]"
          style={{ color: 'var(--accent-warm)' }}
        >
          Bienvenido, {cleanName}
        </p>
        <p
          className="font-scripture italic mt-1 text-[14px] sm:text-[14.5px] leading-[1.5]"
          style={{ color: 'var(--text-secondary)' }}
        >
          {dailyPhrase}
        </p>
      </div>

      {/* Editorial Chapter Opener */}
      <header className="mb-8 sm:mb-10 text-center">
        <div className="inline-flex items-center gap-2">
          <span
            className="text-[11px] font-medium uppercase tracking-[0.24em]"
            style={{ color: 'var(--text-muted)' }}
          >
            {book.name}
          </span>
          <span
            className="rounded-sm px-1.5 py-[1px] text-[9.5px] font-medium tracking-[0.08em]"
            style={{
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--text-muted)',
            }}
          >
            {versionBadge}
          </span>
        </div>

        <h1
          className="font-scripture mt-2 text-[34px] sm:text-[42px] font-normal tracking-[-0.025em] leading-[1.12]"
          style={{ color: 'var(--text)' }}
        >
          Capítulo {chapter}
        </h1>

        <div
          className="mx-auto mt-4 flex items-center justify-center gap-2.5"
          aria-hidden="true"
        >
          <span className="h-[1px] w-8" style={{ backgroundColor: 'var(--border)' }} />
          <span
            className="h-[5px] w-[5px] rotate-45"
            style={{ backgroundColor: 'var(--accent-warm)', opacity: 0.72 }}
          />
          <span className="h-[1px] w-8" style={{ backgroundColor: 'var(--border)' }} />
        </div>

        {annotatedCount > 0 ? (
          <p
            className="mt-3 text-[11.5px] tracking-[0.015em]"
            style={{ color: 'var(--text-muted)' }}
          >
            {annotatedCount === 1
              ? '1 nota · pulsa el cuadrado para rasgar el versículo'
              : `${annotatedCount} notas · pulsa un cuadrado para rasgar el versículo`}
          </p>
        ) : (
          <p
            className="mt-3 text-[11.5px] tracking-[0.015em]"
            style={{ color: 'var(--text-muted)' }}
          >
            {verses.length} versículos · pulsa uno para anotar
          </p>
        )}

        <button
          type="button"
          onClick={onOpenMood}
          className="mt-4 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium transition-all hover:opacity-90 active:scale-95"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-secondary)',
            boxShadow: 'var(--card-shadow)',
          }}
        >
          <Sparkles className="h-3 w-3" strokeWidth={1.6} style={{ color: 'var(--accent-warm)' }} />
          ¿Qué necesitas leer hoy?
        </button>
      </header>

      {/* Scripture verses flow */}
      <div className="relative">
        {verses.map((text, index) => {
          const verseNum = index + 1
          const saved = savedVersesByNumber.get(verseNum)
          const resolvedTags = saved
            ? saved.tagIds
                .map((id) => tagsById.get(id))
                .filter((t): t is Tag => Boolean(t))
            : []
          const primaryColor = resolvedTags[0]?.colorHex ?? '#8C8275'
          const isExpanded = Boolean(saved) && expandedVerses.has(verseNum)
          const isHighlighted = highlightedVerse === verseNum
          const mildlinerWash = `color-mix(in srgb, ${primaryColor} 17%, transparent)`
          const tiltDeg = verseNum % 2 === 0 ? -0.85 : 0.72
          const [topPart, bottomPart] = saved ? splitVerseForRip(text) : [text, '']

          return (
            <div
              key={`${book.id}-${chapter}-${verseNum}`}
              ref={(node) => {
                if (node) verseRefs.current.set(verseNum, node)
                else verseRefs.current.delete(verseNum)
              }}
              className={`rip-stage group relative pr-7 sm:pr-9 transition-all ${
                isHighlighted ? 'verse-jump-highlight' : ''
              }`}
              data-open={isExpanded}
              style={{
                paddingTop: isExpanded ? '6px' : '0px',
                paddingBottom: isExpanded ? '8px' : '0px',
              }}
            >
              {/* Annotated verse with horizontal split-rip overlay */}
              {saved ? (
                <div className={`relative ${verseGapClass}`}>
                  {/* Top half of verse (remains intact when closed; gently shadowed above the rip when open) */}
                  <button
                    type="button"
                    onClick={() => onSelectVerseToEdit(verseNum, text)}
                    className={`font-scripture block w-full cursor-pointer rounded-md px-1 -mx-1 py-0.5 text-left transition-colors hover:bg-[var(--bg-surface)]/40 focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent)] ${
                      isExpanded ? 'rip-fragment-top' : ''
                    }`}
                    style={{
                      fontSize: `${fontSize}px`,
                      lineHeight,
                      color: 'var(--text)',
                    }}
                  >
                    <sup
                      className="font-ui mr-1.5 inline-block select-none text-[0.6em] font-medium tabular-nums tracking-[0.02em]"
                      style={{
                        color: primaryColor,
                        transform: 'translateY(-0.24em)',
                      }}
                    >
                      {verseNum}
                    </sup>
                    <span
                      className="verse-mildliner"
                      style={{
                        backgroundImage: `linear-gradient(102deg, transparent 0%, ${mildlinerWash} 1.4%, ${mildlinerWash} 98.4%, transparent 100%)`,
                      }}
                    >
                      {isExpanded ? topPart : text}
                    </span>
                  </button>

                  {/* Torn-paper slip ripping RIGHT THROUGH the middle of the verse */}
                  <div className="rip-accordion" data-open={isExpanded}>
                    <div className="rip-accordion-inner">
                      <TornPaperNote
                        variant="rip"
                        note={saved.nota}
                        tags={resolvedTags}
                        primaryColor={primaryColor}
                        createdAt={saved.fechaCreacion}
                        fontStyle={noteFontStyle}
                        tiltDeg={tiltDeg}
                        onCollapse={() => onToggleExpandVerse(verseNum)}
                        onEdit={() => onSelectVerseToEdit(verseNum, text)}
                        onCopy={() => onCopyVerse(verseNum, text, saved.nota)}
                      />
                    </div>
                  </div>

                  {/* Bottom half of verse peeking out underneath the jagged bottom torn lip */}
                  {isExpanded && bottomPart && (
                    <button
                      type="button"
                      onClick={() => onSelectVerseToEdit(verseNum, text)}
                      className="rip-fragment-bottom font-scripture block w-full cursor-pointer rounded-md px-1 -mx-1 pb-0.5 text-left focus:outline-none"
                      style={{
                        fontSize: `${fontSize}px`,
                        lineHeight,
                        color: 'var(--text)',
                      }}
                    >
                      <span
                        className="verse-mildliner"
                        style={{
                          backgroundImage: `linear-gradient(102deg, transparent 0%, ${mildlinerWash} 1.4%, ${mildlinerWash} 98.4%, transparent 100%)`,
                        }}
                      >
                        {bottomPart}
                      </span>
                    </button>
                  )}

                  {/* Signature 8×8 px outer right margin square indicator */}
                  <button
                    id={`note-indicator-${book.id}-${chapter}-${verseNum}`}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      onToggleExpandVerse(verseNum)
                    }}
                    className="absolute right-[-28px] sm:right-[-36px] top-[0.52em] z-20 flex h-8 w-8 items-center justify-center rounded-full transition-transform hover:scale-110 active:scale-95 focus:outline-none focus-visible:ring-1"
                    style={{
                      color: primaryColor,
                    }}
                    aria-expanded={isExpanded}
                    aria-label={
                      isExpanded
                        ? `Cerrar rasgado de ${book.name} ${chapter}:${verseNum}`
                        : `Rasgar versículo ${book.name} ${chapter}:${verseNum}`
                    }
                    title={isExpanded ? 'Cerrar nota' : 'Abrir nota rasgando el versículo'}
                  >
                    <span className="flex flex-col items-center gap-[2.5px]">
                      <span
                        className="block h-[8px] w-[8px] rounded-[1.5px] transition-all duration-200"
                        style={{
                          backgroundColor: primaryColor,
                          boxShadow: isExpanded
                            ? `0 0 0 3px color-mix(in srgb, ${primaryColor} 26%, transparent)`
                            : 'none',
                          transform: isExpanded ? 'scale(1.16)' : 'scale(1)',
                        }}
                      />
                      {resolvedTags.length > 1 && !isExpanded && (
                        <span
                          className="block h-[3.5px] w-[8px] rounded-[1px]"
                          style={{
                            backgroundColor: resolvedTags[1].colorHex,
                            opacity: 0.78,
                          }}
                        />
                      )}
                    </span>
                  </button>
                </div>
              ) : (
                <div className={`relative flex items-start ${verseGapClass}`}>
                  <button
                    type="button"
                    onClick={() => onSelectVerseToEdit(verseNum, text)}
                    className="font-scripture flex-1 cursor-pointer rounded-md px-1 -mx-1 py-0.5 text-left transition-colors hover:bg-[var(--bg-surface)]/45 focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent)]"
                    style={{
                      fontSize: `${fontSize}px`,
                      lineHeight,
                      color: 'var(--text)',
                    }}
                  >
                    <sup
                      className="font-ui mr-1.5 inline-block select-none text-[0.6em] font-medium tabular-nums tracking-[0.02em]"
                      style={{
                        color: 'var(--text-muted)',
                        transform: 'translateY(-0.24em)',
                      }}
                    >
                      {verseNum}
                    </sup>
                    <span>{text}</span>
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Subtle footer tip */}
      <p
        className="mt-12 text-center text-[11.5px] tracking-[0.01em]"
        style={{ color: 'var(--text-muted)' }}
      >
        Pulsa cualquier versículo para subrayarlo en pastel o escribir una reflexión.
      </p>

      {/* Previous / Next Chapter Cards */}
      <nav
        className="mt-8 grid grid-cols-2 gap-3 border-t pt-6"
        style={{ borderColor: 'var(--border)' }}
        aria-label="Navegación entre capítulos"
      >
        {prevTarget ? (
          <button
            type="button"
            onClick={() => onNavigate(prevTarget.bookId, prevTarget.chapter)}
            className="editorial-card group flex items-center gap-2 rounded-xl border px-3.5 py-3 text-left transition-all hover:opacity-90 active:scale-[0.98]"
            style={{ color: 'var(--text-secondary)' }}
          >
            <ChevronLeft
              className="h-4 w-4 shrink-0 transition-transform group-hover:-translate-x-0.5"
              strokeWidth={1.5}
              style={{ color: 'var(--text-muted)' }}
            />
            <span className="flex min-w-0 flex-col">
              <span
                className="text-[10px] uppercase tracking-[0.14em]"
                style={{ color: 'var(--text-muted)' }}
              >
                Anterior
              </span>
              <span
                className="font-scripture truncate text-[14.5px]"
                style={{ color: 'var(--text)' }}
              >
                {prevTarget.bookName} {prevTarget.chapter}
              </span>
            </span>
          </button>
        ) : (
          <div />
        )}

        {nextTarget ? (
          <button
            type="button"
            onClick={() => onNavigate(nextTarget.bookId, nextTarget.chapter)}
            className="editorial-card group flex items-center justify-end gap-2 rounded-xl border px-3.5 py-3 text-right transition-all hover:opacity-90 active:scale-[0.98]"
            style={{ color: 'var(--text-secondary)' }}
          >
            <span className="flex min-w-0 flex-col items-end">
              <span
                className="text-[10px] uppercase tracking-[0.14em]"
                style={{ color: 'var(--text-muted)' }}
              >
                Siguiente
              </span>
              <span
                className="font-scripture truncate text-[14.5px]"
                style={{ color: 'var(--text)' }}
              >
                {nextTarget.bookName} {nextTarget.chapter}
              </span>
            </span>
            <ChevronRight
              className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5"
              strokeWidth={1.5}
              style={{ color: 'var(--text-muted)' }}
            />
          </button>
        ) : (
          <div />
        )}
      </nav>
    </article>
  )
}
