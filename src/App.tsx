import { useLiveQuery } from 'dexie-react-hooks'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { registerSW } from 'virtual:pwa-register'
import { BookChapterModal } from './components/BookChapterModal'
import { BottomNav } from './components/BottomNav'
import { FavoritesView } from './components/FavoritesView'
import { MoodModal } from './components/MoodModal'
import { ReaderView } from './components/ReaderView'
import { SearchModal } from './components/SearchModal'
import { TagsView } from './components/TagsView'
import { ThemesView } from './components/ThemesView'
import { TopBar } from './components/TopBar'
import { VerseEditorDrawer } from './components/VerseEditorDrawer'
import {
  createBackupPayload,
  db,
  ensureDatabaseSeeded,
  importBackupPayload,
  slugifyTagId,
} from './db'
import {
  buildVerseId,
  formatReference,
  formatVerseForCopy,
  getBookById,
  getBookNeighbors,
  loadBibleData,
  normalizeImportedBibleJson,
} from './lib/bible'
import { playPaperRustle } from './lib/paperSound'
import {
  DEFAULT_SETTINGS,
  type BibleData,
  type NavTab,
  type SavedVerse,
  type Tag,
  type ThemeId,
  type UserSettings,
} from './types'

const THEME_META_COLOR: Record<ThemeId, string> = {
  papel: '#FAF8F5',
  sepia: '#F4ECD8',
  rosa: '#FDF4F6',
  noche: '#181816',
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export default function App() {
  const [ready, setReady] = useState(false)
  const [bible, setBible] = useState<BibleData | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)

  const [activeTab, setActiveTab] = useState<NavTab>('leer')
  const [selectorOpen, setSelectorOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [moodOpen, setMoodOpen] = useState(false)

  const [expandedVerses, setExpandedVerses] = useState<Set<number>>(new Set())
  const [highlightedVerse, setHighlightedVerse] = useState<number | null>(null)

  const [editingVerse, setEditingVerse] = useState<{
    bookId: string
    bookName: string
    chapter: number
    verse: number
    text: string
    existing: SavedVerse | null
  } | null>(null)

  const [toast, setToast] = useState<string | null>(null)
  const toastTimerRef = useRef<number | null>(null)

  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [isOfflineReady, setIsOfflineReady] = useState(false)
  const [readingProgress, setReadingProgress] = useState(0)

  // Live IndexedDB queries
  const storedSettings = useLiveQuery(() => db.settings.get('default'), [])
  const tags = useLiveQuery(() => db.tags.toArray(), []) ?? []
  const savedVerses = useLiveQuery(() => db.savedVerses.toArray(), []) ?? []
  const customTranslations = useLiveQuery(() => db.translations.toArray(), []) ?? []

  const settings: UserSettings = { ...DEFAULT_SETTINGS, ...storedSettings }

  // Live reading progress hairline in TopBar
  useEffect(() => {
    const updateProgress = () => {
      const scrollTop = window.scrollY
      const docHeight = document.documentElement.scrollHeight - window.innerHeight
      setReadingProgress(docHeight > 20 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0)
    }
    updateProgress()
    window.addEventListener('scroll', updateProgress, { passive: true })
    window.addEventListener('resize', updateProgress, { passive: true })
    return () => {
      window.removeEventListener('scroll', updateProgress)
      window.removeEventListener('resize', updateProgress)
    }
  }, [activeTab, settings.ultimoLibro, settings.ultimoCapitulo, expandedVerses.size])

  const showToast = useCallback((msg: string) => {
    setToast(msg)
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2400)
  }, [])

  // Register Service Worker for offline PWA
  useEffect(() => {
    if ('serviceWorker' in navigator && import.meta.env.PROD) {
      registerSW({
        immediate: true,
        onOfflineReady() {
          setIsOfflineReady(true)
        },
      })
    }
    const onBeforeInstall = (e: Event) => {
      e.preventDefault()
      setInstallPrompt(e as BeforeInstallPromptEvent)
    }
    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall)
  }, [])

  // Seed IndexedDB once
  useEffect(() => {
    ensureDatabaseSeeded()
      .then(() => setReady(true))
      .catch((err) => {
        console.error(err)
        setLoadError('No se pudo inicializar el almacenamiento local.')
      })
  }, [])

  // Load active Bible translation JSON
  useEffect(() => {
    if (!ready) return
    let cancelled = false
    setLoadError(null)
    loadBibleData(settings.traduccionActiva)
      .then((data) => {
        if (!cancelled) setBible(data)
      })
      .catch((err) => {
        if (!cancelled) {
          console.error(err)
          setLoadError('No se pudo cargar el texto bíblico offline.')
        }
      })
    return () => {
      cancelled = true
    }
  }, [ready, settings.traduccionActiva])

  // Apply dynamic theme to root element and browser chrome theme-color
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.temaActivo)
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) {
      meta.setAttribute('content', THEME_META_COLOR[settings.temaActivo])
    }
  }, [settings.temaActivo])

  // Update settings helper
  const updateSettings = useCallback(async (patch: Partial<UserSettings>) => {
    const current = (await db.settings.get('default')) ?? DEFAULT_SETTINGS
    await db.settings.put({ ...current, ...patch, id: 'default' })
  }, [])

  // Lookup maps
  const tagsById = useMemo(() => {
    const map = new Map<string, Tag>()
    for (const t of tags) map.set(t.id, t)
    return map
  }, [tags])

  const currentBook = useMemo(
    () => (bible ? getBookById(bible, settings.ultimoLibro) : null),
    [bible, settings.ultimoLibro],
  )

  const currentChapter = useMemo(() => {
    if (!currentBook) return 1
    return Math.min(Math.max(1, settings.ultimoCapitulo), currentBook.chapters.length)
  }, [currentBook, settings.ultimoCapitulo])

  const savedVersesByNumber = useMemo(() => {
    const map = new Map<number, SavedVerse>()
    if (!currentBook) return map
    for (const v of savedVerses) {
      if (v.libro === currentBook.id && v.capitulo === currentChapter) {
        map.set(v.versiculo, v)
      }
    }
    return map
  }, [savedVerses, currentBook, currentChapter])

  const neighbors = useMemo(() => {
    if (!bible || !currentBook) return { prev: null, next: null }
    return getBookNeighbors(bible, currentBook.id, currentChapter)
  }, [bible, currentBook, currentChapter])

  const isBookmarkedChapter =
    Boolean(currentBook) &&
    settings.marcadorLibro === currentBook?.id &&
    settings.marcadorCapitulo === currentChapter

  // Navigation
  const handleNavigate = useCallback(
    (bookId: string, chapter: number, verse?: number) => {
      updateSettings({ ultimoLibro: bookId, ultimoCapitulo: chapter })
      setExpandedVerses(new Set())
      setActiveTab('leer')
      if (verse) {
        setHighlightedVerse(verse)
        window.setTimeout(() => setHighlightedVerse(null), 2600)
      } else {
        setHighlightedVerse(null)
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    },
    [updateSettings],
  )

  // Global keyboard shortcuts (Ctrl/Cmd+K for search, arrows for chapters)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const inInput =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen(true)
        return
      }
      if (inInput || selectorOpen || searchOpen || editingVerse || activeTab !== 'leer') {
        return
      }
      if (e.key === 'ArrowLeft' && neighbors.prev) {
        handleNavigate(neighbors.prev.bookId, neighbors.prev.chapter)
      } else if (e.key === 'ArrowRight' && neighbors.next) {
        handleNavigate(neighbors.next.bookId, neighbors.next.chapter)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [activeTab, editingVerse, handleNavigate, neighbors, searchOpen, selectorOpen])

  // Copy helper
  const copyToClipboard = useCallback(
    async (text: string) => {
      try {
        await navigator.clipboard.writeText(text)
        showToast('Copiado al portapapeles')
      } catch {
        const ta = document.createElement('textarea')
        ta.value = text
        document.body.appendChild(ta)
        ta.select()
        document.execCommand('copy')
        document.body.removeChild(ta)
        showToast('Copiado al portapapeles')
      }
    },
    [showToast],
  )

  // Toggle torn-paper note expansion with optional soft paper rustle & haptic feedback
  const handleToggleExpandVerse = useCallback(
    (verseNum: number) => {
      setExpandedVerses((prev) => {
        const next = new Set(prev)
        const opening = !next.has(verseNum)
        if (opening) next.add(verseNum)
        else next.delete(verseNum)
        if (settings.sonidoPapel) {
          playPaperRustle(opening)
        }
        return next
      })
    },
    [settings.sonidoPapel],
  )

  // Bookmark button
  const handleToggleBookmark = useCallback(() => {
    if (!currentBook) return
    if (isBookmarkedChapter) {
      updateSettings({ marcadorLibro: undefined, marcadorCapitulo: undefined })
      showToast('Marcador eliminado')
    } else {
      updateSettings({
        marcadorLibro: currentBook.id,
        marcadorCapitulo: currentChapter,
      })
      showToast(`Marcador en ${currentBook.name} ${currentChapter}`)
    }
  }, [currentBook, currentChapter, isBookmarkedChapter, showToast, updateSettings])

  // Save/update verse note & tags
  const handleSaveVerse = useCallback(
    async (note: string, tagIds: string[]) => {
      if (!editingVerse || !bible) return
      const existing = editingVerse.existing
      const id =
        existing?.id ??
        buildVerseId(
          bible.version,
          editingVerse.bookId,
          editingVerse.chapter,
          editingVerse.verse,
        )
      const record: SavedVerse = {
        id,
        libro: editingVerse.bookId,
        capitulo: editingVerse.chapter,
        versiculo: editingVerse.verse,
        referencia: formatReference(
          editingVerse.bookName,
          editingVerse.chapter,
          editingVerse.verse,
        ),
        texto: editingVerse.text,
        nota: note.trim() ? note.trim() : undefined,
        tagIds,
        fechaCreacion: existing?.fechaCreacion ?? new Date().toISOString(),
      }
      await db.savedVerses.put(record)
      setExpandedVerses((prev) => {
        const next = new Set(prev)
        if (record.nota) next.add(editingVerse.verse)
        return next
      })
      setEditingVerse(null)
      showToast(existing ? 'Nota actualizada' : 'Guardado en Favoritos')
    },
    [bible, editingVerse, showToast],
  )

  const handleDeleteVerse = useCallback(
    async (id: string) => {
      await db.savedVerses.delete(id)
      if (editingVerse?.existing?.id === id) {
        setEditingVerse(null)
      }
      showToast('Versículo eliminado de favoritos')
    },
    [editingVerse, showToast],
  )

  // Tags CRUD
  const handleCreateTag = useCallback(
    async (nombre: string, colorHex: string) => {
      let id = slugifyTagId(nombre)
      const existing = await db.tags.get(id)
      if (existing) id = `${id}-${Date.now().toString(36)}`
      await db.tags.put({ id, nombre, colorHex })
      showToast(`Etiqueta “${nombre}” creada`)
    },
    [showToast],
  )

  const handleUpdateTag = useCallback(
    async (tag: Tag) => {
      await db.tags.put(tag)
      showToast('Etiqueta actualizada')
    },
    [showToast],
  )

  const handleDeleteTag = useCallback(
    async (id: string) => {
      await db.transaction('rw', [db.tags, db.savedVerses], async () => {
        await db.tags.delete(id)
        const linked = await db.savedVerses.where('tagIds').equals(id).toArray()
        for (const v of linked) {
          await db.savedVerses.put({
            ...v,
            tagIds: v.tagIds.filter((tid) => tid !== id),
          })
        }
      })
      showToast('Etiqueta eliminada')
    },
    [showToast],
  )

  // Backup Export / Import
  const handleExportBackup = useCallback(async () => {
    const payload = await createBackupPayload()
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    const dateStr = new Date().toISOString().slice(0, 10)
    a.href = url
    a.download = `bibliatron-respaldo-${dateStr}.json`
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
    showToast('Respaldo JSON exportado')
  }, [showToast])

  const handleImportBackup = useCallback(
    async (file: File) => {
      try {
        const text = await file.text()
        const json = JSON.parse(text)
        const { tagsCount, versesCount } = await importBackupPayload(json)
        showToast(`Importados ${versesCount} versículos y ${tagsCount} etiquetas`)
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Error al importar respaldo')
      }
    },
    [showToast],
  )

  // Personal Translation JSON import (e.g., licensed RV1960 JSON)
  const handleImportTranslation = useCallback(
    async (file: File) => {
      try {
        const text = await file.text()
        const json = JSON.parse(text)
        const fallback = file.name.replace(/\.json$/i, '')
        const normalized = normalizeImportedBibleJson(json, fallback)
        await db.translations.put({
          id: normalized.version,
          nombre: normalized.nombre,
          dominio: normalized.dominio,
          importedAt: new Date().toISOString(),
          data: normalized,
        })
        await updateSettings({ traduccionActiva: normalized.version })
        showToast(`Traducción “${normalized.nombre}” cargada localmente`)
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'No se pudo leer el archivo JSON')
      }
    },
    [showToast, updateSettings],
  )

  const handleInstallPwa = useCallback(async () => {
    if (!installPrompt) return
    await installPrompt.prompt()
    await installPrompt.userChoice
    setInstallPrompt(null)
  }, [installPrompt])

  // Loading / Error states
  if (loadError) {
    return (
      <div className="paper-canvas flex min-h-screen items-center justify-center p-6 text-center">
        <div className="max-w-sm">
          <h1 className="font-scripture text-[24px]">Bibliatron</h1>
          <p className="mt-2 text-[14px]" style={{ color: 'var(--text-secondary)' }}>
            {loadError}
          </p>
        </div>
      </div>
    )
  }

  if (!bible || !currentBook) {
    return (
      <div className="paper-canvas flex min-h-screen items-center justify-center p-6">
        <div className="text-center">
          <p
            className="font-scripture text-[24px] tracking-[-0.02em]"
            style={{ color: 'var(--text)' }}
          >
            Bibliatron
          </p>
          <p
            className="mt-2 text-[12px] uppercase tracking-[0.18em]"
            style={{ color: 'var(--text-muted)' }}
          >
            Abriendo Escrituras…
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="paper-canvas relative min-h-screen">
      <div className="relative z-10 flex min-h-screen flex-col">
        <TopBar
          versionBadge={bible.version}
          currentBookName={currentBook.name}
          currentChapter={currentChapter}
          isBookmarkedChapter={isBookmarkedChapter}
          readingProgress={readingProgress}
          showProgress={activeTab === 'leer'}
          onOpenSelector={() => setSelectorOpen(true)}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenMood={() => setMoodOpen(true)}
          onToggleBookmark={handleToggleBookmark}
          onLogoClick={() => setActiveTab('leer')}
        />

        <main className="flex-1">
          {activeTab === 'leer' && (
            <ReaderView
              book={currentBook}
              chapter={currentChapter}
              versionBadge={bible.version}
              userName={settings.nombreUsuario}
              fontSize={settings.tamanoFuente}
              density={settings.densidad}
              noteFontStyle={settings.estiloNota}
              savedVersesByNumber={savedVersesByNumber}
              tagsById={tagsById}
              expandedVerses={expandedVerses}
              highlightedVerse={highlightedVerse}
              prevTarget={neighbors.prev}
              nextTarget={neighbors.next}
              onToggleExpandVerse={handleToggleExpandVerse}
              onSelectVerseToEdit={(verseNum, text) =>
                setEditingVerse({
                  bookId: currentBook.id,
                  bookName: currentBook.name,
                  chapter: currentChapter,
                  verse: verseNum,
                  text,
                  existing: savedVersesByNumber.get(verseNum) ?? null,
                })
              }
              onCopyVerse={(verseNum, text, note) =>
                copyToClipboard(
                  formatVerseForCopy(
                    text,
                    formatReference(currentBook.name, currentChapter, verseNum),
                    bible.version,
                    note,
                  ),
                )
              }
              onNavigate={handleNavigate}
              onOpenMood={() => setMoodOpen(true)}
            />
          )}

          {activeTab === 'favoritos' && (
            <FavoritesView
              savedVerses={savedVerses}
              tags={tags}
              tagsById={tagsById}
              noteFontStyle={settings.estiloNota}
              onJumpToVerse={(bookId, chapter, verse) =>
                handleNavigate(bookId, chapter, verse)
              }
              onEditVerse={(verse) => {
                const bookObj = getBookById(bible, verse.libro)
                setEditingVerse({
                  bookId: verse.libro,
                  bookName: bookObj.name,
                  chapter: verse.capitulo,
                  verse: verse.versiculo,
                  text: verse.texto,
                  existing: verse,
                })
              }}
              onDeleteVerse={handleDeleteVerse}
              onCopyVerse={(verse) =>
                copyToClipboard(
                  formatVerseForCopy(
                    verse.texto,
                    verse.referencia,
                    bible.version,
                    verse.nota,
                  ),
                )
              }
            />
          )}

          {activeTab === 'etiquetas' && (
            <TagsView
              tags={tags}
              savedVerses={savedVerses}
              noteFontStyle={settings.estiloNota}
              onCreateTag={handleCreateTag}
              onUpdateTag={handleUpdateTag}
              onDeleteTag={handleDeleteTag}
            />
          )}

          {activeTab === 'temas' && (
            <ThemesView
              settings={settings}
              activeTranslationName={bible.nombre}
              customTranslations={customTranslations}
              canInstallPwa={Boolean(installPrompt)}
              isOfflineReady={isOfflineReady}
              onUpdateSettings={updateSettings}
              onExportBackup={handleExportBackup}
              onImportBackup={handleImportBackup}
              onImportTranslation={handleImportTranslation}
              onSelectTranslation={(versionId) => {
                updateSettings({ traduccionActiva: versionId })
                showToast(`Traducción cambiada a ${versionId}`)
              }}
              onInstallPwa={handleInstallPwa}
            />
          )}
        </main>

        <BottomNav
          activeTab={activeTab}
          favoritesCount={savedVerses.length}
          onSelect={(tab) => {
            setActiveTab(tab)
            window.scrollTo({ top: 0, behavior: 'auto' })
          }}
        />
      </div>

      {/* Modals & Drawers */}
      <BookChapterModal
        isOpen={selectorOpen}
        bible={bible}
        currentBookId={currentBook.id}
        currentChapter={currentChapter}
        onSelect={(bookId, chapter) => handleNavigate(bookId, chapter)}
        onClose={() => setSelectorOpen(false)}
      />

      <SearchModal
        isOpen={searchOpen}
        bible={bible}
        onJump={(bookId, chapter, verse) => handleNavigate(bookId, chapter, verse)}
        onClose={() => setSearchOpen(false)}
      />

      <MoodModal
        isOpen={moodOpen}
        bible={bible}
        noteFontStyle={settings.estiloNota}
        onJump={(bookId, chapter, verse) => handleNavigate(bookId, chapter, verse)}
        onClose={() => setMoodOpen(false)}
      />

      <VerseEditorDrawer
        isOpen={Boolean(editingVerse)}
        reference={
          editingVerse
            ? formatReference(
                editingVerse.bookName,
                editingVerse.chapter,
                editingVerse.verse,
              )
            : ''
        }
        verseText={editingVerse?.text ?? ''}
        versionBadge={bible.version}
        existing={editingVerse?.existing ?? null}
        tags={tags}
        onClose={() => setEditingVerse(null)}
        onSave={handleSaveVerse}
        onDelete={() => {
          if (editingVerse?.existing) {
            handleDeleteVerse(editingVerse.existing.id)
          }
        }}
        onCopy={(note) => {
          if (!editingVerse) return
          copyToClipboard(
            formatVerseForCopy(
              editingVerse.text,
              formatReference(
                editingVerse.bookName,
                editingVerse.chapter,
                editingVerse.verse,
              ),
              bible.version,
              note,
            ),
          )
        }}
      />

      {/* Minimal Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-full border px-4 py-2 text-[12.5px] font-medium shadow-sm backdrop-blur-md transition-all"
          style={{
            backgroundColor: 'var(--text)',
            borderColor: 'var(--border)',
            color: 'var(--bg)',
          }}
        >
          {toast}
        </div>
      )}
    </div>
  )
}
