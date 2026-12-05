export interface PageMetadata {
  page: number
  page_size: number
  total: number
  total_pages: number
}

export interface Page<T> extends PageMetadata {
  items: T[]
}
