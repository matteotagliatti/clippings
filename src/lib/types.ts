export interface Highlight {
  id: string
  content: string
}

export interface Book {
  id: string
  title: string
  author: string
  source: "Kobo" | "Clippings" | (string & {})
  highlights: Array<Highlight>
}

export interface Library {
  fileName: string
  loadedAt: string
  books: Array<Book>
}
