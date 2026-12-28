import { useSyncExternalStore } from 'react'

export function useMedia(query) {
  return useSyncExternalStore(
    (notify) => {
      const list = matchMedia(query)
      list.addEventListener('change', notify)
      return () => list.removeEventListener('change', notify)
    },
    () => matchMedia(query).matches,
  )
}

export const useNarrow = () => useMedia('(max-width: 899px)')
