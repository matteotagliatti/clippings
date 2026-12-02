import type { Book } from "@/lib/types"
import { cleanHighlight } from "@/lib/text"

export type ExportFormat = "md" | "txt" | "html"

export const EXPORT_FORMATS: Array<{ format: ExportFormat; label: string }> = [
  { format: "md", label: "Markdown" },
  { format: "txt", label: "Plain text" },
  { format: "html", label: "HTML" },
]

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

export function formatBook(book: Book, format: ExportFormat): string {
  const heading = book.author ? `${book.author} - ${book.title}` : book.title
  const highlights = book.highlights.map((h) => cleanHighlight(h.content))

  switch (format) {
    case "md":
      return `# ${heading}\n\n${highlights.map((h) => h.replace(/\n/g, "  \n")).join("\n\n---\n\n")}\n`
    case "txt":
      return `${heading}\n\n${highlights.join("\n\n---\n\n")}\n`
    case "html":
      return `<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>${escapeHtml(heading)}</title></head>
<body style="font-family:system-ui,sans-serif;max-width:40rem;margin:3rem auto;line-height:1.6">
<h1>${escapeHtml(heading)}</h1>
${highlights.map((h) => `<blockquote>${escapeHtml(h).replace(/\n/g, "<br>")}</blockquote>`).join("\n<hr>\n")}
</body></html>
`
  }
}

const MIME: Record<ExportFormat, string> = {
  md: "text/markdown",
  txt: "text/plain",
  html: "text/html",
}

export function downloadBook(book: Book, format: ExportFormat) {
  const blob = new Blob([formatBook(book, format)], {
    type: `${MIME[format]};charset=utf-8`,
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download =
    `${book.author ? `${book.author} - ` : ""}${book.title}.${format}`.replace(
      /[\\/:*?"<>|]/g,
      "_"
    )
  a.click()
  URL.revokeObjectURL(url)
}
