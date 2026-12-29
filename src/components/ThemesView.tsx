import {
  BookMarked,
  Check,
  Download,
  RotateCcw,
  Smartphone,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { useRef } from 'react'
import type {
  NoteFontStyle,
  ReadingDensity,
  StoredTranslation,
  ThemeId,
  UserSettings,
} from '../types'
import { TornPaperNote } from './TornPaperNote'

interface ThemesViewProps {
  settings: UserSettings
  activeTranslationName: string
  customTranslations: StoredTranslation[]
  canInstallPwa: boolean
  isOfflineReady: boolean
  onUpdateSettings: (patch: Partial<UserSettings>) => void
  onExportBackup: () => void
  onImportBackup: (file: File) => void
  onImportTranslation: (file: File) => void
  onSelectTranslation: (versionId: string) => void
  onInstallPwa: () => void
}

const THEMES: {
  id: ThemeId
  name: string
  desc: string
  bg: string
  text: string
  accent: string
  border: string
  dot: string
}[] = [
  {
    id: 'papel',
    name: 'Papel',
    desc: 'Crema cálido',
    bg: '#FAF8F5',
    text: '#2D2A26',
    accent: '#8C8275',
    border: '#E5DFD3',
    dot: '#7E9A7B',
  },
  {
    id: 'sepia',
    name: 'Sepia',
    desc: 'Lectura clásica',
    bg: '#F4ECD8',
    text: '#3D3226',
    accent: '#7A6751',
    border: '#DCD0B3',
    dot: '#D4A373',
  },
  {
    id: 'rosa',
    name: 'Rosa',
    desc: 'Pastel algodón',
    bg: '#FDF4F6',
    text: '#3C2B32',
    accent: '#9D7F8B',
    border: '#EDD5DD',
    dot: '#CF8FA0',
  },
  {
    id: 'noche',
    name: 'Noche',
    desc: 'Grafito profundo',
    bg: '#181816',
    text: '#D6D2CA',
    accent: '#A09689',
    border: '#2C2A26',
    dot: '#D87D6A',
  },
]

export function ThemesView({
  settings,
  activeTranslationName,
  customTranslations,
  canInstallPwa,
  isOfflineReady,
  onUpdateSettings,
  onExportBackup,
  onImportBackup,
  onImportTranslation,
  onSelectTranslation,
  onInstallPwa,
}: ThemesViewProps) {
  const backupInputRef = useRef<HTMLInputElement>(null)
  const translationInputRef = useRef<HTMLInputElement>(null)
  const noteColor = settings.temaActivo === 'rosa' ? '#CF8FA0' : '#7E9A7B'

  return (
    <section className="view-enter mx-auto w-full max-w-[660px] px-5 sm:px-8 pt-[90px] pb-32 space-y-7">
      <header>
        <p
          className="text-[11px] font-medium uppercase tracking-[0.22em]"
          style={{ color: 'var(--text-muted)' }}
        >
          Apariencia y datos
        </p>
        <h1
          className="font-scripture mt-1.5 text-[32px] font-normal tracking-[-0.025em]"
          style={{ color: 'var(--text)' }}
        >
          Temas
        </h1>
      </header>

      {/* Personal greeting name */}
      <div
        className="editorial-card flex items-center justify-between gap-3 rounded-2xl border px-4 py-3.5"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <label
          htmlFor="user-name-input"
          className="shrink-0 text-[12px] font-medium uppercase tracking-[0.12em]"
          style={{ color: 'var(--text-muted)' }}
        >
          Saludo inicial
        </label>
        <input
          id="user-name-input"
          type="text"
          value={settings.nombreUsuario}
          onChange={(e) => onUpdateSettings({ nombreUsuario: e.target.value })}
          placeholder="Isaac"
          maxLength={28}
          className="w-full max-w-[180px] rounded-lg border px-3 py-1.5 text-right text-[13.5px] focus:outline-none"
          style={{
            backgroundColor: 'var(--bg)',
            borderColor: 'var(--border)',
            color: 'var(--text)',
          }}
        />
      </div>

      {/* 4 Theme cards in balanced 2x2 grid */}
      <div>
        <h2
          className="mb-3 text-[11px] font-medium uppercase tracking-[0.14em]"
          style={{ color: 'var(--text-muted)' }}
        >
          Paleta de lectura
        </h2>
        <div className="grid grid-cols-2 gap-3">
          {THEMES.map((theme) => {
            const active = settings.temaActivo === theme.id
            const ringColor = theme.id === 'rosa' ? '#CF7E95' : '#D87D6A'
            return (
              <button
                key={theme.id}
                id={`theme-option-${theme.id}`}
                type="button"
                onClick={() => onUpdateSettings({ temaActivo: theme.id })}
                className="relative flex flex-col items-start rounded-2xl border p-4 text-left transition-all active:scale-[0.98]"
                style={{
                  backgroundColor: theme.bg,
                  borderColor: active ? ringColor : theme.border,
                  boxShadow: active
                    ? `0 0 0 1px ${ringColor}, 0 6px 18px rgba(0,0,0,0.06)`
                    : 'var(--card-shadow)',
                  color: theme.text,
                }}
                aria-pressed={active}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="font-scripture text-[25px] leading-none">Aa</span>
                  {active && (
                    <span
                      className="flex h-[18px] w-[18px] items-center justify-center rounded-full"
                      style={{ backgroundColor: ringColor, color: '#FFFBFB' }}
                    >
                      <Check className="h-2.5 w-2.5" strokeWidth={2.5} />
                    </span>
                  )}
                </div>
                {/* Miniature verse + pastel wash + 8x8 square preview */}
                <div className="mt-3 flex w-full items-center gap-2" aria-hidden="true">
                  <div className="flex-1 space-y-1.5">
                    <div
                      className="h-[3px] w-full rounded-full opacity-25"
                      style={{ backgroundColor: theme.text }}
                    />
                    <div
                      className="h-[5px] w-4/5 rounded-[2px]"
                      style={{
                        backgroundColor: `color-mix(in srgb, ${theme.dot} 28%, transparent)`,
                      }}
                    />
                  </div>
                  <span
                    className="h-[7px] w-[7px] shrink-0 rounded-[1.5px]"
                    style={{ backgroundColor: theme.dot }}
                  />
                </div>
                <span className="mt-3 text-[14px] font-medium">{theme.name}</span>
                <span className="mt-0.5 text-[11px]" style={{ color: theme.accent }}>
                  {theme.desc}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Typography slider & density */}
      <div
        className="editorial-card rounded-2xl border p-5 space-y-5"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div>
          <div className="flex items-baseline justify-between">
            <label
              htmlFor="font-size-slider"
              className="text-[11px] font-medium uppercase tracking-[0.14em]"
              style={{ color: 'var(--text-muted)' }}
            >
              Tamaño de letra
            </label>
            <span
              className="text-[13px] font-medium tabular-nums"
              style={{ color: 'var(--text)' }}
            >
              {settings.tamanoFuente} px
            </span>
          </div>
          <div className="mt-3.5 flex items-center gap-3">
            <span className="font-scripture text-[13px]" style={{ color: 'var(--text-muted)' }}>
              A
            </span>
            <input
              id="font-size-slider"
              type="range"
              min={14}
              max={26}
              step={1}
              value={settings.tamanoFuente}
              onChange={(e) => onUpdateSettings({ tamanoFuente: Number(e.target.value) })}
              className="bibliatron-slider flex-1"
            />
            <span className="font-scripture text-[22px]" style={{ color: 'var(--text)' }}>
              A
            </span>
          </div>
          <p
            className="font-scripture mt-4 rounded-xl border p-4 transition-all"
            style={{
              backgroundColor: 'var(--bg)',
              borderColor: 'var(--border-subtle)',
              fontSize: `${settings.tamanoFuente}px`,
              lineHeight: settings.densidad === 'editorial' ? 1.82 : 1.62,
              color: 'var(--text)',
            }}
          >
            Y la paz de Dios, que sobrepuja todo entendimiento, guardará vuestros corazones y vuestros entendimientos en Cristo Jesús.
          </p>
        </div>

        <div className="pt-1 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
          <p
            className="mb-2.5 text-[11px] font-medium uppercase tracking-[0.14em]"
            style={{ color: 'var(--text-muted)' }}
          >
            Interlineado
          </p>
          <div
            className="grid grid-cols-2 rounded-xl p-1"
            style={{ backgroundColor: 'var(--bg-surface)' }}
          >
            {([
              { id: 'editorial', label: 'Reposado' },
              { id: 'compacto', label: 'Compacto' },
            ] as { id: ReadingDensity; label: string }[]).map((opt) => {
              const active = settings.densidad === opt.id
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdateSettings({ densidad: opt.id })}
                  className="rounded-lg py-1.5 text-[12.5px] transition-all"
                  style={{
                    backgroundColor: active ? 'var(--bg-elevated)' : 'transparent',
                    color: active ? 'var(--text)' : 'var(--text-muted)',
                    fontWeight: active ? 600 : 400,
                  }}
                >
                  {opt.label}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Real-paper notes style & tactile paper rustle sound */}
      <div
        className="editorial-card rounded-2xl border p-5 space-y-5"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div>
          <p
            className="mb-2.5 text-[11px] font-medium uppercase tracking-[0.14em]"
            style={{ color: 'var(--text-muted)' }}
          >
            Letra en tus notas de papel
          </p>
          <div
            className="grid grid-cols-2 rounded-xl p-1"
            style={{ backgroundColor: 'var(--bg-surface)' }}
          >
            {([
              { id: 'editorial', label: 'Editorial (Lora)' },
              { id: 'manuscrita', label: 'Manuscrita (Caveat)' },
            ] as { id: NoteFontStyle; label: string }[]).map((opt) => {
              const active = settings.estiloNota === opt.id
              return (
                <button
                  key={opt.id}
                  id={`note-font-${opt.id}`}
                  type="button"
                  onClick={() => onUpdateSettings({ estiloNota: opt.id })}
                  className="rounded-lg py-1.5 text-[12.5px] transition-all"
                  style={{
                    backgroundColor: active ? 'var(--bg-elevated)' : 'transparent',
                    color: active ? 'var(--text)' : 'var(--text-muted)',
                    fontWeight: active ? 600 : 400,
                  }}
                >
                  {opt.label}
                </button>
              )
            })}
          </div>

          <div className="mt-5 px-1">
            <TornPaperNote
              note="Como una nota escrita a mano y pegada suavemente en el margen de tu Biblia."
              tags={[
                {
                  id: 'preview',
                  nombre: settings.temaActivo === 'rosa' ? 'Consuelo' : 'Paz',
                  colorHex: noteColor,
                },
              ]}
              primaryColor={noteColor}
              fontStyle={settings.estiloNota}
              tiltDeg={-0.6}
              staticOpen
            />
          </div>
        </div>

        <div
          className="flex items-center justify-between gap-3 border-t pt-4"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-center gap-2.5">
            {settings.sonidoPapel ? (
              <Volume2 className="h-4 w-4" strokeWidth={1.6} style={{ color: 'var(--accent-warm)' }} />
            ) : (
              <VolumeX className="h-4 w-4" strokeWidth={1.6} style={{ color: 'var(--text-muted)' }} />
            )}
            <div>
              <p className="text-[13px] font-medium" style={{ color: 'var(--text)' }}>
                Sonido sutil de papel
              </p>
              <p className="text-[11.5px]" style={{ color: 'var(--text-muted)' }}>
                Roce suave y háptica al desplegar una nota.
              </p>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.sonidoPapel}
            onClick={() => onUpdateSettings({ sonidoPapel: !settings.sonidoPapel })}
            className="relative h-6 w-11 shrink-0 rounded-full transition-colors"
            style={{
              backgroundColor: settings.sonidoPapel ? 'var(--accent-warm)' : 'var(--border)',
            }}
          >
            <span
              className="absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform"
              style={{
                transform: settings.sonidoPapel ? 'translateX(20px)' : 'translateX(0)',
              }}
            />
          </button>
        </div>
      </div>

      {/* Translation source */}
      <div
        className="editorial-card rounded-2xl border p-5 space-y-3.5"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex items-start gap-3">
          <BookMarked
            className="mt-0.5 h-4 w-4 shrink-0"
            strokeWidth={1.6}
            style={{ color: 'var(--text-muted)' }}
          />
          <div className="min-w-0 flex-1">
            <h2 className="text-[14px] font-medium" style={{ color: 'var(--text)' }}>
              Traducción bíblica activa
            </h2>
            <p className="mt-0.5 text-[12.5px]" style={{ color: 'var(--text-secondary)' }}>
              {activeTranslationName} ({settings.traduccionActiva}) · 66 libros offline.
            </p>
            <p className="mt-2 text-[11.5px] leading-[1.55]" style={{ color: 'var(--text-muted)' }}>
              Se incluye Reina-Valera 1909 por ser de dominio público. Si dispones de un archivo JSON personal de otra edición (ej. RV1960), puedes cargarlo de forma local en este dispositivo.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={() => translationInputRef.current?.click()}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border px-3.5 text-[12.5px] font-medium transition-colors hover:bg-[var(--bg-surface)]"
            style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
          >
            <Upload className="h-3.5 w-3.5" strokeWidth={1.6} />
            Cargar traducción JSON
          </button>
          {settings.traduccionActiva !== 'RV1909' && (
            <button
              type="button"
              onClick={() => onSelectTranslation('RV1909')}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-[12.5px] transition-colors hover:bg-[var(--bg-surface)]"
              style={{ color: 'var(--text-secondary)' }}
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.6} />
              Volver a RV1909
            </button>
          )}
          <input
            ref={translationInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) onImportTranslation(file)
              e.target.value = ''
            }}
          />
        </div>

        {customTranslations.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {customTranslations.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => onSelectTranslation(t.id)}
                className="rounded-full border px-3 py-1 text-[12px]"
                style={{
                  borderColor:
                    settings.traduccionActiva === t.id ? 'var(--accent-warm)' : 'var(--border)',
                  backgroundColor:
                    settings.traduccionActiva === t.id
                      ? 'color-mix(in srgb, var(--accent-warm) 14%, var(--bg-elevated))'
                      : 'var(--bg)',
                  color: 'var(--text)',
                }}
              >
                {t.nombre}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Offline Backup (IndexedDB Export/Import JSON) */}
      <div
        className="editorial-card rounded-2xl border p-5 space-y-3.5"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div>
          <h2 className="text-[14px] font-medium" style={{ color: 'var(--text)' }}>
            Respaldo local (Offline First)
          </h2>
          <p className="mt-0.5 text-[12.5px]" style={{ color: 'var(--text-muted)' }}>
            Tus notas y etiquetas viven en IndexedDB dentro de este navegador. Exporta una copia cuando quieras.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onExportBackup}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border px-3.5 text-[12.5px] font-medium transition-colors hover:bg-[var(--bg-surface)]"
            style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
          >
            <Download className="h-3.5 w-3.5" strokeWidth={1.6} />
            Exportar respaldo JSON
          </button>
          <button
            type="button"
            onClick={() => backupInputRef.current?.click()}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border px-3.5 text-[12.5px] font-medium transition-colors hover:bg-[var(--bg-surface)]"
            style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }}
          >
            <Upload className="h-3.5 w-3.5" strokeWidth={1.6} />
            Importar respaldo
          </button>
          <input
            ref={backupInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) onImportBackup(file)
              e.target.value = ''
            }}
          />
        </div>
      </div>

      {/* PWA status */}
      <div
        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-5 py-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex items-center gap-3">
          <Smartphone
            className="h-4 w-4 shrink-0"
            strokeWidth={1.6}
            style={{ color: 'var(--text-secondary)' }}
          />
          <div>
            <p className="text-[13px] font-medium" style={{ color: 'var(--text)' }}>
              Aplicación Web Progresiva (PWA)
            </p>
            <p className="text-[11.5px]" style={{ color: 'var(--text-muted)' }}>
              {isOfflineReady
                ? 'Lista para funcionar 100% sin conexión.'
                : 'Instalable en iOS, Android y escritorio.'}
            </p>
          </div>
        </div>
        {canInstallPwa && (
          <button
            type="button"
            onClick={onInstallPwa}
            className="rounded-lg px-3.5 py-1.5 text-[12.5px] font-medium"
            style={{ backgroundColor: 'var(--text)', color: 'var(--bg)' }}
          >
            Instalar
          </button>
        )}
      </div>
    </section>
  )
}
