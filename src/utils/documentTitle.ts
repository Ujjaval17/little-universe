import { pageTitles } from '../types/routes.ts'

export function formatDocumentTitle(pageTitle: string): string {
  if (pageTitle === pageTitles.entry) {
    return pageTitles.entry
  }

  return `${pageTitle} · ${pageTitles.entry}`
}
