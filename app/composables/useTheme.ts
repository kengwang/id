type Theme = 'system' | 'light' | 'dark'
export function useTheme() {
  const pet=usePetEvent()
  const preference = useState<Theme>('theme', () => 'system')
  const ready = useState('theme-ready', () => false)
  const systemDark = ref(false)
  const isDark = computed(() => preference.value === 'system' ? systemDark.value : preference.value === 'dark')
  const sync = (event: MediaQueryListEvent) => { systemDark.value = event.matches }
  onBeforeUnmount(() => matchMedia('(prefers-color-scheme: dark)').removeEventListener('change', sync))
  onMounted(() => {
    const media = matchMedia('(prefers-color-scheme: dark)')
    systemDark.value = media.matches
    media.addEventListener('change', sync)
    try {
      const saved = localStorage.getItem('kw-theme')
      if (saved === 'dark' || saved === 'light') preference.value = saved
    } catch { /* System preference remains available when storage is blocked. */ }
    ready.value = true
  })
  function apply() {
    const systemTheme = systemDark.value ? 'dark' : 'light'
    if (preference.value === 'system') preference.value = systemDark.value ? 'light' : 'dark'
    else preference.value = preference.value === systemTheme ? 'system' : systemTheme
    if (preference.value === 'system') delete document.documentElement.dataset.theme
    else document.documentElement.dataset.theme = preference.value
    pet.show(isDark.value?'night':'day',1200)
    try { localStorage.setItem('kw-theme', preference.value) } catch { /* Theme still works for this visit. */ }
  }
  async function cycle(event: MouseEvent) {
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return apply()
    const root = document.documentElement
    const button = (event.currentTarget as HTMLElement).getBoundingClientRect()
    const x = button.left + button.width / 2, y = button.top + button.height / 2
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    root.classList.add('theme-change')
    const transition = document.startViewTransition(apply)
    try {
      await transition.ready
      root.animate({ clipPath: [0, radius].map(r => 'circle(' + r + 'px at ' + x + 'px ' + y + 'px)') },
        { duration: 540, easing: 'ease-out', pseudoElement: '::view-transition-new(root)' })
    } catch { /* The update still runs when the transition is skipped. */ }
    finally { await transition.finished; root.classList.remove('theme-change') }
  }
  const label = computed(() => '主题：' + ({ system: '跟随系统', light: '浅色', dark: '深色' })[preference.value] + '，点击切换')
  return { preference, isDark, ready, cycle, label }
}
