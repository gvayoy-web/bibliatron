import { db } from '../db'
import type { BibleBook, BibleData, SearchResult } from '../types'

const CANONICAL_META: {
  id: string
  name: string
  testament: 'AT' | 'NT'
  category: string
  aliases: string[]
}[] = [
  { id: 'GEN', name: 'Génesis', testament: 'AT', category: 'Pentateuco', aliases: ['gn', 'gen', 'genesis'] },
  { id: 'EXO', name: 'Éxodo', testament: 'AT', category: 'Pentateuco', aliases: ['ex', 'exo', 'exodo'] },
  { id: 'LEV', name: 'Levítico', testament: 'AT', category: 'Pentateuco', aliases: ['lv', 'lev', 'levitico'] },
  { id: 'NUM', name: 'Números', testament: 'AT', category: 'Pentateuco', aliases: ['nm', 'num', 'numeros'] },
  { id: 'DEU', name: 'Deuteronomio', testament: 'AT', category: 'Pentateuco', aliases: ['dt', 'deu', 'deut'] },
  { id: 'JOS', name: 'Josué', testament: 'AT', category: 'Históricos', aliases: ['jos', 'josue'] },
  { id: 'JDG', name: 'Jueces', testament: 'AT', category: 'Históricos', aliases: ['jue', 'jdg', 'jueces'] },
  { id: 'RUT', name: 'Rut', testament: 'AT', category: 'Históricos', aliases: ['rt', 'rut'] },
  { id: '1SA', name: '1 Samuel', testament: 'AT', category: 'Históricos', aliases: ['1sa', '1sam', '1 sm'] },
  { id: '2SA', name: '2 Samuel', testament: 'AT', category: 'Históricos', aliases: ['2sa', '2sam', '2 sm'] },
  { id: '1KI', name: '1 Reyes', testament: 'AT', category: 'Históricos', aliases: ['1re', '1rey', '1ki'] },
  { id: '2KI', name: '2 Reyes', testament: 'AT', category: 'Históricos', aliases: ['2re', '2rey', '2ki'] },
  { id: '1CH', name: '1 Crónicas', testament: 'AT', category: 'Históricos', aliases: ['1cr', '1cro', '1ch'] },
  { id: '2CH', name: '2 Crónicas', testament: 'AT', category: 'Históricos', aliases: ['2cr', '2cro', '2ch'] },
  { id: 'EZR', name: 'Esdras', testament: 'AT', category: 'Históricos', aliases: ['esd', 'ezr'] },
  { id: 'NEH', name: 'Nehemías', testament: 'AT', category: 'Históricos', aliases: ['neh', 'ne'] },
  { id: 'EST', name: 'Ester', testament: 'AT', category: 'Históricos', aliases: ['est', 'et'] },
  { id: 'JOB', name: 'Job', testament: 'AT', category: 'Poéticos', aliases: ['job', 'jb'] },
  { id: 'PSA', name: 'Salmos', testament: 'AT', category: 'Poéticos', aliases: ['sal', 'salmo', 'psa', 'ps'] },
  { id: 'PRO', name: 'Proverbios', testament: 'AT', category: 'Poéticos', aliases: ['pr', 'prov', 'pro'] },
  { id: 'ECC', name: 'Eclesiastés', testament: 'AT', category: 'Poéticos', aliases: ['ec', 'ecl', 'ecles'] },
  { id: 'SNG', name: 'Cantares', testament: 'AT', category: 'Poéticos', aliases: ['cnt', 'cant', 'sng'] },
  { id: 'ISA', name: 'Isaías', testament: 'AT', category: 'Profetas Mayores', aliases: ['is', 'isa', 'isaias'] },
  { id: 'JER', name: 'Jeremías', testament: 'AT', category: 'Profetas Mayores', aliases: ['jr', 'jer', 'jeremias'] },
  { id: 'LAM', name: 'Lamentaciones', testament: 'AT', category: 'Profetas Mayores', aliases: ['lm', 'lam'] },
  { id: 'EZK', name: 'Ezequiel', testament: 'AT', category: 'Profetas Mayores', aliases: ['ez', 'eze', 'ezk'] },
  { id: 'DAN', name: 'Daniel', testament: 'AT', category: 'Profetas Mayores', aliases: ['dn', 'dan'] },
  { id: 'HOS', name: 'Oseas', testament: 'AT', category: 'Profetas Menores', aliases: ['os', 'ose', 'hos'] },
  { id: 'JOL', name: 'Joel', testament: 'AT', category: 'Profetas Menores', aliases: ['jl', 'joe', 'jol'] },
  { id: 'AMO', name: 'Amós', testament: 'AT', category: 'Profetas Menores', aliases: ['am', 'amo', 'amos'] },
  { id: 'OBA', name: 'Abdías', testament: 'AT', category: 'Profetas Menores', aliases: ['abd', 'ob', 'oba'] },
  { id: 'JON', name: 'Jonás', testament: 'AT', category: 'Profetas Menores', aliases: ['jon', 'jonas'] },
  { id: 'MIC', name: 'Miqueas', testament: 'AT', category: 'Profetas Menores', aliases: ['miq', 'mi', 'mic'] },
  { id: 'NAM', name: 'Nahúm', testament: 'AT', category: 'Profetas Menores', aliases: ['nah', 'nam', 'na'] },
  { id: 'HAB', name: 'Habacuc', testament: 'AT', category: 'Profetas Menores', aliases: ['hab', 'hb'] },
  { id: 'ZEP', name: 'Sofonías', testament: 'AT', category: 'Profetas Menores', aliases: ['sof', 'zep'] },
  { id: 'HAG', name: 'Hageo', testament: 'AT', category: 'Profetas Menores', aliases: ['hag', 'hg'] },
  { id: 'ZEC', name: 'Zacarías', testament: 'AT', category: 'Profetas Menores', aliases: ['zac', 'zec'] },
  { id: 'MAL', name: 'Malaquías', testament: 'AT', category: 'Profetas Menores', aliases: ['mal', 'ml'] },
  { id: 'MAT', name: 'Mateo', testament: 'NT', category: 'Evangelios', aliases: ['mt', 'mat', 'mateo'] },
  { id: 'MRK', name: 'Marcos', testament: 'NT', category: 'Evangelios', aliases: ['mr', 'mc', 'mar', 'mrk'] },
  { id: 'LUK', name: 'Lucas', testament: 'NT', category: 'Evangelios', aliases: ['lc', 'lu', 'luc', 'luk'] },
  { id: 'JHN', name: 'Juan', testament: 'NT', category: 'Evangelios', aliases: ['jn', 'jhn', 'juan'] },
  { id: 'ACT', name: 'Hechos', testament: 'NT', category: 'Historia', aliases: ['hch', 'hech', 'act'] },
  { id: 'ROM', name: 'Romanos', testament: 'NT', category: 'Epístolas Paulinas', aliases: ['ro', 'rm', 'rom'] },
  { id: '1CO', name: '1 Corintios', testament: 'NT', category: 'Epístolas Paulinas', aliases: ['1co', '1cor'] },
  { id: '2CO', name: '2 Corintios', testament: 'NT', category: 'Epístolas Paulinas', aliases: ['2co', '2cor'] },
  { id: 'GAL', name: 'Gálatas', testament: 'NT', category: 'Epístolas Paulinas', aliases: ['ga', 'gal'] },
  { id: 'EPH', name: 'Efesios', testament: 'NT', category: 'Epístolas Paulinas', aliases: ['ef', 'efe', 'eph'] },
  { id: 'FIL', name: 'Filipenses', testament: 'NT', category: 'Epístolas Paulinas', aliases: ['flp', 'fil', 'php'] },
  { id: 'COL', name: 'Colosenses', testament: 'NT', category: 'Epístolas Paulinas', aliases: ['col', 'cl'] },
  { id: '1TH', name: '1 Tesalonicenses', testament: 'NT', category: 'Epístolas Paulinas', aliases: ['1ts', '1tes', '1th'] },
  { id: '2TH', name: '2 Tesalonicenses', testament: 'NT', category: 'Epístolas Paulinas', aliases: ['2ts', '2tes', '2th'] },
  { id: '1TI', name: '1 Timoteo', testament: 'NT', category: 'Epístolas Paulinas', aliases: ['1ti', '1tim'] },
  { id: '2TI', name: '2 Timoteo', testament: 'NT', category: 'Epístolas Paulinas', aliases: ['2ti', '2tim'] },
  { id: 'TIT', name: 'Tito', testament: 'NT', category: 'Epístolas Paulinas', aliases: ['tit', 'ti'] },
  { id: 'PHM', name: 'Filemón', testament: 'NT', category: 'Epístolas Paulinas', aliases: ['flm', 'phm'] },
  { id: 'HEB', name: 'Hebreos', testament: 'NT', category: 'Epístolas Generales', aliases: ['he', 'heb'] },
  { id: 'JAS', name: 'Santiago', testament: 'NT', category: 'Epístolas Generales', aliases: ['stg', 'stgo', 'jas'] },
  { id: '1PE', name: '1 Pedro', testament: 'NT', category: 'Epístolas Generales', aliases: ['1pe', '1p', '1ped'] },
  { id: '2PE', name: '2 Pedro', testament: 'NT', category: 'Epístolas Generales', aliases: ['2pe', '2p', '2ped'] },
  { id: '1JN', name: '1 Juan', testament: 'NT', category: 'Epístolas Generales', aliases: ['1jn', '1ju'] },
  { id: '2JN', name: '2 Juan', testament: 'NT', category: 'Epístolas Generales', aliases: ['2jn', '2ju'] },
  { id: '3JN', name: '3 Juan', testament: 'NT', category: 'Epístolas Generales', aliases: ['3jn', '3ju'] },
  { id: 'JUD', name: 'Judas', testament: 'NT', category: 'Epístolas Generales', aliases: ['jud', 'jd'] },
  { id: 'REV', name: 'Apocalipsis', testament: 'NT', category: 'Profecía', aliases: ['ap', 'apo', 'apoc', 'rev'] },
]

export function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

let cachedRV1909: BibleData | null = null

export async function loadBibleData(versionId: string): Promise<BibleData> {
  if (versionId && versionId !== 'RV1909') {
    const stored = await db.translations.get(versionId)
    if (stored?.data) return stored.data
  }
  if (cachedRV1909) return cachedRV1909
  const res = await fetch('/data/rv1909.json')
  if (!res.ok) {
    throw new Error('No se pudo cargar el texto bíblico offline.')
  }
  const data = (await res.json()) as BibleData
  cachedRV1909 = data
  return data
}

export function getBookById(bible: BibleData, bookId: string): BibleBook {
  return bible.books.find((b) => b.id === bookId) ?? bible.books[0]
}

export function buildVerseId(version: string, bookId: string, chapter: number, verse: number): string {
  return `${version}-${bookId}-${chapter}-${verse}`
}

export function formatReference(bookName: string, chapter: number, verse: number): string {
  return `${bookName} ${chapter}:${verse}`
}

export function formatVerseForCopy(
  text: string,
  reference: string,
  version: string,
  note?: string,
): string {
  const base = `"${text}"\n— ${reference} (${version})`
  if (note && note.trim()) {
    return `${base}\n\nNota: ${note.trim()}`
  }
  return base
}

/**
 * Parses direct scripture references such as "Fil 4:6", "Filipenses 4", "Sal 23:1", "Jn 3 16".
 */
export function parseReferenceQuery(
  query: string,
  bible: BibleData,
): { book: BibleBook; chapter: number; verse?: number } | null {
  const cleaned = normalizeText(query).replace(/\s+/g, ' ')
  const match = cleaned.match(/^([1-3]?\s*[a-z]+)\s+(\d+)(?:\s*[:.,]\s*(\d+)|\s+(\d+))?$/)
  if (!match) return null

  const bookToken = match[1].replace(/\s+/g, '')
  const chapter = Number(match[2])
  const verse = match[3] ? Number(match[3]) : match[4] ? Number(match[4]) : undefined

  if (!Number.isFinite(chapter) || chapter < 1) return null

  const meta = CANONICAL_META.find((m) => {
    const normName = normalizeText(m.name).replace(/\s+/g, '')
    const normId = m.id.toLowerCase()
    return (
      normId === bookToken ||
      normName === bookToken ||
      normName.startsWith(bookToken) ||
      m.aliases.some((a) => a.replace(/\s+/g, '') === bookToken)
    )
  })
  if (!meta) return null

  const book = bible.books.find((b) => b.id === meta.id)
  if (!book || chapter > book.chapters.length) return null
  if (verse !== undefined && (verse < 1 || verse > book.chapters[chapter - 1].length)) {
    return { book, chapter }
  }
  return { book, chapter, verse }
}

export function searchBible(
  bible: BibleData,
  query: string,
  limit = 60,
): SearchResult[] {
  const norm = normalizeText(query)
  if (norm.length < 2) return []

  const results: SearchResult[] = []
  const words = norm.split(/\s+/).filter(Boolean)

  for (const book of bible.books) {
    for (let ci = 0; ci < book.chapters.length; ci++) {
      const verses = book.chapters[ci]
      for (let vi = 0; vi < verses.length; vi++) {
        const text = verses[vi]
        const normVerse = normalizeText(text)
        const matches =
          words.length === 1
            ? normVerse.includes(norm)
            : normVerse.includes(norm) || words.every((w) => normVerse.includes(w))
        if (matches) {
          results.push({
            libroId: book.id,
            libroNombre: book.name,
            capitulo: ci + 1,
            versiculo: vi + 1,
            texto: text,
          })
          if (results.length >= limit) return results
        }
      }
    }
  }
  return results
}

/**
 * Normalizes a user-imported Bible JSON file (supporting Bibliatron format,
 * scrollmapper format, and thiagobodruk format) into BibleData.
 */
export function normalizeImportedBibleJson(
  raw: unknown,
  fallbackName = 'Traducción Personal',
): BibleData {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Formato JSON no válido.')
  }

  // Case 1: Array of books (thiagobodruk format: [{ abbrev, name, chapters: string[][] }])
  if (Array.isArray(raw) && raw.length >= 66) {
    const books: BibleBook[] = raw.slice(0, 66).map((b, idx) => {
      const meta = CANONICAL_META[idx]
      const chapters = (b as { chapters?: string[][] }).chapters
      if (!Array.isArray(chapters)) {
        throw new Error(`El libro ${meta.name} no tiene capítulos válidos.`)
      }
      return {
        id: meta.id,
        name: meta.name,
        testament: meta.testament,
        category: meta.category,
        chapters: chapters.map((ch) => (Array.isArray(ch) ? ch.map((v) => String(v).trim()) : [])),
      }
    })
    return {
      version: fallbackName.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8) || 'CUSTOM',
      nombre: fallbackName,
      dominio: 'Archivo personal importado localmente',
      books,
    }
  }

  const obj = raw as Record<string, unknown>
  if (!Array.isArray(obj.books) || obj.books.length === 0) {
    throw new Error('El archivo JSON debe contener una lista "books" con los libros bíblicos.')
  }

  const books: BibleBook[] = obj.books.map((b, idx) => {
    const bookObj = b as Record<string, unknown>
    const meta = CANONICAL_META[idx] ?? {
      id: typeof bookObj.id === 'string' ? bookObj.id : `B${idx + 1}`,
      name: typeof bookObj.name === 'string' ? bookObj.name : `Libro ${idx + 1}`,
      testament: idx < 39 ? ('AT' as const) : ('NT' as const),
      category: 'General',
    }
    const rawChapters = bookObj.chapters
    if (!Array.isArray(rawChapters)) {
      throw new Error(`El libro ${meta.name} no tiene capítulos válidos.`)
    }
    const chapters: string[][] = rawChapters.map((ch) => {
      if (Array.isArray(ch)) {
        return ch.map((v) =>
          typeof v === 'string' ? v.trim() : String((v as { text?: string })?.text ?? '').trim(),
        )
      }
      if (ch && typeof ch === 'object' && Array.isArray((ch as { verses?: unknown[] }).verses)) {
        return (ch as { verses: { text?: string }[] }).verses.map((v) =>
          String(v?.text ?? '').trim(),
        )
      }
      return []
    })
    return {
      id: meta.id,
      name: meta.name,
      testament: meta.testament,
      category: meta.category,
      chapters,
    }
  })

  const detectedVersion =
    typeof obj.version === 'string' && obj.version.trim()
      ? obj.version.trim().toUpperCase().slice(0, 10)
      : fallbackName.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8) || 'CUSTOM'

  const detectedName =
    typeof obj.nombre === 'string' && obj.nombre.trim()
      ? obj.nombre.trim()
      : typeof obj.translation === 'string' && obj.translation.trim()
        ? obj.translation.trim()
        : fallbackName

  return {
    version: detectedVersion,
    nombre: detectedName,
    dominio: typeof obj.dominio === 'string' ? obj.dominio : 'Archivo personal importado localmente',
    books,
  }
}

export function getBookNeighbors(
  bible: BibleData,
  bookId: string,
  chapter: number,
): {
  prev: { bookId: string; bookName: string; chapter: number } | null
  next: { bookId: string; bookName: string; chapter: number } | null
} {
  const idx = bible.books.findIndex((b) => b.id === bookId)
  if (idx === -1) return { prev: null, next: null }
  const book = bible.books[idx]

  let prev: { bookId: string; bookName: string; chapter: number } | null = null
  if (chapter > 1) {
    prev = { bookId: book.id, bookName: book.name, chapter: chapter - 1 }
  } else if (idx > 0) {
    const prevBook = bible.books[idx - 1]
    prev = {
      bookId: prevBook.id,
      bookName: prevBook.name,
      chapter: prevBook.chapters.length,
    }
  }

  let next: { bookId: string; bookName: string; chapter: number } | null = null
  if (chapter < book.chapters.length) {
    next = { bookId: book.id, bookName: book.name, chapter: chapter + 1 }
  } else if (idx < bible.books.length - 1) {
    const nextBook = bible.books[idx + 1]
    next = { bookId: nextBook.id, bookName: nextBook.name, chapter: 1 }
  }

  return { prev, next }
}
