import type { PageMetadata } from '../api/types'

export function Pagination({ data, onPage }: { data: PageMetadata; onPage: (page: number) => void }) {
  if (data.total_pages < 2) return null
  return <nav className="pagination" aria-label="Páginas de resultados">
    <button disabled={data.page <= 1} onClick={() => onPage(data.page - 1)}>Anterior</button>
    <span>Página {data.page} de {data.total_pages}</span>
    <button disabled={data.page >= data.total_pages} onClick={() => onPage(data.page + 1)}>Siguiente</button>
  </nav>
}
