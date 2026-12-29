import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Search, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { normalizeText, parseReferenceQuery, searchBible } from '../lib/bible'
import type { BibleData } from '../types'

interface SearchModalProps {
  isOpen: boolean
  bible: BibleData
  onJump: (bookId: string, chapter: number, verse?: number) => void
  onClose: () => void
}

function highlightMatch(text: string, query: string) {
  const normQuery = normalizeText(query)
  if (normQuery.length < 2) return text
  const firstWord = normQuery.split(/\s+/)[0]
  const normText = normalizeText(text)
  const idx = normText.indexOf(firstWord)
  if (idx === -1) return text
  return (
    <>
      {text.slice(0, idx)}
      <mark
        className="rounded-[2px]"
        style={{ backgroundColor: 'var(--highlight-bg)', color: 'var(--text)' }}
      >
        {text.slice(idx, idx + firstWord.length)}
      </mark>
      {text.slice(idx + firstWord.length)}
    </>
  )
}

export function SearchModal({ isOpen, bible, onJump, onClose }: SearchModalProps) {
  const [query, setQuery] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 60)
    } else {
      setQuery('')
    }
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, onClose])

  const directRef = useMemo(
    () => (query.trim().length >= 3 ? parseReferenceQuery(query, bible) : null),
    [query, bible],
  )

  const results = useMemo(() => {
    if (query.trim().length < 2) return []
    return searchBible(bible, query, 50)
  }, [bible, query])

  const suggestions = ['paz', 'amor', 'pastor', 'Fil 4:6', 'Sal 23:1']

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-10 sm:pt-20 px-4"
          role="dialog"
          aria-modal="true"
          aria-label="Búsqueda bíblica"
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
            initial={{ y: -12, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -10, opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex w-full max-w-[580px] flex-col max-h-[76vh] rounded-2xl border overflow-hidden"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border)',
              color: 'var(--text)',
            }}
          >
            {/* Input row */}
            <div
              className="flex items-center gap-2.5 border-b px-4 py-3.5"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <Search className="h-4 w-4 shrink-0" strokeWidth={1.6} style={{ color: 'var(--text-muted)' }} />
              <input
                ref={inputRef}
                id="bible-search-input"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && directRef) {
                    onJump(directRef.book.id, directRef.chapter, directRef.verse)
                    onClose()
                  }
                }}
                placeholder="Buscar palabra o cita (ej. paz, Fil 4:6, Sal 23)..."
                className="w-full bg-transparent text-[14.5px] focus:outline-none"
                style={{ color: 'var(--text)' }}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="rounded-md p-1 hover:bg-[var(--bg-surface)]"
                  style={{ color: 'var(--text-muted)' }}
                  aria-label="Limpiar búsqueda"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg px-2 py-1 text-[11.5px] font-medium hover:bg-[var(--bg-surface)]"
                style={{ color: 'var(--text-muted)' }}
              >
                Esc
              </button>
            </div>

            {/* Results area */}
            <div className="flex-1 overflow-y-auto px-4 py-3">
              {directRef && (
                <button
                  type="button"
                  onClick={() => {
                    onJump(directRef.book.id, directRef.chapter, directRef.verse)
                    onClose()
                  }}
                  className="mb-3 flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-colors hover:opacity-90"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border)',
                  }}
                >
                  <div>
                    <p className="text-[10.5px] uppercase tracking-[0.12em]" style={{ color: 'var(--text-muted)' }}>
                      Ir directamente a
                    </p>
                    <p className="font-scripture text-[16px] font-medium">
                      {directRef.book.name} {directRef.chapter}
                      {directRef.verse ? `:${directRef.verse}` : ''}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.6} style={{ color: 'var(--text-secondary)' }} />
                </button>
              )}

              {query.trim().length < 2 ? (
                <div className="py-6 text-center">
                  <p className="text-[13px]" style={{ color: 'var(--text-muted)' }}>
                    Búsqueda offline instantánea en los 31,102 versículos.
                  </p>
                  <div className="mt-4 flex flex-wrap justify-center gap-2">
                    {suggestions.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setQuery(s)}
                        className="rounded-full border px-3 py-1 text-[12px] transition-colors hover:bg-[var(--bg-surface)]"
                        style={{
                          borderColor: 'var(--border)',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              ) : results.length > 0 ? (
                <div className="space-y-1">
                  <p className="px-1 pb-1.5 text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    {results.length === 50
                      ? 'Mostrando los primeros 50 resultados'
                      : `${results.length} ${results.length === 1 ? 'resultado' : 'resultados'}`}
                  </p>
                  {results.map((r) => (
                    <button
                      key={`${r.libroId}-${r.capitulo}-${r.versiculo}`}
                      type="button"
                      onClick={() => {
                        onJump(r.libroId, r.capitulo, r.versiculo)
                        onClose()
                      }}
                      className="block w-full rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-[var(--bg-surface)]"
                    >
                      <p
                        className="text-[12px] font-medium tracking-[0.01em]"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {r.libroNombre} {r.capitulo}:{r.versiculo}
                      </p>
                      <p
                        className="font-scripture mt-0.5 line-clamp-2 text-[14px] leading-[1.55]"
                        style={{ color: 'var(--text)' }}
                      >
                        {highlightMatch(r.texto, query)}
                      </p>
                    </button>
                  ))}
                </div>
              ) : !directRef ? (
                <p className="py-10 text-center text-[13.5px]" style={{ color: 'var(--text-muted)' }}>
                  No se encontraron versículos para “{query}”.
                </p>
              ) : null}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
