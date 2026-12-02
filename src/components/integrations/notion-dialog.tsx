import { useIsMutating, useMutation, useQuery } from "@tanstack/react-query"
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
import { Spinner } from "@/components/ui/spinner"
import { useBooks } from "@/lib/library-store"
import { cleanHighlight, pluralize } from "@/lib/text"
import type { Book } from "@/lib/types"
import { getNotionDefaults, sendToNotion } from "@/server/notion"

const TOKEN_KEY = "notionApiKey"
const PAGE_KEY = "notionPageId"
const SEND_KEY = ["notion-send"]

/** Accepts a raw ID or a full Notion URL and returns the 32-char page ID. */
function extractPageId(input: string) {
  const lastSegment = input.trim().split(/[?#]/)[0].split("/").pop() ?? ""
  const match = lastSegment.replace(/-/g, "").match(/[0-9a-f]{32}$/i)
  return match ? match[0] : input.trim()
}

export function NotionDialog({
  book,
  open,
  onOpenChange,
}: {
  book: Book
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const sending = useIsMutating({ mutationKey: SEND_KEY }) > 0

  return (
    <Dialog open={open} onOpenChange={(o) => !sending && onOpenChange(o)}>
      <DialogContent>
        <NotionForm book={book} onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}

/** Mounted only while the dialog is open, so its state resets on close. */
function NotionForm({ book, onDone }: { book: Book; onDone: () => void }) {
  const allBooks = useBooks()
  const [token, setToken] = useState(
    () => localStorage.getItem(TOKEN_KEY) ?? ""
  )
  const [pageId, setPageId] = useState(
    () => localStorage.getItem(PAGE_KEY) ?? ""
  )
  const [sendAll, setSendAll] = useState(false)

  const defaults = useQuery({
    queryKey: ["notion-defaults"],
    queryFn: () => getNotionDefaults(),
    staleTime: Infinity,
  })
  const hasServerToken = defaults.data?.hasToken ?? false
  const hasServerPage = defaults.data?.hasPageId ?? false

  const send = useMutation({
    mutationKey: SEND_KEY,
    mutationFn: async () => {
      localStorage.setItem(TOKEN_KEY, token)
      localStorage.setItem(PAGE_KEY, pageId)
      const targets = sendAll ? allBooks : [book]
      for (const b of targets) {
        await sendToNotion({
          data: {
            token,
            pageId: extractPageId(pageId),
            title: b.author ? `${b.title} - ${b.author}` : b.title,
            highlights: b.highlights.map((h) => cleanHighlight(h.content)),
          },
        })
      }
      return targets.length
    },
    onSuccess: (count) => {
      toast.success(
        count === 1
          ? "Sent to Notion"
          : `Sent ${pluralize(count, "book")} to Notion`
      )
      onDone()
    },
    onError: (error) =>
      toast.error("Couldn’t send to Notion", {
        description: error.message || "Check your page ID and API key.",
      }),
  })

  const canSubmit =
    (token.trim() || hasServerToken) &&
    (pageId.trim() || hasServerPage) &&
    !send.isPending

  return (
    <form
      className="contents"
      onSubmit={(e) => {
        e.preventDefault()
        if (canSubmit) send.mutate()
      }}
    >
      <DialogHeader>
        <DialogTitle>Send to Notion</DialogTitle>
        <DialogDescription>
          Creates a page with your highlights inside the Notion page you choose.
          See Help for how to set up an integration.
        </DialogDescription>
      </DialogHeader>

      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="notion-token">Integration token</FieldLabel>
          <Input
            id="notion-token"
            type="password"
            autoComplete="off"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder={hasServerToken ? "Configured on the server" : "ntn_…"}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="notion-page">Page ID or URL</FieldLabel>
          <Input
            id="notion-page"
            value={pageId}
            onChange={(e) => setPageId(e.target.value)}
            placeholder={
              hasServerPage
                ? "Configured on the server"
                : "https://www.notion.so/…"
            }
          />
          <FieldDescription>
            Saved in this browser for next time.
          </FieldDescription>
        </Field>
        <Field orientation="horizontal">
          <Checkbox
            id="notion-all"
            checked={sendAll}
            onCheckedChange={(c) => setSendAll(c === true)}
          />
          <FieldLabel htmlFor="notion-all" className="font-normal">
            Send all {pluralize(allBooks.length, "book")}, not just this one
          </FieldLabel>
        </Field>
      </FieldGroup>

      <DialogFooter>
        <DialogClose asChild>
          <Button variant="outline" disabled={send.isPending}>
            Cancel
          </Button>
        </DialogClose>
        <Button type="submit" disabled={!canSubmit}>
          {send.isPending && <Spinner />}
          {send.isPending ? "Sending…" : "Send"}
        </Button>
      </DialogFooter>
    </form>
  )
}
