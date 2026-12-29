import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, Search, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { normalizeText } from '../lib/bible'
import type { BibleBook, BibleData } from '../types'

interface BookChapterModalProps {
  isOpen: boolean
  bible: BibleData
  currentBookId: string
  currentChapter: number
  onSelect: (bookId: string, chapter: number) => void
  onClose: () => void
}

export function BookChapterModal({
  isOpen,
  bible,
  currentBookId,
  currentChapter,
  onSelect,
  onClose,
}: BookChapterModalProps) {
  const [testament, setTestament] = useState<'AT' | 'NT'>('NT')
  const [search, setSearch] = useState('')
  const [selectedBook, setSelectedBook] = useState<BibleBook | null>(null)

  useEffect(() => {
    if (isOpen) {
      const current = bible.books.find((b) => b.id === currentBookId)
      setTestament(current?.testament ?? 'NT')
      setSelectedBook(null)
      setSearch('')
    }
  }, [isOpen, bible, currentBookId])

  useEffect(() => {
    if (!isOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, onClose])

  const filteredBooks = useMemo(() => {
    const q = normalizeText(search)
    if (q) {
      return bible.books.filter(
        (b) =>
          normalizeText(b.name).includes(q) ||
          b.id.toLowerCase().includes(q) ||
          normalizeText(b.category).includes(q),
      )
    }
    return bible.books.filter((b) => b.testament === testament)
  }, [bible.books, search, testament])

  const grouped = useMemo(() => {
    const groups = new Map<string, BibleBook[]>()
    for (const book of filteredBooks) {
      const list = groups.get(book.category) ?? []
      list.push(book)
      groups.set(book.category, list)
    }
    return Array.from(groups.entries())
  }, [filteredBooks])

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Selector de libro y capítulo"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 backdrop-blur-[2px]"
            style={{ backgroundColor: 'var(--scrim)' }}
            onClick={onClose}
          />

          <motion.div
            initial={{ y: 28, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex w-full max-w-[540px] flex-col max-h-[84vh] rounded-t-2xl sm:rounded-2xl border overflow-hidden"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border)',
              color: 'var(--text)',
            }}
          >
            {/* Header */}
            <div
              className="flex items-center justify-between gap-2 border-b px-5 py-4"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <div className="flex items-center gap-2">
                {selectedBook && (
                  <button
                    type="button"
                    onClick={() => setSelectedBook(null)}
                    className="flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-[var(--bg-surface)]"
                    style={{ color: 'var(--text-secondary)' }}
                    aria-label="Volver a libros"
                  >
                    <ArrowLeft className="h-4 w-4" strokeWidth={1.6} />
                  </button>
                )}
                <div>
                  <h2 className="font-scripture text-[19px] font-medium">
                    {selectedBook ? selectedBook.name : 'Libros de la Biblia'}
                  </h2>
                  <p className="text-[11.5px]" style={{ color: 'var(--text-muted)' }}>
                    {selectedBook
                      ? `${selectedBook.chapters.length} ${
                          selectedBook.chapters.length === 1 ? 'capítulo' : 'capítulos'
                        } · Selecciona uno`
                      : `${bible.nombre} · 66 libros`}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-[var(--bg-surface)]"
                style={{ color: 'var(--text-muted)' }}
                aria-label="Cerrar selector"
              >
                <X className="h-4 w-4" strokeWidth={1.6} />
              </button>
            </div>

            {!selectedBook && (
              <div className="px-5 pt-3.5 pb-2 space-y-3">
                {/* Search input */}
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
                    strokeWidth={1.5}
                    style={{ color: 'var(--text-muted)' }}
                  />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Buscar libro (ej. Salmos, Juan, Filipenses)..."
                    className="w-full rounded-xl border py-2.5 pl-9 pr-3 text-[13.5px] focus:outline-none"
                    style={{
                      backgroundColor: 'var(--bg)',
                      borderColor: 'var(--border)',
                      color: 'var(--text)',
                    }}
                  />
                </div>

                {/* Testament switch */}
                {!search.trim() && (
                  <div
                    className="grid grid-cols-2 rounded-xl p-1"
                    style={{ backgroundColor: 'var(--bg-surface)' }}
                  >
                    {(['AT', 'NT'] as const).map((t) => {
                      const active = testament === t
                      return (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setTestament(t)}
                          className="relative rounded-lg py-1.5 text-[12.5px] transition-colors"
                          style={{
                            color: active ? 'var(--text)' : 'var(--text-muted)',
                            fontWeight: active ? 600 : 400,
                          }}
                        >
                          {active && (
                            <motion.span
                              layoutId="testament-active-pill"
                              transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                              className="absolute inset-0 -z-0 rounded-lg"
                              style={{
                                backgroundColor: 'var(--bg-elevated)',
                                boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
                              }}
                              aria-hidden="true"
                            />
                          )}
                          <span className="relative z-10">
                            {t === 'AT' ? 'Antiguo Testamento' : 'Nuevo Testamento'}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Content */}
            <div className="flex-1 overflow-y-auto px-5 py-3 pb-safe">
              {selectedBook ? (
                <div className="grid grid-cols-5 sm:grid-cols-6 gap-2 py-1 pb-4">
                  {selectedBook.chapters.map((_, idx) => {
                    const num = idx + 1
                    const isCurrent =
                      selectedBook.id === currentBookId && num === currentChapter
                    return (
                      <button
                        key={num}
                        type="button"
                        onClick={() => {
                          onSelect(selectedBook.id, num)
                          onClose()
                        }}
                        className="font-scripture flex h-12 items-center justify-center rounded-xl border text-[15px] tabular-nums transition-all hover:opacity-90 active:scale-95"
                        style={{
                          backgroundColor: isCurrent ? 'var(--text)' : 'var(--bg)',
                          borderColor: isCurrent ? 'var(--text)' : 'var(--border-subtle)',
                          color: isCurrent ? 'var(--bg)' : 'var(--text)',
                        }}
                      >
                        {num}
                      </button>
                    )
                  })}
                </div>
              ) : (
                <div className="space-y-5 pb-4">
                  {grouped.map(([category, books]) => (
                    <section key={category}>
                      <h3
                        className="mb-2 text-[10.5px] font-medium uppercase tracking-[0.16em]"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        {category}
                      </h3>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                        {books.map((book) => {
                          const isCurrent = book.id === currentBookId
                          return (
                            <button
                              key={book.id}
                              type="button"
                              onClick={() => setSelectedBook(book)}
                              className="flex items-center justify-between rounded-xl border px-3 py-2.5 text-left text-[13.5px] transition-colors hover:bg-[var(--bg-surface)] active:scale-[0.98]"
                              style={{
                                borderColor: isCurrent ? 'var(--text)' : 'var(--border-subtle)',
                                backgroundColor: isCurrent ? 'var(--bg-surface)' : 'var(--bg)',
                                color: 'var(--text)',
                                fontWeight: isCurrent ? 500 : 400,
                              }}
                            >
                              <span className="truncate">{book.name}</span>
                              <span
                                className="ml-1.5 text-[11px] tabular-nums"
                                style={{ color: 'var(--text-muted)' }}
                              >
                                {book.chapters.length}
                              </span>
                            </button>
                          )
                        })}
                      </div>
                    </section>
                  ))}
                  {grouped.length === 0 && (
                    <p
                      className="py-10 text-center text-[13.5px]"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      No se encontraron libros que coincidan con “{search}”.
                    </p>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
