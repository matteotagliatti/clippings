import { Link } from "@tanstack/react-router"
import { BookCover } from "@/components/book-cover"
import type { Book } from "@/lib/types"
import { pluralize } from "@/lib/text"

export function BookCard({ book }: { book: Book }) {
  return (
    <Link
      to="/books/$bookId"
      params={{ bookId: book.id }}
      className="group flex aspect-[7/8] flex-col rounded-xl bg-surface transition-colors duration-200 outline-none hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="grid flex-1 place-items-center p-6">
        <BookCover
          title={book.title}
          author={book.author}
          className="w-[38%] min-w-24 transition-transform duration-300 ease-out group-hover:-translate-y-1.5 group-hover:rotate-[-1deg]"
        />
      </div>
      <div className="min-w-0 px-4 pb-3.5">
        <p className="truncate text-xs text-muted-foreground">
          {book.author || "Unknown author"}
          <span className="mx-1.5">·</span>
          {pluralize(book.highlights.length, "highlight")}
        </p>
        <p className="mt-0.5 truncate text-sm">{book.title}</p>
      </div>
    </Link>
  )
}
