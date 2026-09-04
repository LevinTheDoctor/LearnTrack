/* ==========================================================================
   LearnTrack — Theme-Hook
   Dark Mode folgt dem System (prefers-color-scheme), manuell
   überschreibbar per data-theme-Attribut auf <html>. respektiert
   prefers-reduced-motion über einen CSS-Token (kein JS nötig).
   ========================================================================== */

import { useEffect } from 'react'
import { useProgressStore, type ThemeMode } from '../state/store'

/**
 * Setzt `data-theme="light"|"dark"` auf <html> je nach Modus:
 * - system: keine Attribut-Setzung, CSS-Media-Query entscheidet
 * - light/dark: manuelles Override
 */
export function useTheme(): void {
  const themeMode = useProgressStore((s) => s.themeMode)

  useEffect(() => {
    const root = document.documentElement
    if (themeMode === 'system') {
      root.removeAttribute('data-theme')
    } else {
      root.setAttribute('data-theme', themeMode)
    }
  }, [themeMode])
}

/** Gültige Theme-Modi für die Einstellungs-UI. */
export const THEME_MODES: { value: ThemeMode; label: string }[] = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Hell' },
  { value: 'dark', label: 'Dunkel' },
]