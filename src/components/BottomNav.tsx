import { motion } from 'framer-motion'
import { BookOpen, Heart, Palette, Tag as TagIcon } from 'lucide-react'
import type { NavTab } from '../types'

interface BottomNavProps {
  activeTab: NavTab
  favoritesCount: number
  onSelect: (tab: NavTab) => void
}

const ITEMS: { id: NavTab; label: string; icon: typeof BookOpen }[] = [
  { id: 'leer', label: 'Leer', icon: BookOpen },
  { id: 'favoritos', label: 'Favoritos', icon: Heart },
  { id: 'etiquetas', label: 'Etiquetas', icon: TagIcon },
  { id: 'temas', label: 'Temas', icon: Palette },
]

export function BottomNav({ activeTab, favoritesCount, onSelect }: BottomNavProps) {
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-30 pb-safe border-t backdrop-blur-xl transition-colors"
      style={{
        backgroundColor: 'var(--bg-header)',
        borderColor: 'var(--border-subtle)',
      }}
      aria-label="Navegación principal"
    >
      <div className="mx-auto flex h-[66px] max-w-[560px] items-center justify-around px-2">
        {ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id
          return (
            <button
              key={id}
              id={`nav-${id}`}
              type="button"
              onClick={() => onSelect(id)}
              className="relative flex flex-1 flex-col items-center justify-center gap-1 py-1.5 transition-colors active:scale-95"
              style={{
                color: isActive ? 'var(--text)' : 'var(--text-muted)',
              }}
              aria-current={isActive ? 'page' : undefined}
            >
              {isActive && (
                <motion.span
                  layoutId="nav-active-pill"
                  transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                  className="absolute inset-x-2.5 top-1 bottom-1 -z-10 rounded-2xl"
                  style={{ backgroundColor: 'var(--bg-surface)' }}
                  aria-hidden="true"
                />
              )}
              <span className="relative">
                <Icon className="h-[19px] w-[19px]" strokeWidth={isActive ? 1.8 : 1.45} />
                {id === 'favoritos' && favoritesCount > 0 && !isActive && (
                  <span
                    className="absolute -top-0.5 -right-1 h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: '#D87D6A' }}
                    aria-hidden="true"
                  />
                )}
              </span>
              <span
                className="text-[10.5px] tracking-[0.015em]"
                style={{ fontWeight: isActive ? 600 : 400 }}
              >
                {label}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
