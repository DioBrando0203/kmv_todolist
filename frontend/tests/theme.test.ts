import { strict as assert } from 'node:assert'
import { afterEach, test } from 'node:test'
import { initializeTheme, setTheme } from '../src/lib/theme.ts'

const previousWindow = Object.getOwnPropertyDescriptor(globalThis, 'window')
const previousDocument = Object.getOwnPropertyDescriptor(globalThis, 'document')

afterEach(() => {
  if (previousWindow) Object.defineProperty(globalThis, 'window', previousWindow)
  else Reflect.deleteProperty(globalThis, 'window')
  if (previousDocument) Object.defineProperty(globalThis, 'document', previousDocument)
  else Reflect.deleteProperty(globalThis, 'document')
})

function setup(stored: string | null, systemDark: boolean, blocked = false) {
  let value = stored
  let dark = false
  Object.defineProperty(globalThis, 'window', { configurable: true, value: {
    matchMedia: () => ({ matches: systemDark }),
    localStorage: {
      getItem: () => { if (blocked) throw new Error('blocked'); return value },
      setItem: (_key: string, next: string) => { if (blocked) throw new Error('blocked'); value = next },
    },
  } })
  Object.defineProperty(globalThis, 'document', { configurable: true, value: {
    documentElement: { classList: { toggle: (_name: string, enabled: boolean) => { dark = enabled } } },
  } })
  return { value: () => value, dark: () => dark }
}

test('usa el tema del sistema y respeta una preferencia guardada', () => {
  const system = setup(null, true)
  assert.equal(initializeTheme(), 'dark')
  assert.equal(system.dark(), true)
  const saved = setup('light', true)
  assert.equal(initializeTheme(), 'light')
  assert.equal(saved.dark(), false)
})

test('guarda el cambio y funciona si el navegador bloquea el almacenamiento', () => {
  const saved = setup(null, false)
  setTheme('dark')
  assert.equal(saved.value(), 'dark')
  assert.equal(saved.dark(), true)
  const blocked = setup(null, false, true)
  assert.equal(initializeTheme(), 'light')
  setTheme('dark')
  assert.equal(blocked.dark(), true)
})
