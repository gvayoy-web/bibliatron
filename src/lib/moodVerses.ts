export interface MoodSuggestion {
  id: string
  animo: string
  subtitulo: string
  colorHex: string
  passages: {
    libroId: string
    libroNombre: string
    capitulo: number
    versiculo: number
    nota: string
  }[]
}

export const MOOD_SUGGESTIONS: MoodSuggestion[] = [
  {
    id: 'paz',
    animo: 'Paz',
    subtitulo: 'Cuando la mente no descansa',
    colorHex: '#7E9A7B',
    passages: [
      {
        libroId: 'FIL',
        libroNombre: 'Filipenses',
        capitulo: 4,
        versiculo: 7,
        nota: 'Respira despacio: hay una calma que no depende de que todo esté resuelto.',
      },
      {
        libroId: 'JHN',
        libroNombre: 'Juan',
        capitulo: 14,
        versiculo: 27,
        nota: 'No es la paz frágil del afuera; es una quietud firme para el corazón.',
      },
      {
        libroId: 'ISA',
        libroNombre: 'Isaías',
        capitulo: 26,
        versiculo: 3,
        nota: 'Permanece un instante en esta promesa antes de volver al ruido del día.',
      },
    ],
  },
  {
    id: 'animo',
    animo: 'Ánimo',
    subtitulo: 'Cuando faltan fuerzas hoy',
    colorHex: '#D87D6A',
    passages: [
      {
        libroId: 'FIL',
        libroNombre: 'Filipenses',
        capitulo: 4,
        versiculo: 13,
        nota: 'No tienes que poder con todo solo: hoy basta dar el siguiente paso.',
      },
      {
        libroId: 'JOS',
        libroNombre: 'Josué',
        capitulo: 1,
        versiculo: 9,
        nota: 'La valentía también puede ser silenciosa y constante.',
      },
      {
        libroId: 'ISA',
        libroNombre: 'Isaías',
        capitulo: 41,
        versiculo: 10,
        nota: 'Aunque el camino se sienta largo, sigues sostenido.',
      },
    ],
  },
  {
    id: 'consuelo',
    animo: 'Consuelo',
    subtitulo: 'Para días sensibles',
    colorHex: '#CF8FA0',
    passages: [
      {
        libroId: 'PSA',
        libroNombre: 'Salmos',
        capitulo: 34,
        versiculo: 18,
        nota: 'Dios no se aleja de lo roto; es justo ahí donde se acerca más.',
      },
      {
        libroId: 'MAT',
        libroNombre: 'Mateo',
        capitulo: 11,
        versiculo: 28,
        nota: 'Puedes soltar el peso aquí y descansar un poco sin culpa.',
      },
      {
        libroId: 'PSA',
        libroNombre: 'Salmos',
        capitulo: 23,
        versiculo: 4,
        nota: 'Incluso en el valle oscuro, no estás caminando solo.',
      },
    ],
  },
  {
    id: 'gratitud',
    animo: 'Gratitud',
    subtitulo: 'Para recordar lo bueno',
    colorHex: '#D4A373',
    passages: [
      {
        libroId: 'PSA',
        libroNombre: 'Salmos',
        capitulo: 103,
        versiculo: 2,
        nota: 'Nombra tres cosas sencillas que hoy sostienen tu vida.',
      },
      {
        libroId: '1TH',
        libroNombre: '1 Tesalonicenses',
        capitulo: 5,
        versiculo: 18,
        nota: 'Agradecer en medio de todo afina la mirada hacia la gracia.',
      },
      {
        libroId: 'PSA',
        libroNombre: 'Salmos',
        capitulo: 118,
        versiculo: 24,
        nota: 'Este día es un regalo irrepetible: habítalo despacio.',
      },
    ],
  },
  {
    id: 'sabiduria',
    animo: 'Sabiduría',
    subtitulo: 'Antes de una decisión',
    colorHex: '#9B8FB5',
    passages: [
      {
        libroId: 'JAS',
        libroNombre: 'Santiago',
        capitulo: 1,
        versiculo: 5,
        nota: 'Pedir claridad con humildad siempre abre una ventana.',
      },
      {
        libroId: 'PRO',
        libroNombre: 'Proverbios',
        capitulo: 3,
        versiculo: 5,
        nota: 'No todo necesita entenderse hoy para confiar con paz.',
      },
      {
        libroId: 'PSA',
        libroNombre: 'Salmos',
        capitulo: 119,
        versiculo: 105,
        nota: 'A veces la luz solo ilumina el paso de hoy, y es suficiente.',
      },
    ],
  },
  {
    id: 'esperanza',
    animo: 'Esperanza',
    subtitulo: 'Para mirar adelante',
    colorHex: '#6B8798',
    passages: [
      {
        libroId: 'LAM',
        libroNombre: 'Lamentaciones',
        capitulo: 3,
        versiculo: 22,
        nota: 'Cada mañana trae misericordias nuevas, limpias y sin estrenar.',
      },
      {
        libroId: 'ROM',
        libroNombre: 'Romanos',
        capitulo: 8,
        versiculo: 28,
        nota: 'Incluso las páginas difíciles pueden formar parte de una historia buena.',
      },
      {
        libroId: 'JER',
        libroNombre: 'Jeremías',
        capitulo: 29,
        versiculo: 11,
        nota: 'Lo que viene no es el final de la calma, sino su comienzo.',
      },
    ],
  },
]
