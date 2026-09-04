/* ==========================================================================
   LearnTrack — useProgress()
   Zugriff auf den ProgressContext. Ist die Komponente ausserhalb des
   Providers, wirft der Hook einen verstaendlichen Fehler.
   ========================================================================== */

import { useContext } from 'react'
import { ProgressContext, type ProgressState } from '../state/ProgressContext'

export function useProgress(): ProgressState {
  const ctx = useContext(ProgressContext)
  if (!ctx) {
    throw new Error('useProgress muss innerhalb von <ProgressProvider> verwendet werden')
  }
  return ctx
}
