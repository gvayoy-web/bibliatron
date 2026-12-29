import { Bookmark, ChevronDown, Search, Sparkles } from 'lucide-react'

interface TopBarProps {
  versionBadge: string
  currentBookName: string
  currentChapter: number
  isBookmarkedChapter: boolean
  readingProgress: number // 0 to 1
  showProgress: boolean
  onOpenSelector: () => void
  onOpenSearch: () => void
  onOpenMood: () => void
  onToggleBookmark: () => void
  onLogoClick: () => void
}

export function TopBar({
  versionBadge,
  currentBookName,
  currentChapter,
  isBookmarkedChapter,
  readingProgress,
  showProgress,
  onOpenSelector,
  onOpenSearch,
  onOpenMood,
  onToggleBookmark,
  onLogoClick,
}: TopBarProps) {
  return (
    <header
      className="fixed top-0 left-0 right-0 z-30 pt-safe border-b backdrop-blur-xl transition-colors"
      style={{
        backgroundColor: 'var(--bg-header)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="mx-auto grid h-14 max-w-[920px] grid-cols-[1fr_auto_1fr] items-center gap-1.5 px-3 sm:px-6">
        {/* Left: Wordmark + micro-badge */}
        <button
          type="button"
          onClick={onLogoClick}
          className="flex shrink-0 flex-col items-start justify-center rounded-lg py-0.5 text-left transition-opacity hover:opacity-75 focus:outline-none focus-visible:ring-1"
          aria-label="Bibliatron — Ir al lector"
        >
          <span className="flex items-center gap-1.5">
            <span
              className="font-scripture text-[16px] sm:text-[17.5px] font-semibold tracking-[-0.025em] leading-none"
              style={{ color: 'var(--text)' }}
            >
              Bibliatron
            </span>
            <span
              className="hidden sm:inline-flex items-center rounded px-1.5 py-0.5 text-[9.5px] font-medium tracking-[0.08em] uppercase"
              style={{
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-muted)',
              }}
            >
              {versionBadge}
            </span>
          </span>
          <span
            className="sm:hidden mt-[2px] text-[8.5px] font-medium tracking-[0.12em] uppercase leading-none"
            style={{ color: 'var(--text-muted)' }}
          >
            {versionBadge}
          </span>
        </button>

        {/* Center: Floating pill selector */}
        <button
          id="btn-book-chapter-selector"
          type="button"
          onClick={onOpenSelector}
          className="editorial-pill group flex max-w-[40vw] sm:max-w-xs items-center gap-1 rounded-full border px-3 sm:px-3.5 py-1.5 text-[12px] sm:text-[13px] font-medium transition-all hover:opacity-90 active:scale-[0.97]"
          style={{
            color: 'var(--text)',
          }}
          aria-label={`Seleccionar libro y capítulo. Actual: ${currentBookName} ${currentChapter}`}
        >
          <span className="truncate tracking-[-0.01em]">
            {currentBookName} {currentChapter}
          </span>
          <ChevronDown
            className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-y-[1px]"
            strokeWidth={1.6}
            style={{ color: 'var(--text-muted)' }}
          />
        </button>

        {/* Right: Mood companion, Search & Bookmark */}
        <div className="flex shrink-0 items-center justify-end gap-0 sm:gap-0.5">
          <button
            id="btn-open-mood"
            type="button"
            onClick={onOpenMood}
            className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full transition-colors hover:bg-[var(--bg-surface)] active:scale-95"
            style={{ color: 'var(--accent-warm)' }}
            aria-label="¿Qué necesitas leer hoy?"
            title="¿Qué necesitas leer hoy?"
          >
            <Sparkles className="h-[16px] w-[16px]" strokeWidth={1.55} />
          </button>
          <button
            id="btn-open-search"
            type="button"
            onClick={onOpenSearch}
            className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full transition-colors hover:bg-[var(--bg-surface)] active:scale-95"
            style={{ color: 'var(--text-secondary)' }}
            aria-label="Buscar versículos"
            title="Buscar (Ctrl+K)"
          >
            <Search className="h-[16.5px] w-[16.5px]" strokeWidth={1.5} />
          </button>
          <button
            id="btn-toggle-bookmark"
            type="button"
            onClick={onToggleBookmark}
            className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full transition-colors hover:bg-[var(--bg-surface)] active:scale-95"
            style={{
              color: isBookmarkedChapter ? 'var(--accent-warm)' : 'var(--text-secondary)',
            }}
            aria-label={
              isBookmarkedChapter
                ? 'Capítulo marcado como punto de lectura'
                : 'Guardar este capítulo como marcador'
            }
            title={
              isBookmarkedChapter
                ? 'Marcador guardado aquí'
                : 'Guardar marcador en este capítulo'
            }
          >
            <Bookmark
              className="h-[16.5px] w-[16.5px]"
              strokeWidth={1.5}
              fill={isBookmarkedChapter ? 'currentColor' : 'none'}
            />
          </button>
        </div>
      </div>

      {/* Delicate reading progress hairline */}
      {showProgress && (
        <div
          className="pointer-events-none absolute bottom-[-1px] left-0 right-0 h-[1.5px] overflow-hidden"
          aria-hidden="true"
        >
          <div
            className="h-full origin-left transition-transform duration-150 ease-out"
            style={{
              transform: `scaleX(${Math.max(0.02, Math.min(1, readingProgress))})`,
              backgroundColor: 'var(--accent-warm)',
              opacity: readingProgress > 0.01 ? 0.65 : 0,
            }}
          />
        </div>
      )}
    </header>
  )
}
