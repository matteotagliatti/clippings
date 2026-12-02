import { Link, useNavigate } from "@tanstack/react-router"
import { useMemo } from "react"
import { Logo } from "@/components/logo"
import { SearchInput } from "@/components/search-input"
import type { Book } from "@/lib/types"
import { SORTS, type Sort } from "@/lib/sort"
import { pluralize } from "@/lib/text"
import { cn } from "@/lib/utils"

const TOP_AUTHORS = 8

export function LibrarySidebar({
  books,
  query,
  author,
  sort,
  className,
}: {
  books: Array<Book>
  query: string
  author?: string
  sort: Sort
  className?: string
}) {
  const navigate = useNavigate({ from: "/" })

  const { authors, highlightCount } = useMemo(() => {
    const counts = new Map<string, number>()
    let total = 0
    for (const b of books) {
      total += b.highlights.length
      if (b.author)
        counts.set(b.author, (counts.get(b.author) ?? 0) + b.highlights.length)
    }
    const top = [...counts.entries()]
      .toSorted((a, b) => b[1] - a[1])
      .slice(0, TOP_AUTHORS)
      .map(([name]) => name)
    return { authors: top, highlightCount: total }
  }, [books])

  const current: LibrarySearch = {
    q: query || undefined,
    author,
    sort: sort === "title" ? undefined : sort,
  }

  // Keep a selected author visible even if it is not in the top list.
  const authorList =
    author && !authors.includes(author) ? [...authors, author] : authors

  return (
    <aside
      className={cn(
        "flex flex-col justify-between gap-10 pt-1 pb-3.5 lg:aspect-[7/8] lg:pr-4",
        className
      )}
    >
      <div className="space-y-6">
        <SearchInput
          value={query}
          placeholder="Search books or authors"
          onChange={(q) =>
            navigate({
              search: (prev) => ({ ...prev, q: q || undefined }),
              replace: true,
            })
          }
        />

        <div className="grid grid-cols-2 gap-4">
          <FilterList label="Sort by">
            {(Object.keys(SORTS) as Array<Sort>).map((key) => (
              <FilterLink
                key={key}
                active={sort === key}
                search={{ ...current, sort: key === "title" ? undefined : key }}
              >
                {SORTS[key]}
              </FilterLink>
            ))}
          </FilterList>

          {authorList.length > 0 && (
            <FilterList label="Top authors">
              <FilterLink
                active={author === undefined}
                search={{ ...current, author: undefined }}
              >
                All
              </FilterLink>
              {authorList.map((name) => (
                <FilterLink
                  key={name}
                  active={author === name}
                  search={{
                    ...current,
                    author: author === name ? undefined : name,
                  }}
                >
                  {name}
                </FilterLink>
              ))}
            </FilterList>
          )}
        </div>
      </div>

      <div className="space-y-3 text-sm">
        <Logo />
        <p className="leading-snug">
          <em>Fewer books, better notes.</em>
          <br />
          {pluralize(highlightCount, "highlight")} across{" "}
          {pluralize(books.length, "book")}.
        </p>
        <p className="text-xs text-muted-foreground">
          Stored only in this browser. Click a book to read, copy or export.
        </p>
      </div>
    </aside>
  )
}

function FilterList({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="min-w-0">
      <p className="mb-2.5 text-xs text-muted-foreground">{label}</p>
      <ul className="space-y-1 text-sm">{children}</ul>
    </div>
  )
}

interface LibrarySearch {
  q?: string
  author?: string
  sort?: Sort
}

function FilterLink({
  active,
  search,
  children,
}: {
  active: boolean
  search: LibrarySearch
  children: React.ReactNode
}) {
  return (
    <li>
      <Link
        from="/"
        to="/"
        search={search}
        replace
        className={cn(
          "block truncate transition-colors hover:text-foreground",
          active ? "font-medium text-foreground" : "text-foreground/70"
        )}
      >
        {children}
      </Link>
    </li>
  )
}
