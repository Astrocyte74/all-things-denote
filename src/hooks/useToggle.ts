import { useCallback } from 'react';
import { usePersistedState } from './usePersistedState';

export function useToggle(key: string, defaultValue = false) {
  const [value, set] = usePersistedState(key, defaultValue);
  const toggle = useCallback(() => set(previous => !previous), [set]);
  return { value, toggle, set };
}
