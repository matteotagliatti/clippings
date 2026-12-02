import { useIsMutating, useMutation } from "@tanstack/react-query"
import { useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Spinner } from "@/components/ui/spinner"
import {
  type HardcoverBook,
  postQuotesToHardcover,
  searchHardcoverBooks,
} from "@/lib/hardcover"
import { useBooks } from "@/lib/library-store"
import { pluralize } from "@/lib/text"
import type { Book } from "@/lib/types"
import { cn } from "@/lib/utils"

const TOKEN_KEY = "hardcoverApiKey"
const UPLOAD_KEY = ["hardcover-upload"]

export function HardcoverDialog({
  book,
  open,
  onOpenChange,
}: {
  book: Book
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const uploading = useIsMutating({ mutationKey: UPLOAD_KEY }) > 0

  return (
    <Dialog open={open} onOpenChange={(o) => !uploading && onOpenChange(o)}>
      <DialogContent className="sm:max-w-lg">
        <HardcoverForm book={book} onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}

/** Mounted only while the dialog is open, so its state resets on close. */
function HardcoverForm({ book, onDone }: { book: Book; onDone: () => void }) {
  const allBooks = useBooks()
  const [token, setToken] = useState(
    () => localStorage.getItem(TOKEN_KEY) ?? ""
  )
  const [title, setTitle] = useState(book.title)
  const [author, setAuthor] = useState(book.author)
  const [selected, setSelected] = useState<HardcoverBook | null>(null)
  const [sendAll, setSendAll] = useState(false)

  const search = useMutation({
    mutationFn: () => {
      localStorage.setItem(TOKEN_KEY, token)
      return searchHardcoverBooks(token, title, author)
    },
    onSuccess: (results) => setSelected(results[0] ?? null),
    onError: (error) =>
      toast.error("Search failed", { description: error.message }),
  })

  const upload = useMutation({
    mutationKey: UPLOAD_KEY,
    mutationFn: async () => {
      localStorage.setItem(TOKEN_KEY, token)
      if (!sendAll) {
        if (!selected) throw new Error("Pick a book from the results first")
        return {
          posted: await postQuotesToHardcover(
            token,
            selected.bookId,
            book.highlights
          ),
          books: 1,
          skipped: 0,
        }
      }
      let posted = 0
      let skipped = 0
      for (const b of allBooks) {
        const match = (await searchHardcoverBooks(token, b.title, b.author)).at(
          0
        )
        if (match)
          posted += await postQuotesToHardcover(
            token,
            match.bookId,
            b.highlights
          )
        else skipped++
      }
      return { posted, books: allBooks.length - skipped, skipped }
    },
    onSuccess: ({ posted, books, skipped }) => {
      toast.success(
        posted === 0
          ? "Nothing new to upload"
          : `Uploaded ${pluralize(posted, "quote")} from ${pluralize(books, "book")}`,
        skipped > 0
          ? {
              description: `${pluralize(skipped, "book")} not found on Hardcover.`,
            }
          : undefined
      )
      onDone()
    },
    onError: (error) =>
      toast.error("Upload failed", { description: error.message }),
  })

  const busy = search.isPending || upload.isPending
  const results = search.data

  return (
    <>
      <DialogHeader>
        <DialogTitle>Send to Hardcover</DialogTitle>
        <DialogDescription>
          Find the matching book on Hardcover and upload your highlights as
          quotes.
        </DialogDescription>
      </DialogHeader>

      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="hardcover-token">API key</FieldLabel>
          <Input
            id="hardcover-token"
            type="password"
            autoComplete="off"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="Bearer …"
          />
          <FieldDescription>
            Get it from{" "}
            <a
              href="https://hardcover.app/account/api"
              target="_blank"
              rel="noreferrer noopener"
            >
              hardcover.app/account/api
            </a>
            . Saved in this browser only.
          </FieldDescription>
        </Field>

        {!sendAll && (
          <form
            className="flex flex-col gap-3"
            onSubmit={(e) => {
              e.preventDefault()
              if (token.trim()) search.mutate()
            }}
          >
            <div className="grid grid-cols-[1fr_1fr_auto] gap-2">
              <Input
                aria-label="Book title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Title"
              />
              <Input
                aria-label="Author"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Author"
              />
              <Button
                type="submit"
                variant="outline"
                disabled={!token.trim() || busy}
              >
                {search.isPending && <Spinner />}
                Search
              </Button>
            </div>

            {results && (
              <ScrollArea className="h-56 rounded-lg bg-surface">
                {results.length === 0 ? (
                  <p className="p-4 text-sm text-muted-foreground">
                    No matches. Try a shorter title.
                  </p>
                ) : (
                  <ul className="p-1">
                    {results.map((r) => (
                      <li key={r.bookId}>
                        <button
                          type="button"
                          onClick={() => setSelected(r)}
                          aria-pressed={selected?.bookId === r.bookId}
                          className={cn(
                            "flex w-full items-center gap-3 rounded-md p-2 text-left transition-colors hover:bg-background/70",
                            selected?.bookId === r.bookId &&
                              "bg-background shadow-xs"
                          )}
                        >
                          {r.coverUrl ? (
                            <img
                              src={r.coverUrl}
                              alt=""
                              className="h-12 w-8 shrink-0 rounded-[2px] object-cover"
                            />
                          ) : (
                            <div className="h-12 w-8 shrink-0 rounded-[2px] bg-muted" />
                          )}
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium">
                              {r.title}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">
                              {[r.author, r.slug].filter(Boolean).join(" · ")}
                            </p>
                          </div>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </ScrollArea>
            )}
          </form>
        )}

        <Field orientation="horizontal">
          <Checkbox
            id="hardcover-all"
            checked={sendAll}
            onCheckedChange={(c) => setSendAll(c === true)}
          />
          <FieldLabel htmlFor="hardcover-all" className="font-normal">
            Send all {pluralize(allBooks.length, "book")} (uses the top search
            match for each)
          </FieldLabel>
        </Field>

        <p className="text-xs text-muted-foreground">
          Highlights already uploaded from this browser are skipped, but
          existing quotes on Hardcover can’t be detected. Uploading after you
          finish a book avoids duplicates.
        </p>
      </FieldGroup>

      <DialogFooter>
        <DialogClose asChild>
          <Button variant="outline" disabled={upload.isPending}>
            Cancel
          </Button>
        </DialogClose>
        <Button
          onClick={() => upload.mutate()}
          disabled={busy || !token.trim() || (!sendAll && !selected)}
        >
          {upload.isPending && <Spinner />}
          {upload.isPending ? "Uploading…" : "Upload"}
        </Button>
      </DialogFooter>
    </>
  )
}
