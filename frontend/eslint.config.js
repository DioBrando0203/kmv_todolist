import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
  },
  {
    // Componentes de shadcn/ui (archivos en minúscula de src/ui/): se dejan como
    // los genera su CLI y exportan también sus variantes, como buttonVariants (ADR-17).
    files: ['src/ui/[a-z]*.tsx'],
    rules: { 'react-refresh/only-export-components': 'off' },
  },
])
