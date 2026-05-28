'use client'

// Stub — destination repo uses CSS variables + Tailwind dark: prefix instead of a runtime theme hook.
// This exists only for import compatibility with migrated components.
export function useTheme() {
  return {
    theme: 'default',
    isIndigoTheme: true,
    getThemeValue: (_indigoVal: any, _darkVal: any) => _indigoVal,
  }
}
