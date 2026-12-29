import { Check, ChevronUp, Copy, Pencil } from 'lucide-react'
import { useState } from 'react'
import type { NoteFontStyle, Tag } from '../types'

interface TornPaperNoteProps {
  note?: string
  tags: Tag[]
  primaryColor: string
  createdAt?: string
  fontStyle?: NoteFontStyle
  tiltDeg?: number
  staticOpen?: boolean
  variant?: 'card' | 'rip'
  onCollapse?: () => void
  onEdit?: () => void
  onCopy?: () => void
}

/**
 * Dual-layer organic hand-torn cotton paper deckle edge (left edge for cards):
 * 1) Pale exposed paper pulp fiber peeking out past the tear.
 * 2) Tinted paper slip contour slightly recessed inside the torn fiber.
 */
function RealTornEdgeSvg({ fill }: { fill: string }) {
  return (
    <svg
      className="real-paper-edge"
      viewBox="0 0 18 120"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M18,0 L6.8,0 L5.4,3.4 L7.2,6.8 L3.9,10.5 L6.6,14.8 L2.6,19.4 L5.8,24.2 L3.1,28.8 L6.2,33.5 L2.2,38.8 L5.7,43.9 L3.0,49.4 L6.4,54.8 L2.5,60.3 L5.6,65.7 L3.2,71.2 L6.8,76.6 L2.9,82.4 L5.9,87.8 L3.4,93.2 L6.6,98.6 L2.8,104.2 L6.1,109.5 L3.6,114.8 L5.9,120 L18,120 Z"
        fill="var(--note-pulp)"
      />
      <path
        d="M18,0 L9.4,0 L8.1,3.7 L9.8,7.2 L6.8,10.9 L9.3,15.2 L5.5,19.8 L8.5,24.5 L6.0,29.1 L8.8,33.9 L5.2,39.2 L8.3,44.2 L5.9,49.7 L9.1,55.2 L5.4,60.6 L8.4,66.0 L6.1,71.5 L9.4,76.9 L5.7,82.7 L8.6,88.1 L6.3,93.5 L9.2,98.9 L5.6,104.5 L8.8,109.8 L6.4,115.1 L8.6,120 L18,120 Z"
        fill={fill}
      />
      <path
        d="M6.8,0 L5.4,3.4 L7.2,6.8 L3.9,10.5 L6.6,14.8 L2.6,19.4 L5.8,24.2 L3.1,28.8 L6.2,33.5 L2.2,38.8 L5.7,43.9 L3.0,49.4 L6.4,54.8 L2.5,60.3 L5.6,65.7 L3.2,71.2 L6.8,76.6 L2.9,82.4 L5.9,87.8 L3.4,93.2 L6.6,98.6 L2.8,104.2 L6.1,109.5 L3.6,114.8 L5.9,120"
        fill="none"
        stroke="var(--note-pulp-shadow)"
        strokeWidth="0.9"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

/**
 * Horizontal top jagged hand-torn lip for the verse-ripping overlay slip.
 * Exposed raw cream cotton pulp peeks upward right over the verse text!
 */
function HorizontalTearTopSvg({ fill }: { fill: string }) {
  return (
    <svg
      className="rip-edge-h"
      viewBox="0 0 360 14"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {/* Raw exposed pulp fiber */}
      <path
        d="M0,14 L0,8.2 L9,5.5 L18,8.6 L28,4.2 L39,7.9 L49,3.8 L61,7.4 L72,4.6 L84,8.1 L96,3.4 L108,7.2 L120,4.8 L133,8.5 L146,3.2 L159,6.8 L172,4.1 L184,7.6 L197,3.5 L210,7.1 L223,4.4 L236,8.2 L249,3.7 L262,7.5 L275,4.3 L289,8.0 L302,3.3 L315,7.4 L328,4.6 L341,7.8 L352,4.5 L360,7.2 L360,14 Z"
        fill="var(--note-pulp)"
      />
      {/* Toned cotton paper slightly recessed beneath the raw pulp lip */}
      <path
        d="M0,14 L0,10.6 L9,8.2 L18,10.8 L28,7.0 L39,10.2 L49,6.6 L61,9.9 L72,7.4 L84,10.4 L96,6.3 L108,9.6 L120,7.6 L133,10.8 L146,6.1 L159,9.3 L172,7.0 L184,10.0 L197,6.4 L210,9.5 L223,7.3 L236,10.5 L249,6.6 L262,9.9 L275,7.1 L289,10.3 L302,6.2 L315,9.8 L328,7.4 L341,10.2 L352,7.2 L360,9.6 L360,14 Z"
        fill={fill}
      />
      {/* Delicate shadow crease on torn seam */}
      <path
        d="M0,8.2 L9,5.5 L18,8.6 L28,4.2 L39,7.9 L49,3.8 L61,7.4 L72,4.6 L84,8.1 L96,3.4 L108,7.2 L120,4.8 L133,8.5 L146,3.2 L159,6.8 L172,4.1 L184,7.6 L197,3.5 L210,7.1 L223,4.4 L236,8.2 L249,3.7 L262,7.5 L275,4.3 L289,8.0 L302,3.3 L315,7.4 L328,4.6 L341,7.8 L352,4.5 L360,7.2"
        fill="none"
        stroke="var(--note-pulp-shadow)"
        strokeWidth="0.9"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

/**
 * Horizontal bottom jagged hand-torn lip for the verse-ripping overlay slip.
 */
function HorizontalTearBottomSvg({ fill }: { fill: string }) {
  return (
    <svg
      className="rip-edge-h"
      viewBox="0 0 360 14"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M0,0 L360,0 L360,6.5 L349,9.8 L338,6.2 L326,10.4 L313,6.8 L300,10.8 L287,6.4 L274,9.9 L260,5.8 L247,10.1 L234,6.7 L221,10.6 L208,6.2 L195,9.7 L182,6.0 L169,10.3 L156,6.5 L143,10.8 L130,6.3 L117,9.8 L104,5.9 L91,10.4 L78,6.6 L65,10.1 L52,6.2 L39,10.5 L26,6.4 L13,9.7 L0,6.8 Z"
        fill="var(--note-pulp)"
      />
      <path
        d="M0,0 L360,0 L360,3.8 L349,6.8 L338,3.6 L326,7.4 L313,4.2 L300,7.8 L287,3.9 L274,7.0 L260,3.3 L247,7.2 L234,4.1 L221,7.6 L208,3.7 L195,6.9 L182,3.5 L169,7.3 L156,3.9 L143,7.8 L130,3.8 L117,7.0 L104,3.4 L91,7.4 L78,4.0 L65,7.2 L52,3.7 L39,7.5 L26,3.9 L13,6.8 L0,4.2 Z"
        fill={fill}
      />
      <path
        d="M360,6.5 L349,9.8 L338,6.2 L326,10.4 L313,6.8 L300,10.8 L287,6.4 L274,9.9 L260,5.8 L247,10.1 L234,6.7 L221,10.6 L208,6.2 L195,9.7 L182,6.0 L169,10.3 L156,6.5 L143,10.8 L130,6.3 L117,9.8 L104,5.9 L91,10.4 L78,6.6 L65,10.1 L52,6.2 L39,10.5 L26,6.4 L13,9.7 L0,6.8"
        fill="none"
        stroke="var(--note-pulp-shadow)"
        strokeWidth="0.95"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

export function TornPaperNote({
  note,
  tags,
  primaryColor,
  createdAt,
  fontStyle = 'editorial',
  tiltDeg = -0.55,
  staticOpen = false,
  variant = 'card',
  onCollapse,
  onEdit,
  onCopy,
}: TornPaperNoteProps) {
  const [copied, setCopied] = useState(false)
  const paperFill = `color-mix(in srgb, ${primaryColor} var(--note-mix), var(--note-paper-base))`
  const tapeColor = `color-mix(in srgb, ${primaryColor} 44%, var(--note-pulp))`
  const hasNote = Boolean(note && note.trim())

  const formattedDate = createdAt
    ? new Date(createdAt).toLocaleDateString('es-ES', {
        day: 'numeric',
        month: 'short',
      })
    : null

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation()
    onCopy?.()
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1400)
  }

  const content = (
    <div className="relative z-10 pl-1">
      {hasNote ? (
        <p
          className={
            fontStyle === 'manuscrita'
              ? 'font-handwriting text-[20.5px] leading-[1.3] font-medium'
              : 'font-scripture italic text-[14.5px] leading-[1.7] tracking-[-0.005em]'
          }
          style={{ color: 'var(--note-ink)' }}
        >
          {fontStyle === 'manuscrita' ? note!.trim() : `“${note!.trim()}”`}
        </p>
      ) : (
        <p
          className="font-scripture italic text-[13.5px] leading-[1.58]"
          style={{ color: 'var(--text-muted)' }}
        >
          Versículo guardado sin reflexión escrita aún.
        </p>
      )}

      {/* Tag micro-pills, rubber-stamp date & subtle controls */}
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {tags.map((tag) => (
            <span
              key={tag.id}
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-[3px] text-[10px] font-medium tracking-[0.03em]"
              style={{
                backgroundColor: `color-mix(in srgb, ${tag.colorHex} 18%, var(--bg-elevated))`,
                color: 'var(--note-ink)',
                boxShadow: '0 0 0 0.5px rgba(0,0,0,0.05)',
              }}
            >
              <span
                className="h-[6px] w-[6px] rounded-[1.5px]"
                style={{ backgroundColor: tag.colorHex }}
                aria-hidden="true"
              />
              {tag.nombre}
            </span>
          ))}
          {tags.length === 0 && (
            <span
              className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                color: 'var(--text-muted)',
              }}
            >
              Favorito
            </span>
          )}
          {formattedDate && (
            <span
              className="ml-0.5 text-[9.5px] font-medium uppercase tracking-[0.1em] tabular-nums"
              style={{ color: 'var(--text-muted)' }}
            >
              · {formattedDate}
            </span>
          )}
        </div>

        <div className="flex items-center gap-0.5">
          {onEdit && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onEdit()
              }}
              className="flex h-7 w-7 items-center justify-center rounded-md transition-colors hover:bg-black/5"
              style={{ color: 'var(--text-secondary)' }}
              aria-label="Editar nota y etiquetas"
              title="Editar nota"
            >
              <Pencil className="h-3.5 w-3.5" strokeWidth={1.6} />
            </button>
          )}
          {onCopy && (
            <button
              type="button"
              onClick={handleCopy}
              className="flex h-7 w-7 items-center justify-center rounded-md transition-colors hover:bg-black/5"
              style={{ color: copied ? '#7E9A7B' : 'var(--text-secondary)' }}
              aria-label="Copiar versículo y nota"
              title="Copiar"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5" strokeWidth={1.8} />
              ) : (
                <Copy className="h-3.5 w-3.5" strokeWidth={1.6} />
              )}
            </button>
          )}
          {onCollapse && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onCollapse()
              }}
              className="flex h-7 w-7 items-center justify-center rounded-md transition-colors hover:bg-black/5"
              style={{ color: 'var(--text-muted)' }}
              aria-label="Cerrar rasgado"
              title="Cerrar"
            >
              <ChevronUp className="h-3.5 w-3.5" strokeWidth={1.6} />
            </button>
          )}
        </div>
      </div>
    </div>
  )

  /* Variant: RIP — breaks horizontally right across the middle of the Bible verse */
  if (variant === 'rip') {
    return (
      <div
        className="rip-slip-wrap"
        style={{ '--note-tilt': `${tiltDeg}deg` } as React.CSSProperties}
      >
        <span
          className="washi-tape-corner"
          style={{ backgroundColor: tapeColor }}
          aria-hidden="true"
        />
        <div
          className="rip-slip-stack"
          onClick={onCollapse}
          style={{ cursor: onCollapse ? 'pointer' : 'default' }}
        >
          <HorizontalTearTopSvg fill={paperFill} />
          <div
            className="rip-slip-body"
            style={{
              backgroundColor: paperFill,
              borderLeft: `2px solid color-mix(in srgb, ${primaryColor} 38%, var(--note-pulp))`,
              borderRight: `1px solid var(--note-pulp-shadow)`,
            }}
          >
            {/* Subtle faint vertical stationery margin rule */}
            <span
              className="pointer-events-none absolute top-0 bottom-0 left-[10px] w-[1px]"
              style={{ backgroundColor: primaryColor, opacity: 0.22 }}
              aria-hidden="true"
            />
            {content}
          </div>
          <HorizontalTearBottomSvg fill={paperFill} />
        </div>
      </div>
    )
  }

  /* Variant: CARD — used in Favoritos, Etiquetas, Temas & MoodModal */
  return (
    <div
      className={`real-paper-wrap ${staticOpen ? 'real-paper-wrap--static' : ''}`}
      style={{ '--note-tilt': `${tiltDeg}deg` } as React.CSSProperties}
    >
      <span
        className="washi-tape"
        style={{ backgroundColor: tapeColor }}
        aria-hidden="true"
      />

      <div
        className="real-paper-card"
        onClick={onCollapse}
        style={{ cursor: onCollapse ? 'pointer' : 'default' }}
      >
        <RealTornEdgeSvg fill={paperFill} />

        <div
          className="real-paper-body"
          style={{ backgroundColor: paperFill }}
        >
          <span
            className="pointer-events-none absolute top-0 bottom-0 left-[6px] w-[1px]"
            style={{ backgroundColor: primaryColor, opacity: 0.22 }}
            aria-hidden="true"
          />
          {content}
        </div>
      </div>
    </div>
  )
}
