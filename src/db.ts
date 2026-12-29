import Dexie, { type EntityTable } from 'dexie'
import {
  DEFAULT_SETTINGS,
  DEFAULT_TAGS,
  type SavedVerse,
  type StoredTranslation,
  type Tag,
  type UserSettings,
} from './types'

class BibliatronDatabase extends Dexie {
  tags!: EntityTable<Tag, 'id'>
  savedVerses!: EntityTable<SavedVerse, 'id'>
  settings!: EntityTable<UserSettings, 'id'>
  translations!: EntityTable<StoredTranslation, 'id'>

  constructor() {
    super('BibliatronDB')
    this.version(1).stores({
      tags: 'id, nombre',
      savedVerses: 'id, libro, capitulo, [libro+capitulo], fechaCreacion, *tagIds',
      settings: 'id',
      translations: 'id, nombre',
    })
  }
}

export const db = new BibliatronDatabase()

const SEEDED_VERSES: SavedVerse[] = [
  {
    id: 'RV1909-FIL-4-6',
    libro: 'FIL',
    capitulo: 4,
    versiculo: 6,
    referencia: 'Filipenses 4:6',
    texto:
      'Por nada estéis afanosos; sino sean notorias vuestras peticiones delante de Dios en toda oración y ruego, con hacimiento de gracias.',
    nota: 'Cuando la mente se llena de pendientes, detenerme a agradecer cambia la ansiedad por calma real.',
    tagIds: ['paz', 'gratitud'],
    fechaCreacion: '2026-12-28T14:20:00.000Z',
  },
  {
    id: 'RV1909-FIL-4-8',
    libro: 'FIL',
    capitulo: 4,
    versiculo: 8,
    referencia: 'Filipenses 4:8',
    texto:
      'Por lo demás, hermanos, todo lo que es verdadero, todo lo honesto, todo lo justo, todo lo puro, todo lo amable, todo lo que es de buen nombre; si hay virtud alguna, si alguna alabanza, en esto pensad.',
    nota: 'Filtrar lo que dejo habitar en mi mente cada mañana es una forma silenciosa de sabiduría.',
    tagIds: ['sabiduria'],
    fechaCreacion: '2026-12-28T16:15:00.000Z',
  },
  {
    id: 'RV1909-FIL-4-13',
    libro: 'FIL',
    capitulo: 4,
    versiculo: 13,
    referencia: 'Filipenses 4:13',
    texto: 'Todo lo puedo en Cristo que me fortalece.',
    nota: 'No es autosuficiencia: es saber que no cargo el día con mis propias fuerzas.',
    tagIds: ['animo'],
    fechaCreacion: '2026-12-28T15:05:00.000Z',
  },
  {
    id: 'RV1909-PSA-23-1',
    libro: 'PSA',
    capitulo: 23,
    versiculo: 1,
    referencia: 'Salmos 23:1',
    texto: 'Salmo de David. JEHOVÁ es mi pastor; nada me faltará.',
    nota: 'Una promesa para volver al inicio de cada semana sin prisa.',
    tagIds: ['promesas', 'paz'],
    fechaCreacion: '2026-12-27T09:10:00.000Z',
  },
  {
    id: 'RV1909-PSA-34-18',
    libro: 'PSA',
    capitulo: 34,
    versiculo: 18,
    referencia: 'Salmos 34:18',
    texto:
      'Cercano está Jehová á los quebrantados de corazón; y salvará á los contritos de espíritu.',
    nota: 'Para los días suaves y sensibles: nunca hay que esconder el cansancio.',
    tagIds: ['consuelo'],
    fechaCreacion: '2026-12-28T17:40:00.000Z',
  },
]

let initPromise: Promise<void> | null = null

export function ensureDatabaseSeeded(): Promise<void> {
  if (!initPromise) {
    initPromise = (async () => {
      const settingsCount = await db.settings.count()
      if (settingsCount === 0) {
        await db.settings.put(DEFAULT_SETTINGS)
      }
      const tagsCount = await db.tags.count()
      const versesCount = await db.savedVerses.count()
      if (tagsCount === 0 && versesCount === 0) {
        await db.tags.bulkPut(DEFAULT_TAGS)
        await db.savedVerses.bulkPut(SEEDED_VERSES)
      } else if (tagsCount === 0) {
        await db.tags.bulkPut(DEFAULT_TAGS)
      }
    })()
  }
  return initPromise
}

export interface BackupPayload {
  app: 'Bibliatron'
  schemaVersion: 1
  exportedAt: string
  tags: Tag[]
  savedVerses: SavedVerse[]
  settings: UserSettings
}

export async function createBackupPayload(): Promise<BackupPayload> {
  const [tags, savedVerses, settings] = await Promise.all([
    db.tags.toArray(),
    db.savedVerses.toArray(),
    db.settings.get('default'),
  ])
  return {
    app: 'Bibliatron',
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    tags,
    savedVerses,
    settings: settings ?? DEFAULT_SETTINGS,
  }
}

export async function importBackupPayload(raw: unknown): Promise<{
  tagsCount: number
  versesCount: number
}> {
  if (!raw || typeof raw !== 'object') {
    throw new Error('El archivo no contiene un respaldo válido.')
  }
  const obj = raw as Partial<BackupPayload>
  if (!Array.isArray(obj.tags) || !Array.isArray(obj.savedVerses)) {
    throw new Error('El respaldo debe incluir las listas "tags" y "savedVerses".')
  }

  const validTags: Tag[] = obj.tags
    .filter(
      (t): t is Tag =>
        Boolean(t) &&
        typeof t.id === 'string' &&
        typeof t.nombre === 'string' &&
        typeof t.colorHex === 'string',
    )
    .map((t) => ({ id: t.id, nombre: t.nombre.trim(), colorHex: t.colorHex }))

  const validVerses: SavedVerse[] = obj.savedVerses
    .filter(
      (v): v is SavedVerse =>
        Boolean(v) &&
        typeof v.id === 'string' &&
        typeof v.libro === 'string' &&
        typeof v.capitulo === 'number' &&
        typeof v.versiculo === 'number' &&
        typeof v.texto === 'string',
    )
    .map((v) => ({
      id: v.id,
      libro: v.libro,
      capitulo: v.capitulo,
      versiculo: v.versiculo,
      referencia: v.referencia || `${v.libro} ${v.capitulo}:${v.versiculo}`,
      texto: v.texto,
      nota: typeof v.nota === 'string' ? v.nota : undefined,
      tagIds: Array.isArray(v.tagIds) ? v.tagIds.filter((id) => typeof id === 'string') : [],
      fechaCreacion: v.fechaCreacion || new Date().toISOString(),
    }))

  await db.transaction('rw', [db.tags, db.savedVerses, db.settings], async () => {
    await db.tags.clear()
    await db.savedVerses.clear()
    if (validTags.length > 0) await db.tags.bulkPut(validTags)
    if (validVerses.length > 0) await db.savedVerses.bulkPut(validVerses)
    if (obj.settings && typeof obj.settings === 'object') {
      const current = (await db.settings.get('default')) ?? DEFAULT_SETTINGS
      await db.settings.put({
        ...current,
        ...obj.settings,
        id: 'default',
      })
    }
  })

  return { tagsCount: validTags.length, versesCount: validVerses.length }
}

export function slugifyTagId(name: string): string {
  const base = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return base || `etiqueta-${Date.now()}`
}
