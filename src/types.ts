export type ThemeId = 'papel' | 'sepia' | 'rosa' | 'noche'
export type NavTab = 'leer' | 'favoritos' | 'etiquetas' | 'temas'
export type ReadingDensity = 'editorial' | 'compacto'
export type NoteFontStyle = 'editorial' | 'manuscrita'

export interface Tag {
  id: string
  nombre: string
  colorHex: string
}

export interface SavedVerse {
  id: string // e.g., "RV1909-FIL-4-6"
  libro: string // Canonical code e.g., "FIL"
  capitulo: number
  versiculo: number
  referencia: string // e.g., "Filipenses 4:6"
  texto: string
  nota?: string
  tagIds: string[]
  fechaCreacion: string // ISO-8601
}

export interface UserSettings {
  id: 'default'
  nombreUsuario: string
  temaActivo: ThemeId
  tamanoFuente: number // 14 - 26 px
  densidad: ReadingDensity
  estiloNota: NoteFontStyle
  sonidoPapel: boolean
  ultimoLibro: string // e.g., "FIL"
  ultimoCapitulo: number // e.g., 4
  marcadorLibro?: string
  marcadorCapitulo?: number
  traduccionActiva: string // 'RV1909' or custom version id
}

export interface BibleBook {
  id: string
  name: string
  testament: 'AT' | 'NT'
  category: string
  chapters: string[][]
}

export interface BibleData {
  version: string
  nombre: string
  dominio?: string
  books: BibleBook[]
}

export interface StoredTranslation {
  id: string // e.g., "RV1960"
  nombre: string
  dominio?: string
  importedAt: string
  data: BibleData
}

export interface SearchResult {
  libroId: string
  libroNombre: string
  capitulo: number
  versiculo: number
  texto: string
}

export const TAG_PALETTE: { name: string; hex: string }[] = [
  { name: 'Rosa Polvo', hex: '#CF8FA0' },
  { name: 'Terracota', hex: '#D87D6A' },
  { name: 'Salvia', hex: '#7E9A7B' },
  { name: 'Lavanda Mate', hex: '#9B8FB5' },
  { name: 'Arena', hex: '#D4A373' },
  { name: 'Azul Pizarra', hex: '#6B8798' },
]

export const DEFAULT_TAGS: Tag[] = [
  { id: 'paz', nombre: 'Paz', colorHex: '#7E9A7B' },
  { id: 'animo', nombre: 'Ánimo', colorHex: '#D87D6A' },
  { id: 'consuelo', nombre: 'Consuelo', colorHex: '#CF8FA0' },
  { id: 'promesas', nombre: 'Promesas', colorHex: '#6B8798' },
  { id: 'gratitud', nombre: 'Gratitud', colorHex: '#D4A373' },
  { id: 'sabiduria', nombre: 'Sabiduría', colorHex: '#9B8FB5' },
]

export const DEFAULT_SETTINGS: UserSettings = {
  id: 'default',
  nombreUsuario: 'Isaac',
  temaActivo: 'papel',
  tamanoFuente: 18,
  densidad: 'editorial',
  estiloNota: 'editorial',
  sonidoPapel: true,
  ultimoLibro: 'FIL',
  ultimoCapitulo: 4,
  marcadorLibro: 'FIL',
  marcadorCapitulo: 4,
  traduccionActiva: 'RV1909',
}
