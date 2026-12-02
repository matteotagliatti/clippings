import { Store, useSelector } from "@tanstack/react-store"
import type { Book, Library } from "@/lib/types"

const STORAGE_KEY = "clippings:library"

interface LibraryState {
  /** False until the persisted library has been read on the client. */
  hydrated: boolean
  library: Library | null
}

export const libraryStore = new Store<LibraryState>({
  hydrated: false,
  library: null,
})

function isValidLibrary(value: unknown): value is Library {
  if (!value || typeof value !== "object") return false
  const lib = value as Library
  return (
    typeof lib.fileName === "string" &&
    Array.isArray(lib.books) &&
    lib.books.every(
      (b: Book) =>
        typeof b.id === "string" &&
        typeof b.title === "string" &&
        typeof b.author === "string" &&
        Array.isArray(b.highlights) &&
        b.highlights.every(
          (h) => typeof h.id === "string" && typeof h.content === "string"
        )
    )
  )
}

export function hydrateLibrary() {
  if (libraryStore.state.hydrated) return
  let library: Library | null = null
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : null
    if (isValidLibrary(parsed)) library = parsed
  } catch (error) {
    console.error("Could not read saved library", error)
  }
  libraryStore.setState(() => ({ hydrated: true, library }))
}

export function setLibrary(library: Library) {
  libraryStore.setState((s) => ({ ...s, library }))
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(library))
  } catch (error) {
    // Quota exceeded on very large libraries: keep it in memory only.
    console.warn("Could not persist library", error)
  }
}

/**
 * Removes one highlight (and its book, if it was the last one). Returns the
 * library as it was before, so the caller can offer an undo.
 */
export function deleteHighlight(
  bookId: string,
  highlightId: string
): Library | null {
  const previous = libraryStore.state.library
  if (!previous) return null

  const books = previous.books.flatMap((book) => {
    if (book.id !== bookId) return [book]
    const highlights = book.highlights.filter((h) => h.id !== highlightId)
    return highlights.length > 0 ? [{ ...book, highlights }] : []
  })

  if (books.length === 0) dismissLibrary()
  else setLibrary({ ...previous, books })
  return previous
}

export function dismissLibrary() {
  libraryStore.setState((s) => ({ ...s, library: null }))
  localStorage.removeItem(STORAGE_KEY)
}

export function useLibraryState() {
  return useSelector(libraryStore)
}

export function useBooks(): Array<Book> {
  return useSelector(libraryStore, (s) => s.library?.books ?? EMPTY)
}

export function useBook(bookId: string): Book | undefined {
  return useSelector(libraryStore, (s) =>
    s.library?.books.find((b) => b.id === bookId)
  )
}

const EMPTY: Array<Book> = []
