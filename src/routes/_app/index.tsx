import { createFileRoute, useNavigate } from "@tanstack/react-router"
import { useMemo } from "react"
import { BookCard } from "@/components/library/book-card"
import { LibrarySidebar } from "@/components/library/library-sidebar"
import { Button } from "@/components/ui/button"
import { useBooks } from "@/lib/library-store"
import { SORTS, type Sort } from "@/lib/sort"
import { compareTitles } from "@/lib/text"

interface LibrarySearch {
  q?: string
  author?: string
  sort?: Sort
}

export const Route = createFileRoute("/_app/")({
  validateSearch: (search: Record<string, unknown>): LibrarySearch => ({
    q: typeof search.q === "string" && search.q ? search.q : undefined,
    author: typeof search.author === "string" ? search.author : undefined,
    sort:
      typeof search.sort === "string" && search.sort in SORTS
        ? (search.sort as Sort)
        : undefined,
  }),
  component: LibraryPage,
})

function LibraryPage() {
  const { q = "", author, sort = "title" } = Route.useSearch()
  const navigate = useNavigate({ from: Route.fullPath })
  const books = useBooks()

  const visible = useMemo(() => {
    const term = q.trim().toLowerCase()
    const filtered = books.filter(
      (b) =>
        (author === undefined || b.author === author) &&
        (!term ||
          b.title.toLowerCase().includes(term) ||
          b.author.toLowerCase().includes(term))
    )
    if (sort === "author")
      return filtered.toSorted(
        (a, b) =>
          compareTitles(a.author, b.author) || compareTitles(a.title, b.title)
      )
    if (sort === "highlights")
      return filtered.toSorted(
        (a, b) => b.highlights.length - a.highlights.length
      )
    return filtered
  }, [books, q, author, sort])

  return (
    <main className="px-4 pb-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        <LibrarySidebar
          books={books}
          query={q}
          author={author}
          sort={sort}
          className="sm:col-span-2 lg:col-span-1"
        />
        {visible.map((book) => (
          <BookCard key={book.id} book={book} />
        ))}
        {visible.length === 0 && (
          <div className="flex aspect-[7/8] flex-col items-center justify-center gap-3 rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
            No books match{q ? ` “${q}”` : " this filter"}.
            <Button
              variant="outline"
              size="sm"
              className="rounded-full"
              onClick={() =>
                navigate({
                  search: { sort: sort === "title" ? undefined : sort },
                })
              }
            >
              Clear filters
            </Button>
          </div>
        )}
      </div>
    </main>
  )
}
