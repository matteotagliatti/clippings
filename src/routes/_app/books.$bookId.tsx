import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo } from "react";
import { toast } from "sonner";
import { BookActions } from "@/components/book/book-actions";
import { HighlightCard } from "@/components/book/highlight-card";
import { BookCover } from "@/components/book-cover";
import { SearchInput } from "@/components/search-input";
import { Button } from "@/components/ui/button";
import {
  deleteHighlight,
  setLibrary,
  useBook,
  useBooks,
} from "@/lib/library-store";
import { pluralize } from "@/lib/text";

export const Route = createFileRoute("/_app/books/$bookId")({
  validateSearch: (search: Record<string, unknown>): { q?: string } => ({
    q: typeof search.q === "string" && search.q ? search.q : undefined,
  }),
  component: BookPage,
});

function BookPage() {
  const { bookId } = Route.useParams();
  const { q = "" } = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const book = useBook(bookId);
  const books = useBooks();

  const highlights = useMemo(() => {
    if (!book) return [];
    const term = q.trim().toLowerCase();
    return book.highlights
      .map((h, index) => ({ ...h, index }))
      .filter((h) => !term || h.content.toLowerCase().includes(term));
  }, [book, q]);

  if (!book) {
    return (
      <main className="grid min-h-[60svh] place-items-center p-4 text-center text-sm text-muted-foreground">
        <div className="space-y-3">
          <p>This book isn’t in the current file.</p>
          <Button asChild variant="outline" size="sm" className="rounded-full">
            <Link to="/">Back to library</Link>
          </Button>
        </div>
      </main>
    );
  }

  const position = books.findIndex((b) => b.id === book.id);
  const prev = position > 0 ? books[position - 1] : undefined;
  const next = books.at(position + 1);

  const handleDelete = (highlightId: string) => {
    const wasLast = book.highlights.length === 1;
    const previous = deleteHighlight(book.id, highlightId);
    if (!previous) return;
    // The book is gone with its last highlight: go back to the library.
    if (wasLast) void navigate({ to: "/" });
    toast("Highlight deleted", {
      duration: 8000,
      description: wasLast
        ? `“${book.title}” had no other highlights.`
        : undefined,
      action: {
        label: "Undo",
        onClick: () => {
          setLibrary(previous);
          if (wasLast)
            void navigate({
              to: "/books/$bookId",
              params: { bookId: book.id },
            });
        },
      },
    });
  };

  return (
    <main className="grid grid-cols-1 gap-4 px-4 pb-4 lg:grid-cols-3 2xl:grid-cols-4">
      <aside className="flex flex-col gap-8 lg:sticky lg:top-14 lg:h-[calc(100svh-4.5rem)] lg:justify-between lg:overflow-y-auto lg:pr-4">
        <div className="space-y-6">
          <div className="grid aspect-[7/5] place-items-center rounded-xl bg-surface p-6">
            <BookCover
              title={book.title}
              author={book.author}
              className="w-[30%] min-w-20"
            />
          </div>

          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">
              {book.author || "Unknown author"}
              <span className="mx-1.5">·</span>
              {pluralize(book.highlights.length, "highlight")}
            </p>
            <h1 className="text-xl font-medium tracking-tight text-balance">
              {book.title}
            </h1>
          </div>

          <BookActions book={book} />

          <SearchInput
            value={q}
            placeholder="Search highlights"
            onChange={(value) =>
              navigate({ search: { q: value || undefined }, replace: true })
            }
          />
        </div>

        <nav className="grid grid-cols-2 gap-4 text-sm">
          <div className="min-w-0">
            <p className="mb-1 text-xs text-muted-foreground">Previous</p>
            {prev ? (
              <Link
                to="/books/$bookId"
                params={{ bookId: prev.id }}
                className="line-clamp-2 hover:underline"
              >
                {prev.title}
              </Link>
            ) : (
              <span className="text-muted-foreground/60">—</span>
            )}
          </div>
          <div className="min-w-0 text-right">
            <p className="mb-1 text-xs text-muted-foreground">Next</p>
            {next ? (
              <Link
                to="/books/$bookId"
                params={{ bookId: next.id }}
                className="line-clamp-2 hover:underline"
              >
                {next.title}
              </Link>
            ) : (
              <span className="text-muted-foreground/60">—</span>
            )}
          </div>
        </nav>
      </aside>

      <section
        aria-label="Highlights"
        className="columns-1 gap-4 md:columns-2 lg:col-span-2 2xl:col-span-3 2xl:columns-3"
      >
        {highlights.map((h) => (
          <HighlightCard
            key={h.id}
            number={h.index + 1}
            content={h.content}
            bookTitle={book.title}
            query={q}
            onDelete={() => handleDelete(h.id)}
          />
        ))}
        {highlights.length === 0 && (
          <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
            No highlights match “{q}”.
          </p>
        )}
      </section>
    </main>
  );
}
