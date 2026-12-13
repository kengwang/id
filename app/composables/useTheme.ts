type Theme = 'system' | 'light' | 'dark'
export function useTheme() {
  const preference = useState<Theme>('theme', () => 'system')
  const ready = useState('theme-ready', () => false)
  onMounted(() => {
    try {
      const saved = localStorage.getItem('kw-theme')
      if (saved === 'dark' || saved === 'light') preference.value = saved
    } catch { /* System preference remains available when storage is blocked. */ }
    ready.value = true
  })
  function cycle() {
    const next: Record<Theme, Theme> = { system: 'light', light: 'dark', dark: 'system' }
    preference.value = next[preference.value]
    if (preference.value === 'system') delete document.documentElement.dataset.theme
    else document.documentElement.dataset.theme = preference.value
    try { localStorage.setItem('kw-theme', preference.value) } catch { /* Theme still works for this visit. */ }
  }
  const label = computed(() => '主题：' + ({ system: '跟随系统', light: '浅色', dark: '深色' })[preference.value] + '，点击切换')
  return { preference, ready, cycle, label }
}
