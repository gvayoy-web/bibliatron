import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, RefreshCw, Sparkles, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { getBookById } from '../lib/bible'
import { MOOD_SUGGESTIONS } from '../lib/moodVerses'
import type { BibleData, NoteFontStyle } from '../types'
import { TornPaperNote } from './TornPaperNote'

interface MoodModalProps {
  isOpen: boolean
  bible: BibleData
  noteFontStyle: NoteFontStyle
  onJump: (bookId: string, chapter: number, verse: number) => void
  onClose: () => void
}

export function MoodModal({
  isOpen,
  bible,
  noteFontStyle,
  onJump,
  onClose,
}: MoodModalProps) {
  const [moodIdx, setMoodIdx] = useState(0)
  const [passageIdx, setPassageIdx] = useState(0)

  useEffect(() => {
    if (!isOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, onClose])

  const mood = MOOD_SUGGESTIONS[moodIdx]
  const passage = mood.passages[passageIdx % mood.passages.length]
  const book = getBookById(bible, passage.libroId)
  const verseText = book.chapters[passage.capitulo - 1]?.[passage.versiculo - 1] ?? ''

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="mood-modal-title"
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
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-[500px] max-h-[88vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl border p-5 sm:p-6 pb-safe"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border)',
              color: 'var(--text)',
            }}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5" strokeWidth={1.6} style={{ color: mood.colorHex }} />
                  <p
                    className="text-[10.5px] font-medium uppercase tracking-[0.18em]"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    Lectura según tu ánimo
                  </p>
                </div>
                <h2
                  id="mood-modal-title"
                  className="font-scripture mt-1 text-[23px] font-normal tracking-[-0.02em]"
                >
                  ¿Qué necesitas leer hoy?
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-[var(--bg-surface)]"
                style={{ color: 'var(--text-muted)' }}
                aria-label="Cerrar sugerencias"
              >
                <X className="h-4 w-4" strokeWidth={1.6} />
              </button>
            </div>

            {/* Mood chips */}
            <div className="mt-4 flex flex-wrap gap-2">
              {MOOD_SUGGESTIONS.map((m, idx) => {
                const active = idx === moodIdx
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setMoodIdx(idx)
                      setPassageIdx(0)
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] transition-all active:scale-95"
                    style={{
                      borderColor: active ? m.colorHex : 'var(--border)',
                      backgroundColor: active
                        ? `color-mix(in srgb, ${m.colorHex} 18%, var(--bg-elevated))`
                        : 'var(--bg)',
                      color: 'var(--text)',
                      fontWeight: active ? 500 : 400,
                    }}
                  >
                    <span
                      className="h-2 w-2 rounded-[2px]"
                      style={{ backgroundColor: m.colorHex }}
                    />
                    {m.animo}
                  </button>
                )
              })}
            </div>

            {/* Curated verse quote */}
            <div className="mt-5">
              <p className="text-[11.5px]" style={{ color: 'var(--text-muted)' }}>
                {mood.subtitulo}
              </p>
              <p
                className="font-scripture mt-2 text-[17px] leading-[1.72]"
                style={{ color: 'var(--text)' }}
              >
                “{verseText}”
              </p>
              <p
                className="mt-1.5 text-[12px] font-medium"
                style={{ color: 'var(--text-secondary)' }}
              >
                — {passage.libroNombre} {passage.capitulo}:{passage.versiculo} ({bible.version})
              </p>
            </div>

            {/* Real torn-paper slip reflection */}
            <div className="mt-5 px-1">
              <TornPaperNote
                note={passage.nota}
                tags={[{ id: mood.id, nombre: mood.animo, colorHex: mood.colorHex }]}
                primaryColor={mood.colorHex}
                fontStyle={noteFontStyle}
                tiltDeg={-0.65}
                staticOpen
              />
            </div>

            {/* Actions */}
            <div className="mt-6 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setPassageIdx((p) => (p + 1) % mood.passages.length)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-[12.5px] font-medium transition-colors hover:bg-[var(--bg-surface)]"
                style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }}
              >
                <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.6} />
                Otra promesa
              </button>
              <button
                type="button"
                onClick={() => {
                  onJump(passage.libroId, passage.capitulo, passage.versiculo)
                  onClose()
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg px-4 text-[13px] font-medium transition-all hover:opacity-90 active:scale-[0.98]"
                style={{ backgroundColor: 'var(--text)', color: 'var(--bg)' }}
              >
                Leer capítulo
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.7} />
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
