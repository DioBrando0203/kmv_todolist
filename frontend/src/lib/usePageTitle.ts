import { useEffect } from 'react'

import { common } from '../i18n/es/common'

/** Every route sets the tab title as "{Screen} · KMV QC" (FA-21). */
export function usePageTitle(title: string): void {
  useEffect(() => {
    document.title = `${title} · ${common.appName}`
  }, [title])
}
